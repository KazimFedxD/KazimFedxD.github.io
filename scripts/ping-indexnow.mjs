#!/usr/bin/env node
/**
 * scripts/ping-indexnow.mjs — Submit modified URLs on fedxd.net to IndexNow
 * (notifies Bing, Yandex, Naver, Amazon, Seznam, and Yep in one POST).
 *
 * Usage:
 *   node scripts/ping-indexnow.mjs                  # auto-detect URLs from git diff HEAD~1..HEAD
 *   node scripts/ping-indexnow.mjs /hire /blog      # explicit paths
 *   node scripts/ping-indexnow.mjs --all            # all URLs in out/sitemap.xml
 *
 * Fail-safe: prints clear status and exits 0 on network errors so deploys never stall.
 */

import { execFileSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, "..")
const HOST = "fedxd.net"
const SITE_URL = `https://${HOST}`

const keyFile = path.join(ROOT, "config", "indexnow-key.json")
if (!fs.existsSync(keyFile)) {
  console.error("[indexnow] Missing config/indexnow-key.json — skipping.")
  process.exit(0)
}
const { key } = JSON.parse(fs.readFileSync(keyFile, "utf8"))
const keyLocation = `${SITE_URL}/${key}.txt`

function readAllSitemapUrls() {
  const smPath = path.join(ROOT, "out", "sitemap.xml")
  if (!fs.existsSync(smPath)) return []
  const xml = fs.readFileSync(smPath, "utf8")
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim())
}

function mapChangedFilesToUrls(files) {
  const urls = new Set()
  for (const f of files) {
    if (f.startsWith("app/about/") || f.includes("content/about")) urls.add(`${SITE_URL}/about`)
    else if (f.startsWith("app/hire/")) urls.add(`${SITE_URL}/hire`)
    else if (f.startsWith("app/blog/") || f.startsWith("portfolio_data/blog/")) {
      urls.add(`${SITE_URL}/blog`)
      for (const u of readAllSitemapUrls().filter((x) => x.includes("/blog/"))) urls.add(u)
    } else if (f.startsWith("app/projects/") || f.includes("projectsData.js") || f.endsWith("-data.js")) {
      urls.add(`${SITE_URL}/projects`)
      for (const u of readAllSitemapUrls().filter((x) => x.includes("/projects/"))) urls.add(u)
    } else if (f.startsWith("app/skills/") || f.includes("skills.json")) urls.add(`${SITE_URL}/skills`)
    else if (f.startsWith("app/experience/") || f.includes("experience.json")) urls.add(`${SITE_URL}/experience`)
    else if (f.startsWith("app/education/") || f.includes("education.json")) urls.add(`${SITE_URL}/education`)
    else if (f.startsWith("app/achievements/") || f.includes("achievements.json")) urls.add(`${SITE_URL}/achievements`)
    else if (f.startsWith("app/contact/") || f.includes("contact.json")) urls.add(`${SITE_URL}/contact`)
    else if (f.startsWith("app/portfolio/")) urls.add(`${SITE_URL}/portfolio`)
    else if (f.startsWith("app/privacy/") || f.includes("privacy.ts")) urls.add(`${SITE_URL}/privacy`)
    else if (f.startsWith("app/tos/") || f.includes("terms.ts")) urls.add(`${SITE_URL}/tos`)
    else if (f.startsWith("components/machine/") || f === "app/page.tsx") urls.add(`${SITE_URL}/`)
  }
  return [...urls]
}

async function main() {
  const args = process.argv.slice(2)
  let urlList = []

  if (args.includes("--all")) {
    urlList = readAllSitemapUrls()
  } else if (args.length > 0) {
    urlList = args.map((p) => (p.startsWith("http") ? p : `${SITE_URL}${p.startsWith("/") ? p : "/" + p}`))
  } else {
    try {
      const diff = execFileSync("git", ["diff", "--name-only", "HEAD~1", "HEAD"], {
        cwd: ROOT,
        encoding: "utf8",
      })
      const changed = diff.split(/\r?\n/).filter(Boolean)
      urlList = mapChangedFilesToUrls(changed)
    } catch {
      urlList = []
    }
  }

  if (urlList.length === 0) {
    console.log("[indexnow] No modified indexable routes detected — skipping ping.")
    return
  }

  const payload = {
    host: HOST,
    key,
    keyLocation,
    urlList,
  }

  console.log(`[indexnow] Submitting ${urlList.length} modified URL(s) to api.indexnow.org...`)
  try {
    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify(payload),
    })
    console.log(`[indexnow] Response: HTTP ${res.status} ${res.statusText}`)
  } catch (err) {
    console.warn("[indexnow] Ping failed (non-fatal):", err?.message || err)
  }
}

main()
