# 027 — Project-Type Tabs (`Software` / `Hardware` / `Automations`) & Per-Type Detail Dispatchers

## Entry Points
1. **`portfolio_data/projectsData.js`** — Defines `PROJECT_TYPES` (`software`, `hardware`, `automation`), assigns `projectType` on all 20 project rows (`anti-theft-ai-system` → `'hardware'`, all other 19 → `'software'`), and exports `getProjectsByType(typeId)`.
2. **`lib/portfolio/types.ts` & `lib/portfolio/projects.ts`** — Adds `ProjectType`, propagates `projectType` onto `ProjectSummary`, `ProjectDetail`, and `ProjectPresentation`, adds `getProjectTypesWithProjects()` (always emitting all 3 types including empty `automation`), and extends `getProjectCategoriesWithProjects(typeFilter?)`.
3. **`components/machine/projects-app.ts` & `components/machine/projects-app.css`** — Renders Featured Projects → 3-tab switcher (`Software Projects`, `Hardware Projects`, `Automations`) → single visible tabpanel (with Software-scoped sub-category pills and Automations empty state) and dispatches `renderDetail()` by `projectType`.
4. **`app/projects/page.tsx` & `components/seo/projects-explorer-tabs.tsx`** — Renders Featured Projects → client-side 3-tab switcher with URL hash sync (`#software`, `#hardware`, `#automations`) and SSR-rendered `hidden`-toggled tabpanels for crawler discoverability.
5. **`app/projects/[slug]/page.tsx` & `components/projects/{software,hardware,automation}-project-detail.tsx`** — Dispatches static `/projects/[slug]` pages to dedicated per-type detail components (with Hardware and Automation currently delegating to `SoftwareProjectDetail`).

## Call Order
```
Single Source of Truth: portfolio_data/projectsData.js
  ├─ PROJECT_TYPES (software, hardware, automation)
  ├─ PROJECT_CATEGORIES (ai-voice, fullstack-web, languages-libs, discord-bots)
  └─ projectsData[] (each entry carries projectType)

Surface 1 — Interactive FX-01 OS App:
  openApp('projects') -> buildProjectsApp() [components/machine/projects-app.ts]
    ├─ renderExplorer() -> topbar (brand + #projSearch) + #projExplorerBody
    └─ renderExplorerBody()
         ├─ Featured Projects section (when search is empty)
         ├─ .proj-type-tabs [role="tablist"] (Software Projects / Hardware Projects / Automations)
         │    └─ click [data-proj-type] -> updates activeType -> re-renders #projExplorerBody
         └─ Active tabpanel [role="tabpanel"] (only 1 visible)
              ├─ activeType === 'software'   -> .proj-subcats (4 software categories) + .proj-grid
              ├─ activeType === 'hardware'   -> .proj-grid (Anti-Theft AI System)
              └─ activeType === 'automation' -> .proj-empty-type (empty state)
    └─ click [data-open-slug] -> openProject(slug) -> renderDetail(slug, tab)
         ├─ projectType === 'software'   -> renderSoftwareProjectDetail()
         ├─ projectType === 'hardware'   -> renderHardwareProjectDetail()   [delegates for now]
         └─ projectType === 'automation' -> renderAutomationProjectDetail() [delegates for now]

Surface 2 — Standalone Next.js Static Pages:
  /projects -> ProjectsIndexPage() [app/projects/page.tsx]
    ├─ getFeaturedProjectsWithPresentation() -> Featured Projects section
    ├─ getProjectTypesWithProjects() + getProjectCategoriesWithProjects('software')
    └─ <ProjectsExplorerTabs /> [components/seo/projects-explorer-tabs.tsx]
         ├─ 3-tab role="tablist" with keyboard arrows + URL hash sync (#software/#hardware/#automations)
         └─ 3 SSR-rendered role="tabpanel" sections (inactive panels marked hidden)
              ├─ #software   -> scoped category filter pills + categorized grids
              ├─ #hardware   -> equal-height grid (Anti-Theft AI System)
              └─ #automation -> Editorial Glass empty-state card

  /projects/[slug] -> ProjectPage() [app/projects/[slug]/page.tsx]
    ├─ getProject(slug) + getProjectPresentation(slug) + type-prioritized siblingPool
    └─ switch (project.projectType)
         ├─ 'software'   -> <SoftwareProjectDetail />   [components/projects/software-project-detail.tsx]
         ├─ 'hardware'   -> <HardwareProjectDetail />   [components/projects/hardware-project-detail.tsx]
         └─ 'automation' -> <AutomationProjectDetail /> [components/projects/automation-project-detail.tsx]
```

## What Changed in This Cycle
- **`portfolio_data/projectsData.js`**: Added `PROJECT_TYPES`, `getProjectsByType()`, and `projectType` on all 20 entries (`anti-theft-ai-system` → `'hardware'`; remaining 19 → `'software'`).
- **`lib/portfolio/types.ts`**: Added `ProjectType` and `projectType` field on `ProjectSummary` and `ProjectDetail`.
- **`lib/portfolio/projects.ts`**: Added `ProjectTypeGroup`, `getProjectTypesWithProjects()`, `typeFilter` parameter on `getProjectCategoriesWithProjects()`, and `projectType` / `projectTypeLabel` on `ProjectPresentation`.
- **`components/machine/projects-app.ts` & `projects-app.css`**: Replaced topbar category bar with below-Featured 3-tab switcher, scoped Software sub-category pills, Automations empty state, cross-tab search counts/hints, and `renderDetail()` dispatcher (`renderSoftwareProjectDetail`, `renderHardwareProjectDetail`, `renderAutomationProjectDetail`).
- **`components/seo/projects-explorer-tabs.tsx` [NEW] & `app/projects/page.tsx`**: Added accessible 3-tab switcher below Featured Projects with URL hash sync, SSR-preserved panels, scoped Software sub-category filters, and Automations empty state.
- **`components/projects/{software,hardware,automation}-project-detail.tsx` [NEW] & `app/projects/[slug]/page.tsx`**: Extracted detail view into dedicated per-type Server Components and switched `/projects/[slug]` to dispatch by `project.projectType`.
- **`EDITING-GUIDE.md` & `decisions.md`**: Documented `projectType` registration and architectural rationale.
