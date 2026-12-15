# Flow 025 — SEO / AEO / GEO Engine Optimization (`ENGINEOPTIMIZATION.md`)

**Date:** 2026-12-15
**Scope:** End-to-end technical SEO, Entity SEO, AEO/GEO surfaces, visible boot hub + lazy OS loading, OG card generation, indexing pipelines, and build-time verification across `fedxd.net`.

---

## 1. Entry Points Affected

1. **Build-Time Asset & Verification Entry Points**
   - `scripts/generate-og-images.mjs` (`npm run generate:og`) → generates 21 `1200×630` PNG social cards into `public/og-image.png`, `public/og/*.png`, `public/og/projects/*.png`, and `public/og/blog/*.png`.
   - `scripts/verify-seo.mjs` (`npm run verify:seo`) → asserts metadata, canonicals, OG image dimensions, JSON-LD parsing, sitemap hygiene, RSS/feeds, and homepage visible anchors against `out/`.
   - `scripts/deploy.sh` → invokes `scripts/ping-indexnow.mjs` after `gh-pages` push to notify IndexNow endpoints of genuinely modified URLs.

2. **Homepage Interactive + Crawlable Entry Point (`/`)**
   - `app/page.tsx` → renders `<JsonLd schema={personSchema()} />`, `<JsonLd schema={websiteSchema()} />`, and `<BoxComputer />` (no `sr-only` hidden crawl wall).
   - `components/machine/box-computer.tsx` → renders static `BOX_COMPUTER_MARKUP` (including visible `#bootHub` + real `<a class="dicon" href="...">` tiles) and attaches a lightweight Power On / `?app=...` listener.
   - Only when `#pwr` or `#bootHubPower` is clicked (or `?app=projects&project=<slug>` is present) does `BoxComputer` call `import("./box-computer-engine")` → `initBoxComputer(root, { autoPowerOn, initialApp, initialProject })`.

3. **Static SEO / Editorial Routes (`output: "export"`)**
   - Updated routes: `/`, `/portfolio`, `/about`, `/projects`, `/projects/[slug]`, `/skills`, `/experience`, `/education`, `/achievements`, `/contact`, `/privacy`, `/tos`.
   - New routes: `/hire`, `/blog`, `/blog/[slug]`, `/rss.xml`, `/schemas/portfolio.json`, `/<indexnow-key>.txt`.

---

## 2. Execution Flow & Call Graph

### A. Static Build & Metadata Pipeline

```
portfolio_data/projectsData.js + portfolio_data/*-data.js + portfolio_data/blog/*.ts
  │
  ├─► scripts/generate-og-images.mjs (sharp + SVG)
  │     └─► public/og-image.png, public/og/{about,hire,projects,blog}.png,
  │         public/og/projects/<slug>.png, public/og/blog/<slug>.png
  │
  ├─► lib/portfolio/identity.ts (getIdentity: Person + hasOccupation + worksFor + alumniOf + sameAs)
  ├─► lib/portfolio/projects.ts (getProject, getProjectPresentation, extractTelemetry, readImageDimensions)
  ├─► lib/portfolio/blog.ts (getAllBlogPosts, getBlogPost, estimateWordCount)
  ├─► lib/portfolio/dates.ts (getLastModifiedForFiles, getProjectLastModified, getProjectDatePublished)
  │
  ├─► lib/portfolio/metadata.ts (buildPageMetadata, getProjectSeoMeta)
  │     └─► Every app/**/page.tsx metadata / generateMetadata()
  │           (guarantees 50-60 char title, 140-160 char description, canonical, og:image, twitter:image)
  │
  ├─► lib/portfolio/json-ld.tsx
  │     ├─► app/page.tsx             → personSchema() + websiteSchema()
  │     ├─► app/about/page.tsx       → aboutGraphSchema() (@graph: WebSite + ProfilePage + Person) + breadcrumbsSchema()
  │     ├─► app/hire/page.tsx        → faqPageSchema() (verbatim parity) + personSchema() + breadcrumbsSchema()
  │     ├─► app/projects/[slug]      → projectSchema() (["SoftwareApplication","SoftwareSourceCode"]) + breadcrumbsSchema()
  │     ├─► app/blog/[slug]          → techArticleSchema() (["TechArticle","BlogPosting"]) + breadcrumbsSchema()
  │     └─► app/{projects,blog}      → collectionSchema() + breadcrumbsSchema()
  │
  └─► Static Route Handlers (export const dynamic = "force-static")
        ├─► app/sitemap.ts           → git-derived <lastmod>, zero <priority>/<changefreq>
        ├─► app/robots.ts            → explicit AI search/user fetchers + repeated DISALLOWED_PATHS
        ├─► app/rss.xml/route.ts     → RSS 2.0 feed of blog posts + projects
        ├─► app/llms.txt/route.ts    → llmstxt.org format + X-Robots-Tag: noindex
        ├─► app/llms-full.txt/route.ts, app/content.json/route.ts, app/content.txt/route.ts
        └─► public/schemas/portfolio.json (resolves content.json $schema)
```

### B. Homepage Boot & Anchor Interception Flow

```
GET / (static out/index.html)
  └─► Renders visible #bootHub (<h1>, bio, Power On button, 10+ <a href> links)
      + desktop <a class="dicon" href="/about|/projects|/hire|/contact|/resume.pdf|/privacy">
      (JS payload on first paint: 782 KB vs 1.35 MB baseline)
        │
        ├─ [JS Disabled / Crawler] ──► All text & links visibly rendered & functional
        │
        └─ [User clicks #pwr or #bootHubPower, or visits /?app=projects&project=<slug>]
              └─► BoxComputer.bootEngine()
                    └─► dynamic import("./box-computer-engine") (loads OS + projects-app + bundles)
                          └─► initBoxComputer(root, { autoPowerOn: true, initialApp, initialProject })
                                ├─► powerOn(): adds .is-powered to #bootHub, runs CRT boot → startxPhase()
                                ├─► startxPhase(): shows #desktop; if pendingApp, calls openApp(app, { project })
                                │     └─► buildProjectsApp(body, { initialProject }) opens case study directly
                                ├─► .dicon click handler:
                                │     ├─► Plain left-click → e.preventDefault() → openApp(app) / downloadResume()
                                │     └─► Cmd/Ctrl/Shift/middle-click → native browser navigation to href
                                └─► powerOff(): removes .is-powered from #bootHub (restores standby hub)
```

---

## 3. Specific Modifications in This Change Cycle

- **New files:**
  - `scripts/generate-og-images.mjs`, `scripts/verify-seo.mjs`, `scripts/ping-indexnow.mjs`
  - `lib/portfolio/metadata.ts`, `lib/portfolio/dates.ts`, `lib/portfolio/blog.ts`
  - `portfolio_data/blog/{types,index,post-teachback-voice,post-fxdc-parser,post-dual-surface-nextjs}.ts`
  - `app/hire/page.tsx`, `app/blog/page.tsx`, `app/blog/[slug]/page.tsx`, `app/rss.xml/route.ts`
  - `public/schemas/portfolio.json`, `public/og/*.png`, `public/og/projects/*.png`, `public/og/blog/*.png`, `public/<indexnow-key>.txt`, `config/indexnow-key.json`
- **Modified files:**
  - `package.json`, `config/constants.ts`, `app/layout.tsx`, `app/page.tsx`, `app/sitemap.ts`, `app/robots.ts`
  - `app/{about,portfolio,projects,projects/[slug],skills,experience,education,achievements,contact,privacy,tos}/page.tsx`
  - `app/{llms.txt,llms-full.txt,content.json,content.txt}/route.ts`
  - `lib/portfolio/{identity,types,json-ld,projects}.ts`
  - `components/seo/page-shell.tsx`
  - `components/machine/{box-computer.tsx,box-computer-markup.ts,box-computer.css,box-computer-engine.ts,projects-app.ts}`
  - `scripts/deploy.sh`, `EDITING-GUIDE.md`, `decisions.md`
