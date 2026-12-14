# 019 — Modern Linux Glass Desktop Apps & Content Formatting Overhaul

## Entry Points
1. **`components/machine/box-computer.tsx`** — Mounts `box-computer.css`, injects static `BOX_COMPUTER_MARKUP`, and initializes `initBoxComputer(root)`.
2. **`components/machine/box-computer.css`** — Defines the `.rm-machine` Modern Linux Glass design tokens (`--glass-*`, `--accent-purple`, `--accent-green`, `--sans`, `--mono`), window chrome, taskbar/rootmenu, native `.app-view` layouts, `.filemgr`, and all 7 game themes.
3. **`components/machine/box-computer-engine.ts`** — Composes `PAGES` from `portfolio_data/content/*`, parses `about.ts` via `renderMarkdown()`, builds `My Files` with SVG icon masks, and opens native `.app-view` windows in `openApp()`.
4. **`portfolio_data/content/about.md` & `portfolio_data/content/about.ts`** — 1:1 synced source copy for both the `About Me` OS app and `/about` + `/portfolio` routes.
5. **`app/about/page.tsx`** — Standalone SEO `/about` route; renders inline markdown tokens via `parseInlineTokens()`.

## Call Order
```
app/layout.tsx (--font-inter, --font-jetbrains-mono)
  └─ app/page.tsx -> BoxComputer (components/machine/box-computer.tsx)
       ├─ box-computer.css (.rm-machine tokens -> .win, .panel, .rootmenu, .app-view, .filemgr, games)
       └─ initBoxComputer(root) (components/machine/box-computer-engine.ts)
            ├─ renderMarkdown(aboutRaw) -> renderInlineHtml() (lib/portfolio/legal-inline.ts)
            ├─ PAGES.{about, projects, contact, hire, legal} (structured native app HTML)
            └─ openApp(id, opts)
                 ├─ makeWinChrome(appTitle(id)) -> rounded translucent glass .win
                 ├─ id === 'files' -> buildFileManager(body) (SVG icon-mask grid)
                 ├─ id in games -> buildMinesweeper / Snake / TTT / 2048 / Pong / Memory / Simon
                 └─ content apps -> .app-view > .app-scroll
                      ├─ click delegation: [data-legal-tab], [download], #anchor, [data-app], [data-link]
                      └─ id === 'contact' -> wireContactForm(body, null)

app/about/page.tsx
  └─ getBiography() (portfolio_data/content/about.ts)
       └─ splitMarkdown() -> renderInlineReact() -> parseInlineTokens() (lib/portfolio/legal-inline.ts)
```

## What Changed in This Cycle

### `portfolio_data/content/about.md` & `portfolio_data/content/about.ts`
- Removed raw extraction header (`# About - Content Extract`), `> Source: \`src/pages/About.js\`...`, raw `Status banner:` line, and `## GitHub Stats (component)` dev notes.
- Replaced with clean, reader-facing Bio paragraphs, `## What I Do`, `## Core Values`, `## My Journey`, and `## GitHub Activity` sections kept 1:1 in sync.

### `app/about/page.tsx`
- Added `renderInlineReact()` backed by `parseInlineTokens()` from `lib/portfolio/legal-inline.ts` so `**bold**`, `*italic*`, `` `code` ``, and `[links](url)` render as styled elements instead of raw markdown characters.

### `components/machine/box-computer.css`
- Added Modern Linux Glass design tokens (`--glass-bg`, `--glass-surface`, `--glass-surface-hi`, `--glass-border`, `--glass-border-hi`, `--accent-purple`, `--accent-green`, `--text-*`, `--sans`, `--mono`).
- Redesigned `.win`, `.win-title`, `.win-btn`, `.dicon .glyph`, `.panel`, `.menubtn`, `.taskbtn`, and `.rootmenu` with translucent dark-purple glass, `backdrop-filter: blur()`, rounded corners, and emerald/violet highlights.
- Replaced legacy `.win-browser` / `.browser-*` Netscape beige/maroon styles with native app styles (`.app-view`, `.app-scroll`, `.app-hero`, `.app-status-pill`, `.stat-grid`, `.app-grid`, `.app-card`, `.app-badge`, `.app-btn`, `.skill-grid`, `.skill-bar`, `.contact-grid`, `.legal-tabs`, `.legal-table-wrap`).
- Unified `.filemgr*`, `.msweep*` (replacing Win95 gray), and all 6 other games (`snake`, `ttt`, `2048`, `pong`, `memory`, `simon`) into the midnight-purple + emerald palette, eliminating all leftover warm-brown (`#14100e`, `#241a17`, `#221e1a`, `#1e1a17`) literals.
- Updated `@media (max-width: 700px)` for responsive 1-column grids and clean fullscreen mobile sheets.

### `components/machine/box-computer-engine.ts`
- Replaced `mdInline()` with `renderMarkdown()` supporting `#`–`####`, grouped `<p>` paragraphs, `> blockquotes`, nested `-` / `*` lists, and inline formatting via `renderInlineHtml()`.
- Rebuilt `PAGES` (`about`, `projects`, `contact`, `hire`, `legal`) into structured native desktop app layouts (hero sections, 4-tile stat strip, 2-column project card grid, 2-column skill progress-bar grid, 3-column contact tiles + glass form, segmented Legal tabs).
- Updated `openApp()` to render `.app-view > .app-scroll` without legacy browser chrome, allow `download` links to trigger natively, and size windows comfortably (`760×540` clamped to viewport).
- Updated `buildFileManager()` to use crisp SVG `.icon-mask` glyphs instead of raw Unicode emojis.

## Verification
- `grep -rnE "#d8d4c8|#f2efe4|#7a1210|#14100e|#241a17|#221e1a|#1e1a17|#c3bfb2" components/machine/box-computer.css` → 0 matches.
- `pnpm tsc --noEmit` → 0 errors.
- `npx eslint app/about/page.tsx components/machine/box-computer-engine.ts portfolio_data/content/about.ts` → 0 errors.
- `npx next build` → 40/40 static pages built cleanly.
- `out/about.html` & `out/index.html` grep for raw markdown / migration notes → 0 matches.
