# Flow 030 — FX-01 OS Blog App & Editing Guide

## Entry Points
1. **Desktop Tile / Start Menu**: `<a class="dicon" href="/blog" data-app="blog">` and `<button data-app="blog">Blog</button>` in [box-computer-markup.ts](file:///mnt/Win/Projects/JavaScript/KazimFedxD.github.io/components/machine/box-computer-markup.ts)
2. **URL Deep-Link**: `/?app=blog` or `/?app=blog&post=<slug>` parsed in [box-computer.tsx](file:///mnt/Win/Projects/JavaScript/KazimFedxD.github.io/components/machine/box-computer.tsx)
3. **Terminal Command**: `blog` or `blog <slug>` inside `runShellCommand()` in [box-computer-engine.ts](file:///mnt/Win/Projects/JavaScript/KazimFedxD.github.io/components/machine/box-computer-engine.ts)
4. **My Files Virtual FS**: `/home/kazim/blog/<slug>.md` inside `FS_TREE` / `buildFileManager()` in [box-computer-engine.ts](file:///mnt/Win/Projects/JavaScript/KazimFedxD.github.io/components/machine/box-computer-engine.ts)

---

## Execution Flow (Entry → Outcome)

### 1. Launching the Blog OS App
1. **Trigger**:
   - Plain left-click on `.dicon[data-app="blog"]` (`e.preventDefault()`, Cmd/Ctrl/middle-click falls through to `/blog`), or click `#rootmenu button[data-app="blog"]` → calls `openApp('blog')`.
   - Deep-link `/?app=blog&post=<slug>` → `BoxComputer` (`box-computer.tsx`) reads `app` and `post` query params → `bootEngine('blog', null, postParam)` dynamically imports `box-computer-engine.ts` → `initBoxComputer(root, { autoPowerOn: true, initialApp: 'blog', initialPost })` → after boot finishes, `enterDesktop()` calls `openApp('blog', { post: postToOpen })`.
   - Terminal `blog [slug]` → `runShellCommand()` resolves matching post from `getAllBlogPosts()`, prints summary lines, and (in windowed desktop Terminal) calls `openApp('blog', { post: match.slug })`.
   - `My Files` → `blog/` folder (dynamically populated from `getAllBlogPosts()`) → clicking `<slug>.md` calls `openApp('blog', { post: child.post })`.
2. **Window Allocation (`openApp('blog', opts)` in `box-computer-engine.ts`)**:
   - If `openApps['blog']` already exists: `focusApp('blog')` brings it to front (restoring with convergence animation if minimized) and, if `opts.post` was supplied, invokes `openApps['blog'].openBlogPost(opts.post)`.
   - Otherwise: creates window chrome via `makeWinChrome(appTitle('blog'))`, sizes as a wide app (`880×580` clamped to workspace), mounts `buildBlogApp(body, hooks)`, registers `cleanup` and `openBlogPost` on `openApps['blog']`, and calls `focusApp('blog')` → `syncTaskbar()` (showing `icon-blog` from `public/machine/icons/blog.svg`).

### 2. Inside the Blog App (`components/machine/blog-app.ts`)
1. `buildBlogApp(container, hooks)` loads all posts via `getAllBlogPosts()` from [lib/portfolio/blog.ts](file:///mnt/Win/Projects/JavaScript/KazimFedxD.github.io/lib/portfolio/blog.ts) (which reads [portfolio_data/blog/index.ts](file:///mnt/Win/Projects/JavaScript/KazimFedxD.github.io/portfolio_data/blog/index.ts)).
2. If `hooks.initialPost` matches a post slug/title via `resolvePost()`, sets initial view to `{ type: 'article', slug }` with `{ type: 'index' }` pushed onto `history`; otherwise renders `{ type: 'index' }`.
3. **Library View (`renderIndex()` → `renderIndexBody()`)**:
   - Renders sticky topbar with search input (`#blogSearch`) and dynamic category filter pills (`[data-blog-cat]`).
   - When unfiltered, renders the newest article via `renderFeaturedCard()` (`LATEST ISSUE` spotlight) and remaining articles via `renderArticleCard()` in a responsive grid.
   - Typing in `#blogSearch` or clicking a category pill re-renders `#blogIndexBody` via `matchesSearch()`.
4. **Article Reader View (`renderArticle(slug)`)**:
   - Renders sticky reader bar (`#blogBack`, short title crumb, `Copy Link`, `Web ↗`, and `#blogProgress` bar).
   - Formats all prose (`leadAnswer`, `directAnswer`, `paragraphs`, `numberedSteps`, `bullets`, table cells, subsections) using `formatProse()` → `renderInlineHtml()` (`lib/portfolio/legal-inline.ts`).
   - Registers each `BlogCodeBlock` in `activeCodeBlocks` via `renderCodeBlock()` so clicking `[data-copy-code]` copies raw code via `copyText()`.
   - Attaches a passive scroll listener on `#blogReaderScroll` updating `#blogProgress` width (`0%–100%`) and scroll-spy `.active` state on `#blogRailToc` links.
   - CSS container query (`@container blog-reader (min-width: 760px)`) switches between the sticky right TOC rail (`.blog-toc-rail`) and compact collapsible inline `<details class="blog-toc-inline">`.
5. **Cross-App Interactions (Delegated Click Handler)**:
   - `[data-open-post]` → `openPost(slug)` pushes current view to `history` and transitions to the target article.
   - `#blogBack` → `goBack()` pops `history` back to the previous article or Library index.
   - `[data-open-project]` → `hooks.openProject(slug)` → `openApp('projects', { project: slug })` → either launches `Projects` directly onto that case study or invokes `openApps['projects'].openProjectSlug(slug)` (wired via `onApiReady` in [projects-app.ts](file:///mnt/Win/Projects/JavaScript/KazimFedxD.github.io/components/machine/projects-app.ts)) when `Projects` is already open.
   - `[data-open-app]` → `hooks.openApp('about' | 'hire' | 'contact')` opens the native OS window.
   - `[data-ext-url]` → `hooks.openExternal(url)` opens primary sources, `/blog`, or `/rss.xml` safely with `noopener,noreferrer`.
6. **Teardown**: Closing the Blog window or powering off calls `blogHandle.cleanup()`, which removes the scroll listener and aborts the `AbortController` signal.

---

## Modified & Created Files
- **[NEW]** [public/machine/icons/blog.svg](file:///mnt/Win/Projects/JavaScript/KazimFedxD.github.io/public/machine/icons/blog.svg) — 24×24 pixel-art open-book icon for CSS masking.
- **[NEW]** [components/machine/blog-app.ts](file:///mnt/Win/Projects/JavaScript/KazimFedxD.github.io/components/machine/blog-app.ts) — FX-01 OS Blog app (Library view, search/category filters, Article Reader, scroll progress, TOC scroll-spy, copyable code blocks, cross-app links).
- **[NEW]** [components/machine/blog-app.css](file:///mnt/Win/Projects/JavaScript/KazimFedxD.github.io/components/machine/blog-app.css) — Scoped `.rm-machine .blog-app` glass editorial styles and container-query TOC layout.
- **[MODIFY]** [components/machine/box-computer-markup.ts](file:///mnt/Win/Projects/JavaScript/KazimFedxD.github.io/components/machine/box-computer-markup.ts) — Added `<a class="dicon" href="/blog" data-app="blog">` tile and Start menu button.
- **[MODIFY]** [components/machine/box-computer.css](file:///mnt/Win/Projects/JavaScript/KazimFedxD.github.io/components/machine/box-computer.css) — Added `.rm-machine .icon-blog` CSS mask registration.
- **[MODIFY]** [components/machine/box-computer.tsx](file:///mnt/Win/Projects/JavaScript/KazimFedxD.github.io/components/machine/box-computer.tsx) — Added `?post=<slug>` deep-link parameter parsing and forwarding.
- **[MODIFY]** [components/machine/projects-app.ts](file:///mnt/Win/Projects/JavaScript/KazimFedxD.github.io/components/machine/projects-app.ts) — Added optional `onApiReady({ openProject })` hook so already-open `Projects` windows navigate cleanly to projects linked from `Blog`.
- **[MODIFY]** [components/machine/box-computer-engine.ts](file:///mnt/Win/Projects/JavaScript/KazimFedxD.github.io/components/machine/box-computer-engine.ts) — Registered `blog` app window, taskbar icon, `initialPost` boot option, `blog` Terminal command, and dynamic `My Files` `blog/` directory.
- **[NEW]** [portfolio_data/blog/post-intrusion-detection-hardware.ts](file:///mnt/Win/Projects/JavaScript/KazimFedxD.github.io/portfolio_data/blog/post-intrusion-detection-hardware.ts) — New hardware + edge-AI article (`offline-ai-intrusion-detection-arduino-esp8266`) linked to `ai-verified-smart-intrusion-detection-system`.
- **[MODIFY]** [portfolio_data/blog/index.ts](file:///mnt/Win/Projects/JavaScript/KazimFedxD.github.io/portfolio_data/blog/index.ts) — Registered `intrusionDetectionHardwarePost` in `BLOG_POSTS`.
- **[MODIFY]** [scripts/generate-og-images.mjs](file:///mnt/Win/Projects/JavaScript/KazimFedxD.github.io/scripts/generate-og-images.mjs) & **[NEW]** [public/og/blog/offline-ai-intrusion-detection-arduino-esp8266.png](file:///mnt/Win/Projects/JavaScript/KazimFedxD.github.io/public/og/blog/offline-ai-intrusion-detection-arduino-esp8266.png) — Added and generated 1200×630 OG card for the new blog post.
- **[MODIFY]** [app/blog/page.tsx](file:///mnt/Win/Projects/JavaScript/KazimFedxD.github.io/app/blog/page.tsx) & [app/blog/[slug]/page.tsx](file:///mnt/Win/Projects/JavaScript/KazimFedxD.github.io/app/blog/%5Bslug%5D/page.tsx) — Updated `OsPromoBanner` hint command/copy and added `InlineBlogText` + `sub.bullets` rendering on static blog posts.
- **[MODIFY]** [EDITING-GUIDE.md](file:///mnt/Win/Projects/JavaScript/KazimFedxD.github.io/EDITING-GUIDE.md) — Added Blog to Quick Master Map, Content Flow diagram, and full §8b Blog authoring/editing runbook.
- **[MODIFY]** [decisions.md](file:///mnt/Win/Projects/JavaScript/KazimFedxD.github.io/decisions.md) — Logged architectural decision entry.
