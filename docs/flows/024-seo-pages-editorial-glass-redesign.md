# 024 — Standalone SEO Pages: FX-01 Editorial Glass Redesign

## Entry Points
- Global styles & dark theme tokens: `app/globals.css`
- Shared SEO layout shell: `components/seo/page-shell.tsx` (`PageShell`, `Breadcrumbs`)
- Reusable server-only editorial UI primitives: `components/seo/seo-ui.tsx` (`PageHero`, `SectionHeading`, `OsPromoBanner`)
- Project visual presentation helpers: `lib/portfolio/projects.ts` (`getProjectPresentation`, `getFeaturedProjectsWithPresentation`, `getProjectCategoriesWithProjects`)
- Standalone static SEO routes:
  - `app/portfolio/page.tsx` (`/portfolio`)
  - `app/about/page.tsx` (`/about`)
  - `app/projects/page.tsx` (`/projects`)
  - `app/projects/[slug]/page.tsx` (`/projects/<slug>` — 13 SSG pages)
  - `app/skills/page.tsx` (`/skills`)
  - `app/experience/page.tsx` (`/experience`)
  - `app/education/page.tsx` (`/education`)
  - `app/achievements/page.tsx` (`/achievements`)
  - `app/contact/page.tsx` (`/contact`)
  - `components/seo/legal-document.tsx` (`/privacy`, `/tos`)

## Execution Flow (Build-Time Static Export → HTML Output)

1. **Global Theme & Glass Utilities (`app/globals.css`)**
   - `app/layout.tsx` imports `app/globals.css`, exposing midnight-obsidian + violet (`#a78bfa`) + emerald (`#3cf28a`) CSS custom properties on `:root` and scoped SEO utility classes (`.seo-shell`, `.seo-aura`, `.seo-grid-backdrop`, `.seo-glass`, `.seo-glass-hover`, `.seo-title-gradient`, `.seo-strong`, `.seo-timeline-line`, `.seo-fade-up`).
   - Removed broken `img[loading] { opacity: 0; }` rule so lazy-loaded screenshots render visibly.

2. **Shared Layout & Primitives (`components/seo/page-shell.tsx`, `components/seo/seo-ui.tsx`)**
   - Each static page invokes `<PageShell activePath="/..." accentColor? accentSecondary?>`.
   - `PageShell` sets optional `--page-accent` / `--page-accent-2` inline CSS variables on `.seo-shell`, renders ambient `.seo-aura` + `.seo-grid-backdrop`, renders `SiteHeader` (with server-computed `aria-current="page"` active pill + `"Launch OS"` CTA), wraps page content in `<main id="main-content">`, and finishes with `SiteFooter` (navigation, legal links, machine feeds `/llms.txt`, `/content.json`, `/sitemap.xml`, and `"Boot FX-01 Desktop"` CTA).
   - Pages compose `Breadcrumbs`, `PageHero`, `SectionHeading`, and `OsPromoBanner` as 100% Server Components using inline `lucide-react` SVGs.

3. **Project Presentation Layer (`lib/portfolio/projects.ts`)**
   - `getProjectPresentation(slug)` looks up the project row in `portfolio_data/projectsData.js` via `findProjectBySlug(slug)` and the optional long-form bundle in `LONG_FORM[slug]`.
   - Resolves `category`, `categoryLabel`, `featured`, `liveDemo`, `layout`, `theme`, `showcaseVideo`, and validated `screenshots` (filtering `bundle.screenshots` with `IMAGE_EXT_RE` against `row.screenshotDir` so non-image sentinels like `meta-project` are skipped).
   - `getFeaturedProjectsWithPresentation()` caps featured cards at `MAX_FEATURED_PROJECTS` (`2`).
   - `getProjectCategoriesWithProjects()` groups all 13 projects under `PROJECT_CATEGORIES`.
   - `getAllProjects()` (`ProjectSummary`) remains unchanged so `app/content.json/route.ts` does not leak raw CSS theme tokens.

4. **Route-Specific Rendering**
   - `/portfolio` → `PortfolioHubPage()` calls `getIdentity()`, `getBiography()`, `getSkills()`, `getExperience()`, `getAchievements()`, `getAllProjects()`, `getFeaturedProjectsWithPresentation()`, and `getProjectPresentation()` → renders KPI strip, Featured Projects spotlight cards with cover `<Image>`, additional projects grid, 2-col Bio + Awards bento, Skills pill cloud, Experience cards, and Education + Contact glass cards.
   - `/about` → `AboutPage()` calls `splitMarkdown(biography)` → `BioSectionView()` maps leading paragraphs to an Editorial Story Card, `What I Do` to a 2-col Bento Grid, `Core Values` to numbered `01..04` Pillars, `My Journey` to a glowing vertical Timeline, and `GitHub Activity` to a 3-col Metric Strip, using `renderInlineReact()` + `parseInlineTokens()` with `.seo-strong` highlights.
   - `/projects` → `ProjectsIndexPage()` renders Featured Projects (`#featured`) + zero-JS anchor jump pills (`#cat-*`) + categorized equal-height glass card grids (`auto-rows-fr`) with per-project accent indicators and `Case study` / `Live` / `Source` links.
   - `/projects/[slug]` → `ProjectPage()` passes `presentation.theme.accent` & `presentation.theme.accentSecondary` to `PageShell`, renders a per-project themed hero + action bar, responsive `<figure>` Screenshot Gallery, Overview, Tech Stack, Problem/Solution Bento cards, Features, Architecture + Services (`normalize` handling `technologies`/`tech` & `purpose`/`description`), Main Flow stepper, Setup Steps (`number`/`step`, `code`/`commands`), Target Audience & Requirements, `normalizeIssues()` + `normalizeRoadmap()` for heterogeneous `*-data.js` objects/strings, and Related Projects internal links.
   - `/skills`, `/experience`, `/education`, `/achievements`, `/contact`, and `/privacy` + `/tos` (`LegalDocument`) all render through the upgraded `PageShell` + `seo-ui` primitives while keeping all JSON-LD scripts, canonical links, and headings intact.

## Specific Modifications in This Change Cycle
- Modified `app/globals.css` (updated `:root` dark palette, removed `img[loading] { opacity: 0; }`, added `.seo-*` glass/aura/typography utilities).
- Modified `components/seo/page-shell.tsx` (sticky Modern Linux Glass header with `activePath`, tintable ambient aura, terminal breadcrumbs, structured footer).
- Created `components/seo/seo-ui.tsx` (`PageHero`, `SectionHeading`, `OsPromoBanner`).
- Modified `lib/portfolio/projects.ts` (added `getProjectPresentation`, `getFeaturedProjectsWithPresentation`, `getProjectCategoriesWithProjects`).
- Redesigned `app/portfolio/page.tsx`, `app/about/page.tsx`, `app/projects/page.tsx`, `app/projects/[slug]/page.tsx`, `app/skills/page.tsx`, `app/experience/page.tsx`, `app/education/page.tsx`, `app/achievements/page.tsx`, `app/contact/page.tsx`, and `components/seo/legal-document.tsx`.
- Updated `decisions.md` and `EDITING-GUIDE.md`.
