#!/usr/bin/env node
/**
 * scripts/verify-seo.mjs — Build-time SEO / AEO / GEO verification harness.
 *
 * Audits the statically exported `out/` directory against every criterion in
 * ENGINEOPTIMIZATION.md §5 (Definition of Done). Exits non-zero if any
 * invariant fails.
 */

import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import sharp from "sharp"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, "..")
const OUT = path.join(ROOT, "out")
const SITE_URL = "https://fedxd.net"

const EXCLUDED_ROUTES = new Set(["/404", "/_not-found", "/admin", "/500-test"])

function walkHtml(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walkHtml(full, out)
    else if (entry.name.endsWith(".html")) out.push(full)
  }
  return out
}

function decodeHtmlEntities(s) {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&#39;/g, "'")
}

function routeFromHtmlFile(file) {
  const rel = path.relative(OUT, file).replace(/\\/g, "/")
  if (rel === "index.html") return "/"
  return "/" + rel.replace(/\/index\.html$/, "").replace(/\.html$/, "")
}

function urlExistsInOut(url) {
  if (!url.startsWith(SITE_URL)) return true // external link
  const p = url.slice(SITE_URL.length).split("?")[0].split("#")[0] || "/"
  if (p === "/") return fs.existsSync(path.join(OUT, "index.html"))
  const clean = p.replace(/^\/|\/$/g, "")
  return (
    fs.existsSync(path.join(OUT, clean)) ||
    fs.existsSync(path.join(OUT, `${clean}.html`)) ||
    fs.existsSync(path.join(OUT, clean, "index.html"))
  )
}

async function main() {
  const failures = []
  const warnings = []

  if (!fs.existsSync(OUT)) {
    console.error("ERROR: out/ directory does not exist. Run `npx next build` first.")
    process.exit(1)
  }

  const htmlFiles = walkHtml(OUT).sort()
  const titles = new Map()
  const descriptions = new Map()
  const reportRows = []
  const ogImagesToCheck = new Set()

  for (const file of htmlFiles) {
    const route = routeFromHtmlFile(file)
    if (EXCLUDED_ROUTES.has(route)) continue

    const html = fs.readFileSync(file, "utf8")

    // 1. Title check (exactly 1, 50-60 chars)
    const titleMatches = [...html.matchAll(/<title[^>]*>([\s\S]*?)<\/title>/gi)]
    if (titleMatches.length !== 1) {
      failures.push(`${route}: expected 1 <title>, found ${titleMatches.length}`)
    }
    const rawTitle = titleMatches[0]?.[1] ?? ""
    const title = decodeHtmlEntities(rawTitle).trim()
    if (title.length < 50 || title.length > 60) {
      failures.push(`${route}: title length ${title.length} outside 50-60 ("${title}")`)
    }
    if (titles.has(title)) {
      failures.push(`${route}: duplicate title also used on ${titles.get(title)} ("${title}")`)
    }
    titles.set(title, route)

    // 2. Meta description check (exactly 1, 140-160 chars, no &#x27; raw entities)
    const descMatches = [
      ...html.matchAll(/<meta[^>]*name="description"[^>]*content="([^"]*)"/gi),
      ...html.matchAll(/<meta[^>]*content="([^"]*)"[^>]*name="description"/gi),
    ]
    if (descMatches.length !== 1) {
      failures.push(`${route}: expected 1 meta description, found ${descMatches.length}`)
    }
    const rawDesc = descMatches[0]?.[1] ?? ""
    if (/&#x27;|&#39;/i.test(rawDesc)) {
      failures.push(`${route}: raw apostrophe HTML entity found in meta description`)
    }
    const desc = decodeHtmlEntities(rawDesc).trim()
    if (desc.length < 140 || desc.length > 160) {
      failures.push(`${route}: description length ${desc.length} outside 140-160 ("${desc}")`)
    }
    if (descriptions.has(desc)) {
      failures.push(`${route}: duplicate description also used on ${descriptions.get(desc)}`)
    }
    descriptions.set(desc, route)

    // 3. Canonical check (exactly 1)
    const canMatches = [...html.matchAll(/<link[^>]*rel="canonical"[^>]*>/gi)]
    if (canMatches.length !== 1) {
      failures.push(`${route}: expected 1 canonical link, found ${canMatches.length}`)
    }

    // 4. OG image + Twitter image presence
    const ogImgM = html.match(/<meta[^>]*property="og:image"[^>]*content="([^"]+)"/i)
    const twImgM = html.match(/<meta[^>]*name="twitter:image"[^>]*content="([^"]+)"/i)
    if (!ogImgM) failures.push(`${route}: missing og:image`)
    else ogImagesToCheck.add(ogImgM[1])
    if (!twImgM) failures.push(`${route}: missing twitter:image`)
    else ogImagesToCheck.add(twImgM[1])

    // 5. OpenGraph type check (profile ONLY on /about)
    const ogTypeM = html.match(/<meta[^>]*property="og:type"[^>]*content="([^"]+)"/i)
    const ogType = ogTypeM?.[1] ?? ""
    if (ogType === "profile" && route !== "/about") {
      failures.push(`${route}: og:type="profile" is only allowed on /about`)
    }

    // 6. H1 check (exactly 1 visible H1)
    const h1Matches = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)]
    if (h1Matches.length !== 1) {
      failures.push(`${route}: expected 1 <h1>, found ${h1Matches.length}`)
    }

    // 7. JSON-LD parsing & hygiene
    const ldBlocks = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)]
    const ldTypes = []
    for (const m of ldBlocks) {
      try {
        const parsed = JSON.parse(m[1])
        if (parsed.aggregateRating || parsed.review) {
          failures.push(`${route}: fabricated aggregateRating/review found in JSON-LD`)
        }
        if (Array.isArray(parsed["@graph"])) {
          ldTypes.push(`@graph[${parsed["@graph"].map((n) => n["@type"]).join(",")}]`)
        } else {
          ldTypes.push(Array.isArray(parsed["@type"]) ? parsed["@type"].join("+") : parsed["@type"] || "unknown")
        }
      } catch (e) {
        failures.push(`${route}: invalid JSON-LD (${e.message})`)
      }
    }

    // Route-specific assertions
    if (route === "/about") {
      const relMeCount = (html.match(/rel="[^"]*\bme\b[^"]*"/gi) || []).length
      if (relMeCount < 2) failures.push(`/about: expected >= 2 rel="me" links, found ${relMeCount}`)
      if (!ldTypes.some((t) => t.includes("@graph") && t.includes("ProfilePage") && t.includes("Person"))) {
        failures.push(`/about: missing @graph with ProfilePage + Person`)
      }
    }
    if (route === "/hire") {
      if (!ldTypes.includes("FAQPage")) failures.push(`/hire: missing FAQPage JSON-LD`)
    }
    if (route.startsWith("/blog/")) {
      if (!ldTypes.some((t) => t.includes("TechArticle"))) {
        failures.push(`${route}: missing TechArticle/BlogPosting JSON-LD`)
      }
    }

    reportRows.push({
      route,
      titleLen: title.length,
      descLen: desc.length,
      can: canMatches.length,
      ogImg: ogImgM ? ogImgM[1].replace(SITE_URL, "") : "MISSING",
      ld: ldTypes.join(", "),
    })
  }

  // Verify every referenced OG image exists in out/ and is 1200x630
  for (const imgUrl of ogImagesToCheck) {
    if (!imgUrl.startsWith(SITE_URL)) continue
    const rel = imgUrl.slice(SITE_URL.length).replace(/^\//, "")
    const fp = path.join(OUT, rel)
    if (!fs.existsSync(fp)) {
      failures.push(`OG image missing in out/: ${imgUrl}`)
      continue
    }
    const meta = await sharp(fp).metadata()
    if (meta.width !== 1200 || meta.height !== 630) {
      failures.push(`OG image ${rel} has dimensions ${meta.width}x${meta.height}, expected 1200x630`)
    }
  }

  // Homepage-specific assertions (D17 / D18 / D20)
  const homeHtml = fs.readFileSync(path.join(OUT, "index.html"), "utf8")
  const bootHubStart = homeHtml.indexOf('id="bootHub"')
  if (bootHubStart === -1) failures.push("/: missing visible #bootHub section")
  const diconAnchors = (homeHtml.match(/<a class="dicon" href="[^"]+"/g) || []).length
  if (diconAnchors < 5) failures.push(`/: expected >= 5 real <a class="dicon"> desktop tiles, found ${diconAnchors}`)
  const visibleContentLinks = [
    ...homeHtml.slice(Math.max(0, bootHubStart)).matchAll(/href="(\/[a-z0-9/_.-]+)"/gi),
  ].map((m) => m[1])
  if (visibleContentLinks.length < 10) {
    failures.push(`/: expected >= 10 visible content anchors outside sr-only, found ${visibleContentLinks.length}`)
  }

  // Measure initial homepage JS script bytes
  const homeScripts = [...homeHtml.matchAll(/<script[^>]+src="([^"]+)"/gi)].map((m) => m[1])
  let homeJsBytes = 0
  for (const s of homeScripts) {
    const fp = path.join(OUT, s.replace(/^\//, ""))
    if (fs.existsSync(fp)) homeJsBytes += fs.statSync(fp).size
  }

  // Sitemap assertions (D6)
  const smPath = path.join(OUT, "sitemap.xml")
  if (!fs.existsSync(smPath)) {
    failures.push("Missing out/sitemap.xml")
  } else {
    const sm = fs.readFileSync(smPath, "utf8")
    const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
    const lastmods = [...sm.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1])
    const priorityCount = (sm.match(/<priority>/g) || []).length
    const changefreqCount = (sm.match(/<changefreq>/g) || []).length

    if (priorityCount > 0) failures.push(`sitemap.xml still contains ${priorityCount} <priority> tags`)
    if (changefreqCount > 0) failures.push(`sitemap.xml still contains ${changefreqCount} <changefreq> tags`)
    if (new Set(lastmods).size < 2) {
      failures.push(`sitemap.xml has only ${new Set(lastmods).size} unique <lastmod> date(s)`)
    }
    const nowMs = Date.now() + 60_000
    for (const lm of lastmods) {
      if (new Date(lm).getTime() > nowMs) failures.push(`sitemap.xml has future lastmod: ${lm}`)
    }
    for (const loc of locs) {
      if (!urlExistsInOut(loc)) failures.push(`sitemap.xml URL does not exist in out/: ${loc}`)
    }
    for (const row of reportRows) {
      const expected = row.route === "/" ? SITE_URL : `${SITE_URL}${row.route}`
      if (!locs.includes(expected) && !locs.includes(`${expected}/`)) {
        failures.push(`Indexable route missing from sitemap.xml: ${row.route}`)
      }
    }
  }

  // Robots.txt assertions (D15)
  const robotsPath = path.join(OUT, "robots.txt")
  if (!fs.existsSync(robotsPath)) {
    failures.push("Missing out/robots.txt")
  } else {
    const robots = fs.readFileSync(robotsPath, "utf8")
    for (const bot of ["Claude-SearchBot", "Claude-User", "Perplexity-User", "Applebot", "Meta-ExternalAgent", "PerplexityBot", "OAI-SearchBot"]) {
      if (!robots.includes(`User-Agent: ${bot}`) && !robots.includes(`User-agent: ${bot}`)) {
        failures.push(`robots.txt missing named group for ${bot}`)
      }
    }
  }

  // Machine-readable feeds + JSON Schema + RSS
  for (const feed of ["llms.txt", "llms-full.txt", "content.json", "content.txt", "rss.xml", "schemas/portfolio.json"]) {
    const fp = path.join(OUT, feed)
    if (!fs.existsSync(fp)) {
      failures.push(`Missing feed file: out/${feed}`)
      continue
    }
    const body = fs.readFileSync(fp, "utf8")
    if (feed.endsWith(".json")) {
      try {
        JSON.parse(body)
      } catch (e) {
        failures.push(`out/${feed} is not valid JSON: ${e.message}`)
      }
    }
    // Check every fedxd.net URL referenced resolves in out/
    const urls = [...body.matchAll(/https:\/\/fedxd\.net\/[^\s)"'<>,]+/g)].map((m) =>
      m[0].replace(/[.,;:]+$/, "")
    )
    for (const u of new Set(urls)) {
      if (!urlExistsInOut(u)) {
        failures.push(`out/${feed} links to missing URL: ${u}`)
      }
    }
  }

  // Print concise report
  console.log("\n=== SEO / AEO / GEO VERIFICATION REPORT ===")
  console.log(`Routes checked:       ${reportRows.length}`)
  console.log(`Unique OG cards:      ${ogImagesToCheck.size} (all 1200x630 verified)`)
  console.log(`Homepage JS payload:  ${(homeJsBytes / 1024).toFixed(1)} KB (${homeJsBytes} bytes) across ${homeScripts.length} scripts`)
  console.log(`Homepage <a.dicon>:   ${diconAnchors} real desktop anchor tiles`)
  console.log("")
  console.table(reportRows)

  if (warnings.length) {
    console.warn("\nWarnings:")
    for (const w of warnings) console.warn("  -", w)
  }

  if (failures.length) {
    console.error(`\nFAILED (${failures.length} issue(s)):`)
    for (const f of failures) console.error("  ✗", f)
    process.exit(1)
  }

  console.log("\n✓ ALL SEO / AEO / GEO ASSERTIONS PASSED.")
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
