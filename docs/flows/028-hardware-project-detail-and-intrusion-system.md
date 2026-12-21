# 028 — Hardware Project Detail Layout & AI-Verified Smart Intrusion Detection System

## Entry Points
1. **`portfolio_data/smart-intrusion-detection-data.js`** — Full hardware case-study bundle exporting `smartIntrusionDetectionData` with standard SEO/telemetry fields plus the reusable `hardwareDetail` schema (`tagline`, `telemetry`, `overview`, `systemArchitecture`, `hardwareEngineering` [BOM + voltage divider spotlight], `softwareFirmware`, `engineeringChallenges`, `roadmap`).
2. **`portfolio_data/projectsData.js`** — Replaces `anti-theft-ai-system` with `ai-verified-smart-intrusion-detection-system` (`projectType: 'hardware'`, `layout: 'hardware'`, `detailData: smartIntrusionDetectionData`).
3. **`lib/portfolio/types.ts`, `projects.ts`, `dates.ts`, `metadata.ts`** — Adds `HardwareDetailData` types, registers the bundle in `LONG_FORM` and `PROJECT_BUNDLE_FILES`, adds hardware-aware runtime/OS/category inference, and adds curated 58-char title + 150-char description SEO metadata.
4. **`components/projects/hardware-project-detail.tsx`** — Dedicated Server Component rendering the 6-section hardware engineering layout on `/projects/[slug]` (with fallback to `SoftwareProjectDetail` when `hardwareDetail` is absent).
5. **`components/machine/projects-app.ts` & `projects-app.css`** — Dedicated `renderHardwareProjectDetail()` + `renderHardwareHero()` + 5 hardware tabs (`Overview`, `Architecture`, `Hardware & Circuit`, `Firmware & Edge AI`, `Challenges & Roadmap`) and scoped `.pd-hw-*` CSS.
6. **`scripts/generate-og-images.mjs`** — Uses `PROJECT_TYPES` eyebrow label for non-software OG cards.

## Call Order
```
portfolio_data/smart-intrusion-detection-data.js
  ├─ Imported by portfolio_data/projectsData.js (attached as detailData on ai-verified-smart-intrusion-detection-system)
  └─ Imported by lib/portfolio/projects.ts (LONG_FORM["ai-verified-smart-intrusion-detection-system"])

Surface 1 — Standalone Static Route (/projects/ai-verified-smart-intrusion-detection-system):
  app/projects/[slug]/page.tsx -> getProject(slug) -> normaliseToProjectDetail() [attaches project.hardwareDetail]
    └─ switch (project.projectType) -> case "hardware":
         └─ <HardwareProjectDetail /> [components/projects/hardware-project-detail.tsx]
              ├─ Hero (Hardware badge, title, tagline, blurb, 13 tech badges, CTAs)
              ├─ Measured Hardware & Edge Telemetry (6 KPI cards)
              ├─ 01 Overview & The Problem (problem + 3 architectural pillars)
              ├─ 02 End-to-End System Architecture (2 nodes + 5-step timeline + nested 3-stage AI gatekeeper)
              ├─ 03 Hardware Engineering & Circuit Design (6-row BOM/Pinout table + Voltage Divider formula & ASCII schematic)
              ├─ 04 Embedded Firmware & Edge-AI Software Architecture (arduino_hub.ino vs. laptop_ai/main.py)
              ├─ 05 Key Engineering Challenges & Design Decisions (5 challenges + nested Signal Integrity sub-points)
              ├─ 06 Future Roadmap & Scalability (3 extension cards)
              └─ Hardware Q&A + Related Projects + Hire CTA + OsPromoBanner

Surface 2 — Interactive FX-01 OS Projects App:
  Projects App -> Hardware Projects tab -> click card [data-open-slug="ai-verified-smart-intrusion-detection-system"]
    └─ renderDetail() -> case 'hardware' -> renderHardwareProjectDetail()
         ├─ .pd-nav (Projects / Hardware / Title)
         ├─ renderHardwareHero() (tagline, blurb, 6 telemetry KPIs, GitHub CTA)
         └─ 5 Hardware Tabs ([data-pd-tab] -> renderHardwareTabContent()):
              ├─ overview     -> Problem, 3 Pillars, 13 Tech Stack pills
              ├─ architecture -> 2 Nodes + 5-Step Flow + 3-Stage AI Gatekeeper
              ├─ circuit      -> BOM & Pinout table + Voltage Divider schematic & equation
              ├─ firmware     -> arduino_hub.ino + laptop_ai/main.py dual module cards
              └─ challenges   -> 5 Engineering Challenges + Future Roadmap
```

## What Changed in This Cycle
- **`portfolio_data/smart-intrusion-detection-data.js` [NEW]**: Authored complete hardware engineering case study for AI-Verified Smart Intrusion Detection System.
- **`portfolio_data/projectsData.js`**: Replaced `anti-theft-ai-system` with `ai-verified-smart-intrusion-detection-system`.
- **`lib/portfolio/{types,projects,dates,metadata}.ts`**: Added `HardwareDetailData` types, `LONG_FORM` mapping, hardware runtime inference, bundle date mapping, and curated SEO copy.
- **`components/projects/hardware-project-detail.tsx`**: Replaced temporary delegation with the dedicated 6-section hardware case-study Server Component.
- **`components/machine/projects-app.ts` & `projects-app.css`**: Replaced temporary delegation with `renderHardwareHero()`, `renderHardwareTabContent()` (5 tabs), `HARDWARE` card type chip, and `.pd-hw-*` styles.
- **`scripts/generate-og-images.mjs`**: Updated OG card eyebrow for non-software project types and regenerated `public/og/projects/ai-verified-smart-intrusion-detection-system.png`.
- **`decisions.md`**: Recorded the reusable `hardwareDetail` schema and dual-surface hardware detail renderer architecture.
