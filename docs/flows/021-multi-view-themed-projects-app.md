# 021 — Multi-View Themed Projects App & Single-File Project Registry

## Entry Points
1. **`portfolio_data/projectsData.js`** — Single-file project registry importing all 9 `*-data.js` bundles and exporting `PROJECT_CATEGORIES`, `MAX_FEATURED_PROJECTS = 2`, `projectsData`, `getSortedProjects()`, `getFeaturedProjects()`, and auto-derived `projectsWithDetails`.
2. **`components/machine/box-computer.tsx`** — Imports `projects-app.css` alongside `box-computer.css`.
3. **`components/machine/box-computer-engine.ts`** — Routes `openApp('projects')` to `buildProjectsApp(body, { openExternal })` with a spacious default window size (`880×580` clamped to viewport).
4. **`components/machine/projects-app.ts`** — Owns the Explorer view, live search + category filtering, 2-card Featured showcase, equal-height card grid, in-app Detail router + history stack, 4 layout heroes, 6 normalized detail tabs, searchable Discord command reference, Related Projects navigation, and in-app Screenshot Lightbox.
5. **`components/machine/projects-app.css`** — Scoped `.rm-machine .proj-app` styles guaranteeing equal-height cards (`grid-auto-rows: 1fr` + 3-line clamped descriptions), per-project CSS custom properties (`--p-accent`, `--p-accent-2`, `--p-bg`, `--p-surface`, `--p-border`), all 4 layout styles, 3 button styles, and mobile responsiveness.

## Call Order
```
Desktop icon / Start menu / About Me CTA -> openApp('projects')
  └─ box-computer-engine.ts
       └─ buildProjectsApp(body, { openExternal })  [components/machine/projects-app.ts]
            ├─ Reads getSortedProjects(), getFeaturedProjects(), PROJECT_CATEGORIES  [portfolio_data/projectsData.js]
            ├─ Explorer View (renderExplorer -> renderExplorerBody)
            │    ├─ Featured Section (max 2: TeachBack + FxDC; hidden while filtering/searching)
            │    ├─ Category Filter Pills (All + 4 categories; featured items also appear in their category)
            │    ├─ Instant Search Input (#projSearch -> updates #projExplorerBody without losing focus)
            │    └─ Equal-height .proj-card Grid -> click [data-open-slug] -> openProject(slug)
            └─ Themed Detail View (renderDetail)
                 ├─ Applies data-layout (showcase|dashboard|terminal|discord) & theme CSS vars
                 ├─ renderLayoutHero() + renderActionButtons() -> [data-ext-url] -> openExternal()
                 ├─ getDetailTabs() -> dynamic tabs hiding empty sections:
                 │    ├─ overview (Awards, Overview, mainFlow, Tech Stack, or clean fallback)
                 │    ├─ features (whyItMatters, howItWorks, collapsible codeSnippets)
                 │    ├─ gallery (verified /screenshots/<dir>/<file> -> click -> renderLightbox)
                 │    ├─ architecture (layers, services, normalized setupSteps/setupGuide, requirements)
                 │    ├─ reference (searchable Discord commands[] or HTTP apiEndpoints[])
                 │    └─ roadmap (all 4 performance sub-schemas, knownIssues, futureEnhancements)
                 ├─ renderRelatedFooter() -> click [data-open-slug] -> pushes history -> openProject()
                 └─ #pdBack -> goBack() pops history stack back to previous project or Explorer
```

## What Changed in This Cycle

### `portfolio_data/projectsData.js`
- Added single-file registration guide header, `MAX_FEATURED_PROJECTS = 2`, `PROJECT_CATEGORIES` (4 categories), `getFeaturedProjects()`, direct imports for all 9 `*-data.js` modules, and uniform metadata fields (`slug`, `category`, `featured`, `badge`, `liveDemo`, `screenshotDir`, `layout`, `theme`, `detailData`) across all 13 projects.
- Auto-derived `projectsWithDetails` from entries with non-null `detailData`.

### `components/machine/projects-app.ts` [NEW]
- Implemented the full typed multi-view Projects application, schema normalizers, 4 hero layouts (`showcase`, `dashboard`, `terminal`, `discord`), dynamic section tabs, live Discord command search, Related Projects cross-navigation, and keyboard-accessible Screenshot Lightbox.

### `components/machine/projects-app.css` [NEW]
- Implemented equal-height grid cards, CSS-variable per-project theming, all 4 detail layouts, 3 button styles (`pill`, `rounded`, `sharp`), code blocks, command/API reference styling, screenshot gallery + lightbox, and mobile `< 700px` breakpoints.

### `components/machine/box-computer.tsx` & `components/machine/box-computer-engine.ts`
- Imported `projects-app.css` in `box-computer.tsx`.
- Removed legacy static `PAGES.projects` / `projectCardHtml` in `box-computer-engine.ts` and wired `id === 'projects'` to `buildProjectsApp()` with automatic cleanup on window close/unmount.

## Verification
- Registry + screenshot integrity script: `13` projects, `2` featured (`TeachBack`, `FedxD Data Container (FxDC)`), `4` categories, `56/56` screenshots verified on disk (`0` missing).
- `npx tsc --noEmit` → 0 errors.
- `npx eslint components/machine/projects-app.ts components/machine/box-computer-engine.ts components/machine/box-computer.tsx portfolio_data/projectsData.js` → 0 errors.
- `npx next build` → 40/40 static pages generated cleanly (including `/projects` and all 13 `/projects/[slug]` SSG routes).
