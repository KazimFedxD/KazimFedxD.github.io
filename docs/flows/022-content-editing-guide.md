# 022 — Repository Content Editing Guide (`EDITING-GUIDE.md`)

## Entry Points
- **`EDITING-GUIDE.md`** (project root) — Standalone human-facing reference guide mapping every content source across the repository to the runtime surfaces that render it.

## Content Data Flow Documented
```
portfolio_data/content/* + portfolio_data/projectsData.js + config/constants.ts + public/*
  ├─> components/machine/box-computer-engine.ts & projects-app.ts (FX-01 Desktop OS on /)
  ├─> lib/portfolio/* -> app/{portfolio,about,projects,skills,experience,education,achievements,contact,privacy,tos}
  └─> lib/portfolio/* -> app/{llms.txt,llms-full.txt,content.json,content.txt,sitemap.ts,robots.ts}
```

## What Changed in This Cycle
- **`EDITING-GUIDE.md`** [NEW]:
  - Added Quick Master Map table linking every content section to primary data files, hardcoded code locations, and downstream surfaces.
  - Added Mermaid content-flow diagram and 11 section-by-section editing guides covering Global Identity, About Me, Projects (single-file registry + static `/projects/[slug]` wiring + screenshots), Skills & Hire Me, Experience/Education/Achievements, Contact & EmailJS, Resume & Static Assets, Legal (Privacy & ToS), FX-01 Workstation Shell/Boot/Splash/Terminal/My Files/Games, Colors/Fonts/Themes, and SEO Feeds/Error Pages.
  - Added explicit **Files NOT to Edit (Unused / Legacy)** and **Known Drift Spots** sections plus a post-edit verification checklist.

## Verification
- Verified all 66 file paths referenced in `EDITING-GUIDE.md` exist on disk (`Checked paths: 66 | Missing: 0`).
