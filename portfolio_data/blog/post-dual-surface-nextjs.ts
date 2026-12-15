import type { BlogPost } from "./types"

export const dualSurfaceNextjsPost: BlogPost = {
  slug: "dual-surface-nextjs-static-export-portfolio",
  title: "Engineering a Dual-Surface Portfolio: Interactive Retro-OS Canvas and Zero-JS Static HTML in Next.js 16",
  shortTitle: "Dual-Surface Retro-OS in Next.js 16",
  description:
    "Architecture breakdown by Kazim Abbas (FedxD): serving an interactive retro OS alongside zero-JS static HTML, lazy-loaded JS, and @graph JSON-LD in Next.js 16.",
  leadAnswer:
    "Creative canvas or retro-OS portfolios usually fail search engines and AI crawlers because non-JS bots see an empty shell and users pay megabytes of upfront JavaScript. On fedxd.net, Next.js 16 static export pairs a visible pre-boot hub and lazy-loaded OS engine on `/` with zero-JS semantic sub-routes fed by one single source of truth.",
  category: "Web Architecture & SEO",
  datePublished: "2026-12-10",
  dateModified: "2026-12-15",
  readingTimeMinutes: 11,
  keywords: [
    "Next.js 16",
    "Static Export",
    "Technical SEO",
    "AEO",
    "GEO",
    "JSON-LD",
    "Core Web Vitals",
    "Lazy Loading",
    "Entity SEO",
    "Kazim Abbas",
  ],
  ogImage: "/og/blog/dual-surface-nextjs-static-export-portfolio.png",
  relatedProjects: [
    {
      slug: "portfolio-website",
      label: "Portfolio Website (fedxd.net) case study",
      context: "The live dual-surface FX-01 workstation and editorial semantic portfolio analyzed in this article.",
    },
    {
      slug: "teachback",
      label: "TeachBack case study",
      context: "An example of a deep, statically exported, per-project themed engineering case study on fedxd.net.",
    },
    {
      slug: "fullstack-template",
      label: "Full-Stack Template case study",
      context: "Production frontend and backend engineering patterns shared across projects.",
    },
  ],
  relatedPosts: [
    {
      slug: "voice-first-ai-dialogue-django-channels",
      label: "Building a Real-Time Voice-First AI Dialogue Loop with Django Channels, Deepgram, Groq, and ElevenLabs",
    },
    {
      slug: "custom-lexer-parser-python-serialization",
      label: "Designing a Hand-Built Lexer, Recursive-Descent Parser, and Type-Safe Object Serializer in Pure Python",
    },
  ],
  sections: [
    {
      id: "the-creative-portfolio-crawler-trap",
      heading: "The Creative Portfolio Trap: Why Interactive OS Sites Vanish from Search & AI Answers",
      directAnswer:
        "Most AI retrieval crawlers — including OAI-SearchBot, PerplexityBot, and Claude-SearchBot — fetch raw HTML without executing client-side JavaScript. If a portfolio locks its projects, bio, and navigation behind a canvas boot screen or `sr-only` off-screen CSS, crawlers either index an empty shell or discount the hidden text as spam.",
      paragraphs: [
        "When I rebuilt fedxd.net as the FX-01 Workstation — a retro CRT monitor with a BIOS POST sequence, synthesized Web Audio startup chord, draggable Hyprland-inspired glass windows, an interactive terminal shell, and seven playable mini-games — I deliberately refused to water down the creative experience. The interactive desktop is what makes a visitor remember the site.",
        "Yet auditing the live site through both classic search and modern AI-answer-engine lenses exposed three painful structural bugs that affect almost every creative developer portfolio:",
        "First, **script-only navigation**. Every desktop icon in the OS started life as a `<div data-app='projects'>` or `<button>` with an imperative click handler. Zero `<a href>` anchors existed in the desktop markup, meaning crawlers could not traverse from the OS tiles to individual case studies.",
        "Second, **off-screen hidden fallbacks**. Our initial quick fix placed a 1,500-character biography and 15 internal links inside a Tailwind `sr-only` block (`position: absolute; width: 1px; height: 1px; clip-path: inset(50%)`). While helpful for screen readers, relying on off-screen CSS as the *only* copy on the homepage is precisely the hidden-text pattern Google's spam policies flag and discount.",
        "Third, **eager bundle bloat**. Importing `box-computer-engine.ts`, `projects-app.ts`, and all nine multi-kilobyte `portfolio_data/*-data.js` bundles statically inside `BoxComputer` shipped 1.42 MB (1.35 MiB) of JavaScript across 14 script tags on first load — before the visitor had even clicked the monitor's Power button.",
      ],
      table: {
        caption: "Failure modes audited on fedxd.net vs. dual-surface architectural fixes",
        headers: ["Failure Mode", "Observed Impact", "Dual-Surface Architectural Fix"],
        rows: [
          [
            "Hidden `sr-only` homepage copy",
            "Only 450 visible chars without JS; hidden H1 risks spam discounting",
            "Visible FX-01 Standby Boot Hub rendered inside `#screen` before Power On",
          ],
          [
            "Button/div-only OS icons",
            "0 real content anchors in desktop chrome",
            "Real `<a href='/projects'>` tiles with `preventDefault()` only on plain left-click",
          ],
          [
            "Eager OS engine bundle on `/`",
            "1.42 MB JS downloaded before visitor powers on CRT",
            "Dynamic `import('./box-computer-engine')` triggered strictly on Power On or `?app=`",
          ],
          [
            "Next.js `openGraph` overwrite",
            "0 `og:image` tags on every sub-page (`/about`, `/projects`, etc.)",
            "Central `buildPageMetadata()` helper + 21 generated 1200×630 PNG cards via `sharp`",
          ],
          [
            "Build-time `new Date()` sitemap",
            "All 24 URLs claimed modified on every build + 48 ignored tags",
            "Git-derived per-route `lastmod` dates; stripped `<priority>` and `<changefreq>`",
          ],
        ],
      },
      citations: [
        { label: "Google Search Central — Understand JavaScript SEO Basics", url: "https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics" },
        { label: "Google Search Central — Spam Policies (Hidden Text & Links)", url: "https://developers.google.com/search/docs/essentials/spam-policies#hidden-text-and-links" },
      ],
    },
    {
      id: "single-source-of-truth-dual-surface",
      heading: "Designing One Single Source of Truth Across OS Windows, Static Routes, and Machine Feeds",
      directAnswer:
        "Duplicating portfolio copy between an interactive SPA and standalone SEO pages guarantees content drift within weeks. Using Next.js 16 `output: 'export'`, every fact on fedxd.net lives once in `portfolio_data/*` and `lib/portfolio/*`, automatically feeding the OS windows, zero-JS HTML routes, JSON-LD, `/sitemap.xml`, `/rss.xml`, and `/llms.txt`.",
      paragraphs: [
        "The single architectural decision that kept fedxd.net maintainable is strict separation between **authoring sources** and **rendering surfaces**. All projects live in `portfolio_data/projectsData.js` plus per-project `*-data.js` modules; biography, skills, experience, education, achievements, contact info, legal documents, and blog posts live in typed modules under `portfolio_data/`. A server-only accessor layer in `lib/portfolio/` normalizes those files once without copying prose.",
        "Because Next.js 16 runs with `output: 'export'`, running `npx next build` compiles every standalone route (`/about`, `/portfolio`, `/projects`, `/projects/[slug]`, `/hire`, `/blog`, `/blog/[slug]`, `/skills`, `/experience`, `/education`, `/achievements`, `/contact`, `/privacy`, `/tos`) into plain static HTML files inside `out/`. None of those editorial pages mount React client state — navigation highlighting uses a server-passed `activePath` prop, category jumps use native HTML `#id` anchors, and animations use pure CSS respecting `prefers-reduced-motion`.",
        "Critically, there is **zero user-agent sniffing or cloaking**. Googlebot, PerplexityBot, OAI-SearchBot, and human browsers receive byte-for-byte identical HTML on every route. Humans arriving via a Google search result land on a fast, styled editorial page with a clear CTA to boot the interactive FX-01 desktop (`/?app=projects&project=teachback`).",
      ],
      numberedSteps: [
        "Author project, biography, or article data once in `portfolio_data/`.",
        "Expose normalized TypeScript shapes through `lib/portfolio/{identity,content,projects,blog,dates}.ts`.",
        "Generate 1200×630 PNG social cards at build time via `scripts/generate-og-images.mjs` using `sharp`.",
        "Render static zero-JS HTML routes with shared `buildPageMetadata()` and `<JsonLd />` builders.",
        "Emit static feeds (`/sitemap.xml`, `/rss.xml`, `/llms.txt`, `/content.json`) using `export const dynamic = 'force-static'`.",
        "Run `scripts/verify-seo.mjs` over `out/` to enforce title lengths, description lengths, canonicals, OG images, and valid JSON-LD before any deploy.",
      ],
      citations: [
        { label: "Next.js Official Documentation — Static Exports (`output: 'export'`)", url: "https://nextjs.org/docs/app/guides/static-exports" },
      ],
    },
    {
      id: "visible-boot-hub-and-lazy-loading",
      heading: "Visible Standby Boot Hub, Real Anchor Tiles, and Boot-Boundary Code Splitting",
      directAnswer:
        "Instead of shipping 1.4 MB of OS engine JavaScript on initial paint and hiding links behind `sr-only`, fedxd.net renders a visible FX-01 Standby Boot Hub inside the CRT screen before Power On, upgrades desktop icons to real `<a href>` links, and dynamically imports the OS engine only when the visitor clicks Power On.",
      paragraphs: [
        "The FX-01 CRT monitor already starts powered off — visitors click the glowing green Power switch on the bezel to trigger the degauss flash, BIOS POST readout, and desktop boot. That physical interaction gives us the cleanest possible code-splitting boundary in web engineering.",
        "In the updated `BoxComputer` client wrapper, we removed the static top-level import of `box-computer-engine.ts` (which transitively imports `projects-app.ts`, `projects-app.css`, and all nine project data bundles). On initial paint, the browser downloads only the tiny React shell, `BOX_COMPUTER_MARKUP`, and `box-computer.css`. Inside the CRT screen sits `#bootHub`: a crisp, visible midnight-purple and phosphor-green standby panel containing the page's real `<h1>`, role, Karachi location, 2-sentence engineering summary, a prominent Power On CTA, and a clean visible navigation bar of real `<a href>` links.",
        "When JavaScript is disabled — or when a non-JS AI crawler fetches `/` — that entire standby hub is visibly rendered and every link works natively. When a human clicks **Power On**, the thin listener runs `import('./box-computer-engine')`, loads the interactive OS chunk on demand, hides `#bootHub`, and boots the CRT seamlessly.",
        "Inside the desktop itself, content icons (`About Me`, `Projects`, `Contact`, `Hire Me`, `Resume`, `Legal`) are real `<a class='dicon' href='/projects' data-app='projects'>` anchors. The click handler checks for a plain left-click (`!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0`) before calling `e.preventDefault()` and launching the in-OS window. Cmd-click, Ctrl-click, middle-click, and crawler discovery all follow the real URL naturally.",
      ],
      codeBlock: {
        language: "typescript",
        caption: "Boot-boundary dynamic import and progressive-enhancement anchor handler",
        code: `// 1. Lazy-load the heavy OS engine strictly on Power On (or ?app= deep-link)
const bootEngine = (initialApp?: string | null, initialProject?: string | null) => {
  if (disposed || loadingPromise) return
  loadingPromise = import("./box-computer-engine").then(({ initBoxComputer }) => {
    if (disposed) return
    engineCleanup = initBoxComputer(root, {
      autoPowerOn: true,
      initialApp: initialApp ?? null,
      initialProject: initialProject ?? null,
    })
  })
}

// 2. Real <a class="dicon" href="/projects"> tiles preserve Cmd/Ctrl/middle-click
function isPlainLeftClick(e: MouseEvent) {
  return !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0
}

anchorEl.addEventListener("click", (e) => {
  if (!isPlainLeftClick(e)) return
  e.preventDefault()
  openApp(appId)
})`,
      },
      citations: [
        { label: "web.dev — Optimize Largest Contentful Paint (LCP)", url: "https://web.dev/articles/optimize-lcp" },
        { label: "web.dev — Optimize Interaction to Next Paint (INP)", url: "https://web.dev/articles/optimize-inp" },
      ],
    },
    {
      id: "entity-seo-metadata-and-edge-realities",
      heading: "Entity Disambiguation, Next.js OpenGraph Pitfalls, and Static-Host Edge Headers",
      directAnswer:
        "Three subtle production traps break otherwise clean Next.js static sites: Next.js replaces rather than merges page-level `openGraph` objects (dropping `og:image` on every sub-page), GitHub Pages ignores `next.config.mjs` and Route Handler HTTP headers, and Cloudflare Bot Fight Mode can return 403 to crawlers your `robots.txt` explicitly allows.",
      paragraphs: [
        "Even with pristine HTML, real-world search visibility fails in the seams between framework metadata, structured data, and CDN edges. Our audit of fedxd.net caught three high-impact subtleties worth documenting for anyone running Next.js static exports behind Cloudflare:",
        "First, **Next.js `openGraph` replacement**. In Next.js App Router, defining `openGraph: { title, description, url, type }` on `/about` or `/projects/[slug]` silently *overwrites* the root layout's `openGraph.images` instead of deep-merging. Every sub-page on our site emitted zero `og:image` tags until we centralized metadata construction in `lib/portfolio/metadata.ts` (`buildPageMetadata`) so every route explicitly attaches its own `1200×630` PNG card.",
        "Second, **Entity Home disambiguation with `@graph` and `rel='me'`**. Because 'Kazim Abbas' is shared by multiple unrelated public professionals, `/about` acts as our canonical Entity Home: declaring all four foundational identity facts (name + handle FedxD, engineering stack, remote/freelance availability, verifiable awards and Bahria University Karachi Campus affiliation) within the first 150 words, emitting a single JSON-LD `@graph` linking `WebSite`, `ProfilePage`, and `Person` via permanent `#person` and `#website` `@id`s, and attaching `rel='me'` to every visible verified outbound profile link.",
        "Third, **static hosting header realities**. When `output: 'export'` deploys to GitHub Pages, headers returned from `app/llms.txt/route.ts` or `next.config.mjs` (such as `X-Robots-Tag: noindex`) are stripped because GitHub Pages only serves the generated files in `out/`. Similarly, `http://` redirects and AI crawler allowances (`PerplexityBot`, `YouBot`) are enforced at the **Cloudflare proxy edge**, not by GitHub Pages. Testing production with real `curl -I -A '<BotUA>'` checks — and verifying response headers like `cf-ray` versus `x-github-request-id` — is the only reliable way to confirm what crawlers actually receive.",
      ],
      subsections: [
        {
          heading: "Automating SEO Regression Checks in CI Before Every Deploy",
          paragraphs: [
            "Manual spot-checks miss regressions after visual redesigns. Writing a build-time verification script (`scripts/verify-seo.mjs`) that parses every HTML, XML, and JSON file in `out/` guarantees that no future commit can accidentally ship a 404 OG image, a duplicate title, a missing canonical tag, an invalid JSON-LD block, or a build-timestamp sitemap.",
          ],
        },
      ],
      citations: [
        { label: "Next.js Official Docs — Metadata Merging & `generateMetadata`", url: "https://nextjs.org/docs/app/api-reference/functions/generate-metadata" },
        { label: "Schema.org — ProfilePage & Person Vocabulary", url: "https://schema.org/ProfilePage" },
        { label: "Google Search Central — Sitemaps Best Practices", url: "https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap" },
      ],
    },
    {
      id: "measuring-and-maintaining-the-system",
      heading: "Honest Measurement: Separating Google Search Metrics from Bing AI Citations",
      directAnswer:
        "Technical SEO and GEO work compounds only when verified against real crawler telemetry. Track classic indexing in Google Search Console, citation grounding in Bing Webmaster Tools (which feeds Copilot and ChatGPT Search), and edge bot status codes in Cloudflare logs — keeping Google impressions and Bing citations strictly separate.",
      paragraphs: [
        "One final lesson from implementing this optimization pass: be skeptical of silver-bullet hype. `/llms.txt` is clean, cheap to maintain, and helpful for developer agents like Cursor or RAG pipelines, so we keep it accurate and mark it `noindex` — yet we never rely on it to move Google AI Overviews. Likewise, `FAQPage` JSON-LD on `/hire` improves entity clarity and Bing/Copilot grounding even though Google no longer renders commercial FAQ rich-result dropdowns.",
        "What actually moves the needle is durable engineering substance: crawlable static HTML, honest git-derived sitemaps submitted cleanly to Google Search Console and pinged via IndexNow to Bing, fast Core Web Vitals, real measured benchmarks on every project case study, and consistent cross-web entity verification.",
        "Want to see the architecture live? Explore the Portfolio Website case study, inspect the generated `/content.json` and `/rss.xml` feeds, or visit my hiring page if you want help engineering a fast backend or full-stack web architecture.",
      ],
      bullets: [
        "Re-submit `/sitemap.xml` in Google Search Console whenever migrating from a legacy static sitemap to a dynamic Next.js sitemap.",
        "Ping IndexNow on deploy strictly for URLs whose underlying content changed, notifying Bing, Yandex, Naver, Seznam, and Yep in one request.",
        "Audit live crawler HTTP status codes (`PerplexityBot`, `OAI-SearchBot`, `Claude-SearchBot`, `Googlebot`, `Bingbot`) directly at the CDN edge after any WAF or Bot Fight Mode change.",
      ],
    },
    {
      id: "build-time-seo-verification-harness",
      heading: "Enforcing Technical SEO Invariants Automatically with a Build-Time Verification Harness",
      directAnswer:
        "Technical SEO degrades silently across refactors unless every invariant is asserted against the compiled `out/` directory. Running a zero-dependency Node verification script after `next build` checks title lengths, description lengths, canonical uniqueness, 1200×630 OG images, valid JSON-LD parsing, honest sitemap dates, and visible homepage links before any deploy.",
      paragraphs: [
        "One of the sharpest takeaways from auditing fedxd.net was how easily an invisible SEO bug survives a complete visual redesign. Our `og:image` drop across sub-pages had survived multiple page rewrites simply because browsers render the page identically whether `<meta property='og:image'>` exists or not. You only notice weeks later when someone pastes a project link into Slack or LinkedIn and gets a bare text card.",
        "Rather than relying on manual browser DevTools inspections after every edit, we treat SEO invariants the same way backend teams treat database migration tests: as deterministic build assertions in `scripts/verify-seo.mjs`. Every time `npm run verify:seo` executes against the statically exported `out/` tree, it inspects every HTML, XML, and JSON artifact that GitHub Pages will serve:",
        "First, it extracts `<title>`, `<meta name='description'>`, and `<link rel='canonical'>` from every indexable route, asserting strict length windows (50–60 characters for titles, 140–160 characters for descriptions), zero duplicates across routes, zero raw `&#x27;` entities, and exactly one canonical tag per page including `/`.",
        "Second, it verifies that every single route emits both `og:image` and `twitter:image`, resolves each referenced image file on disk inside `out/`, and confirms its actual pixel dimensions are `1200×630` using `sharp`.",
        "Third, it extracts every `<script type='application/ld+json'>` block, parses it with `JSON.parse()`, asserts permanent `#person` and `#website` `@id` continuity, verifies `@graph` + `ProfilePage` on `/about`, checks verbatim FAQ parity on `/hire`, and rejects any fabricated `aggregateRating` or `review` fields.",
        "Finally, it parses `out/sitemap.xml` and `out/rss.xml` to ensure zero `<priority>` or `<changefreq>` tags remain, every `<lastmod>` is strictly in the past with genuinely distinct timestamps across routes, and `out/index.html` exposes visible `<h1>` copy and real `<a href>` navigation links outside any `sr-only` container.",
      ],
      codeBlock: {
        language: "javascript",
        caption: "Representative build-time assertion pattern from scripts/verify-seo.mjs",
        code: `// Verify every statically exported HTML route meets metadata & JSON-LD contracts
for (const routeFile of indexableHtmlFiles) {
  const html = fs.readFileSync(routeFile, "utf8")
  const title = html.match(/<title[^>]*>([^<]+)<\\/title>/i)?.[1] ?? ""
  const desc = html.match(/<meta[^>]*name="description"[^>]*content="([^"]*)"/i)?.[1] ?? ""
  const canonicals = html.match(/rel="canonical"/gi) ?? []
  const ogImages = html.match(/property="og:image"/gi) ?? []

  if (title.length < 50 || title.length > 60) failures.push(\`Title length \${title.length}: \${routeFile}\`)
  if (desc.length < 140 || desc.length > 160) failures.push(\`Description length \${desc.length}: \${routeFile}\`)
  if (canonicals.length !== 1) failures.push(\`Expected 1 canonical, got \${canonicals.length}: \${routeFile}\`)
  if (ogImages.length < 1) failures.push(\`Missing og:image: \${routeFile}\`)
}`,
      },
      bullets: [
        "Run `npx tsc --noEmit && npm run generate:og && npx next build && npm run verify:seo` before every production deploy.",
        "Keep the verification script fast (< 2 seconds) and zero-network so it runs locally on every major change.",
        "Pair local build assertions with post-deploy `curl -I` edge checks for Cloudflare status codes, HTTPS 301s, and `X-Robots-Tag` headers.",
      ],
    },
  ],
  references: [
    { label: "Next.js Documentation — Static Exports", url: "https://nextjs.org/docs/app/guides/static-exports" },
    { label: "Next.js Documentation — generateMetadata", url: "https://nextjs.org/docs/app/api-reference/functions/generate-metadata" },
    { label: "Google Search Central — JavaScript SEO Basics", url: "https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics" },
    { label: "Google Search Central — Spam Policies", url: "https://developers.google.com/search/docs/essentials/spam-policies" },
    { label: "Schema.org — ProfilePage Type", url: "https://schema.org/ProfilePage" },
    { label: "web.dev — Core Web Vitals (LCP & INP)", url: "https://web.dev/articles/vitals" },
  ],
}
