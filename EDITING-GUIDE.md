# Content Editing Guide — `fedxd.net`

This guide maps **every editable piece of content in the repository** — whether it lives in a data file (`portfolio_data/`, `config/`), hardcoded inside code (`components/machine/`, `app/`, `lib/`), or as a static asset (`public/`) — and shows **every place your edit updates** across:

1. **The FX-01 Desktop OS** (`/`) — Boot sequence, `Fx` splash, Terminal, and all 15 desktop apps.
2. **The Static SEO & Portfolio Routes** — `/portfolio`, `/about`, `/projects`, `/projects/[slug]`, `/skills`, `/experience`, `/education`, `/achievements`, `/contact`, `/privacy`, `/tos`.
3. **Machine-Readable & Crawler Feeds** — `/llms.txt`, `/llms-full.txt`, `/content.json`, `/content.txt`, `/sitemap.xml`, `/robots.txt`.

---

## Quick Master Map

| What you want to edit | Primary Data File(s) | Hardcoded Code Locations (also check!) | Surfaces Updated Automatically |
| --- | --- | --- | --- |
| **Name, Bio Summary, Taglines, Stats** | `portfolio_data/content/home.json`, `config/constants.ts` | `lib/portfolio/identity.ts`, `components/seo/semantic-fallback.tsx`, `components/seo/page-shell.tsx` | Desktop Terminal, About Me hero, `/`, `/portfolio`, `/about`, JSON-LD, all feeds |
| **About Me / Long Bio** | `portfolio_data/content/about.ts` *(keep `about.md` in sync)* | `components/machine/box-computer-engine.ts` (`PAGES.about` status pill/headings), `app/about/page.tsx` (`metadata` + headings), `app/portfolio/page.tsx` (`Who I am` summary) | Desktop `About Me` app, `/about`, `/portfolio`, `/llms-full.txt`, `/content.json`, `/content.txt` |
| **Projects (Cards, Categories, Featured, Themes, Detail Pages, Screenshots)** | `portfolio_data/projectsData.js`, `portfolio_data/*-data.js`, `public/screenshots/<Dir>/` | `lib/portfolio/projects.ts` (`LONG_FORM` map & `inferStatus` for `/projects/[slug]`), `lib/portfolio/slugs.ts` (`MANUAL_SLUG_OVERRIDES`), `portfolio_data/links.json`, `app/projects/page.tsx` (`metadata`) | Desktop `Projects` multi-app, `/projects`, `/projects/[slug]`, `/portfolio`, `/sitemap.xml`, all feeds |
| **Skills & Hire Me** | `portfolio_data/content/skills.json`, `portfolio_data/content/contact.json` (`tags`) | `components/machine/box-computer-engine.ts` (`PAGES.hire` status pill/buttons), `app/skills/page.tsx` (`metadata` + H1), `lib/portfolio/identity.ts` (`knowsAbout`) | Desktop `Hire Me` app, Terminal `hire`, `/skills`, `/about`, `/portfolio`, all feeds |
| **Experience** | `portfolio_data/content/experience.json` | `app/experience/page.tsx` (`metadata` + headings) | Desktop `About Me` app, `/experience`, `/about`, `/portfolio`, all feeds |
| **Education** | `portfolio_data/content/education.json` | **`app/portfolio/page.tsx`** (Education section is hardcoded!), `app/education/page.tsx` (`metadata`) | Desktop `Contact` footer location, `/education`, `/llms-full.txt`, `/content.json`, `/content.txt` |
| **Achievements & Awards** | `portfolio_data/content/achievements.json` | `app/achievements/page.tsx` (`metadata`), `components/seo/semantic-fallback.tsx` | Desktop `About Me` app, Terminal `hire`, `/achievements`, `/about`, `/portfolio`, all feeds |
| **Contact Channels & EmailJS Form** | `portfolio_data/content/contact.json` | **`app/portfolio/page.tsx`** (Contact blurb is hardcoded!), `components/machine/box-computer-engine.ts` (`PAGES.contact`, `wireContactForm`, `ALLOWED_LINKS`), `app/contact/page.tsx` (`metadata`), `config/constants.ts` (`EMAIL_USER`/`EMAIL_DOMAIN`) | Desktop `Contact` app, Terminal `contact`, `/contact`, `/about`, all feeds |
| **Resume PDF** | `public/resume.pdf` | — (linked automatically by `Resume` icon and `Hire Me` button) | Desktop `Resume` tile, Start menu `Resume`, `Hire Me` download button |
| **Privacy Policy & Terms of Service** | `portfolio_data/content/privacy.ts`, `portfolio_data/content/terms.ts` *(optional reference copies: root `PRIVACY.md`, `TERMS.md`)* | `app/privacy/page.tsx` (`metadata`), `app/tos/page.tsx` (`metadata`), `components/seo/legal-document.tsx`, `components/machine/box-computer-engine.ts` (`Legal` app tabs/labels) | Desktop `Legal` app, Terminal `privacy`/`tos`/`legal`, `My Files`, `/privacy`, `/tos` |
| **FX-01 Hardware Shell, Boot, `Fx` Splash & Audio** | — | `components/machine/box-computer-markup.ts`, `components/machine/box-computer-engine.ts`, `components/machine/box-computer.css` | `/` interactive workstation |
| **Terminal Shell Commands & `My Files`** | — | `components/machine/box-computer-engine.ts` (`HELP`, `ALL_CMDS`, `runShellCommand`, `FS_TREE`, `FILE_ICON_MAP`) | Desktop `Terminal` app, `My Files` app |
| **7 Built-In Games** | — | `components/machine/box-computer-engine.ts` (`buildMinesweeper`..`buildSimon`), `components/machine/box-computer.css` | Desktop game apps |
| **Brand Colors, Glass Theme & Fonts** | — | `app/globals.css`, `components/machine/box-computer.css`, `components/machine/projects-app.css`, `app/layout.tsx`, `config/constants.ts` (`THEME_COLOR`) | Entire site + mobile browser chrome |
| **Error / 404 / Admin Easter Egg** | — | `app/not-found.tsx`, `app/error.tsx`, `app/global-error.tsx`, `app/admin/page.tsx` | `/404`, error boundary, `/admin` |

---

## Content Flow Architecture

```mermaid
flowchart TD
    PD["portfolio_data/content/*<br/>(home, about.ts, skills, experience,<br/>education, achievements, contact, privacy, terms)"] --> Lib["lib/portfolio/*<br/>(content.ts, identity.ts, projects.ts, slugs.ts)"]
    PD --> Engine["components/machine/box-computer-engine.ts<br/>(About, Contact, Hire, Legal, Terminal, My Files)"]
    ProjReg["portfolio_data/projectsData.js<br/>(+ 9 *-data.js + public/screenshots/)"] --> ProjApp["components/machine/projects-app.ts<br/>(Multi-View Projects App)"]
    ProjReg --> Lib
    Const["config/constants.ts"] --> Lib
    Const --> Layout["app/layout.tsx"]
    Lib --> Routes["Static Routes<br/>/portfolio, /about, /projects, /projects/[slug],<br/>/skills, /experience, /education, /achievements,<br/>/contact, /privacy, /tos"]
    Lib --> Feeds["Machine Feeds<br/>/llms.txt, /llms-full.txt,<br/>/content.json, /content.txt, /sitemap.xml"]
```

---

## Section-by-Section Editing Instructions

### 1. Global Identity, Domain, Links & Feature Flags

#### Data & Config Files
- **`config/constants.ts`**
  - Domain & URLs: `SITE_URL` (`https://fedxd.net`), `LEGACY_DOMAIN` (`https://kazimfedxd.github.io`), `GITHUB_URL`, `GITHUB_USERNAME`, `GITHUB_REPO_URL`.
  - Global SEO metadata: `SITE_NAME`, `SITE_TITLE`, `SITE_DESCRIPTION`, `SITE_KEYWORDS`, `SITE_AUTHOR`, `SITE_LOCATION`, `THEME_COLOR` (`#7a6aa8`).
  - Default site email: `EMAIL_USER` + `EMAIL_DOMAIN` (`kazim@fedxd.net`, used by `getEmail()` and SEO JSON-LD).
  - Feature flags (`FEATURES`): `enableScrollToTop`, `enableLegacyDomainWarning`.
  - GitHub API caching & `/api/avatar` host allowlist (`AVATAR_ALLOWED_HOSTS`).
- **`portfolio_data/content/home.json`**
  - `header.name` — display name across Desktop `About Me`, Terminal `whoami`/`hire`, and `IDENTITY.handle` (first word lowercased → `kazim`).
  - `summary` — one-paragraph bio used in `About Me` hero, Terminal `whoami`, and `Hire Me` fallback.
  - `typingAnimation.sequences` — lines printed by Terminal `about` command.
  - `stats` — 4 stat tiles rendered in `About Me` hero (`2nd`, `AI`, `12+`, `40K+`).
- **`public/CNAME`** — custom domain for GitHub Pages (`fedxd.net`).
- **`public/manifest.json`** — PWA `name`, `short_name`, icon, and `theme_color` / `background_color`.
- **`public/.well-known/security.txt`** — security contact (`mailto:kazim@fedxd.net`) and expiry date.

#### Hardcoded Code Locations
- **`lib/portfolio/identity.ts`** — Hardcoded SEO identity fields: `alternateName` aliases (`"Kasim Abbas"`, `"FedxD"`, etc.), `givenName`, `familyName`, `jobTitle`, `shortBio`, `knowsAbout` (17 topics), `location.country`, `sameAs` (GitHub + LinkedIn), and `homepageHandle`.
- **`components/seo/page-shell.tsx`** — Top navigation bar (`NAV` array), brand text `~ kazim@fedxd`, footer copyright `~ Kazim Abbas (FedxD)`, legal links (`/privacy`, `/tos`), and `"Open Interactive Portfolio →"` CTA.
- **`components/seo/semantic-fallback.tsx`** — Entirely hardcoded `sr-only` crawler fallback on `/` (H1, bio paragraph, projects list, nav links, and machine-feed links). **Update this whenever your headline, top projects, or routes change.**
- **`lib/portfolio/json-ld.tsx`** — `websiteSchema()` description and `projectSchema()` keywords (`"Kazim Abbas"`, `"FedxD"`).
- **`app/layout.tsx`** — `title.template`, favicon `/favicon.jpg`, OG image path, and `"Skip to main content"` link.

---

### 2. About Me & Bio

#### Primary Data Files
1. **`portfolio_data/content/about.ts`** — The **runtime source** imported by BOTH the FX-01 Desktop `About Me` app (`box-computer-engine.ts`) AND `/about`, `/portfolio`, `/llms-full.txt`, `/content.json`, `/content.txt` (via `lib/portfolio/content.ts`).
   - Supports standard Markdown: `#`/`##`/`###`/`####` headings, paragraphs separated by blank lines, `> blockquotes`, `-` bullet lists (including 2-space nested bullets), `**bold**`, `*italic*`, `` `inline code` ``, and `[links](url)`.
2. **`portfolio_data/content/about.md`** — Human-readable Markdown mirror of `about.ts`. Not imported at runtime, but keep it 1:1 in sync with `about.ts`.
3. **`portfolio_data/content/home.json`** — Feeds the hero name, lead summary, and 4 stat tiles at the top of `About Me`.
4. **`portfolio_data/content/experience.json`** & **`portfolio_data/content/achievements.json`** — Feed the `Experience` and `Highlights & Awards` cards at the bottom of `About Me` and `/about`.

#### Hardcoded Code Locations
- **`components/machine/box-computer-engine.ts`** (`PAGES.about`):
  - Status pill text (`"Open to Remote Backend Roles"`).
  - Section headings (`Experience`, `Highlights & Awards`) and footer CTA buttons (`Explore Projects →`, `Get In Touch`).
- **`app/about/page.tsx`**:
  - `export const metadata` (page title, description, OG, Twitter copy).
  - Section headings, skills subtitle, `"Also indexed as:"` label, and bottom `"Open the interactive portfolio"` CTA banner.
  - Note: hardcodes `", Pakistan"` after `identity.location.city`.
- **`app/portfolio/page.tsx`**:
  - `Who I am` section summary blurb is hardcoded inline (uses `extractLead(about)` for the paragraph underneath).

---

### 3. Projects (Multi-View OS App + `/projects` & `/projects/[slug]`)

#### A. Adding a New Project (Single-File Registration for the OS App)
Open **`portfolio_data/projectsData.js`**:
1. *(Optional)* Create a detailed case-study file at `portfolio_data/<slug>-data.js` and import it at the top of `portfolio_data/projectsData.js`.
2. *(Optional)* Place screenshots in `public/screenshots/<FolderName>/` (PNG, JPG, WebP, GIF, or SVG) and list their filenames in your `<slug>-data.js` `screenshots` array (`{ filename, caption, category, description }`).
3. Add **one entry** to `projectsData` in `portfolio_data/projectsData.js` with all uniform fields:
   ```js
   {
     order: 12,                       // Positive = front (1, 2, ...), negative = end (-1 last)
     slug: 'my-new-project',          // Unique URL-safe ID
     title: 'My New Project',         // Keep stable once published (drives /projects/[slug])
     category: 'fullstack-web',       // 'ai-voice' | 'fullstack-web' | 'languages-libs' | 'discord-bots'
     featured: false,                 // Max 2 projects render in Featured (also shown in category)
     badge: '🚀 New Release',         // String or null
     description: 'One-to-two sentence summary shown on equal-height explorer cards.',
     tech: ['Python', 'Django', 'React'],
     github: 'https://github.com/KazimFedxD/My-New-Project',
     liveDemo: 'https://example.com', // Live URL / PyPI / docs, or null
     screenshotDir: 'My-New-Project', // Folder under public/screenshots/, or null
     layout: 'showcase',              // 'showcase' | 'dashboard' | 'terminal' | 'discord'
     theme: {
       accent: '#38BDF8',             // Primary theme accent (buttons, active tab, card top bar)
       accentSecondary: '#A78BFA',    // Gradient secondary & chips
       bg: '#081222',                 // Deep themed canvas background
       surface: 'rgba(14, 28, 52, 0.76)',
       border: 'rgba(56, 189, 248, 0.28)',
       buttonStyle: 'pill',           // 'pill' | 'rounded' | 'sharp'
     },
     detailData: myNewProjectData,    // Imported *-data.js object, or null
     features: [
       'Key highlight 1',
       'Key highlight 2',
     ],
   }
   ```
- **Featured section cap**: `MAX_FEATURED_PROJECTS = 2` in `portfolio_data/projectsData.js`. Featured projects appear in **both** the top Featured section and their own category filter.
- **Categories**: Edit `PROJECT_CATEGORIES` in `portfolio_data/projectsData.js` to rename or add categories.
- **Detail tabs**: Automatically computed per project in `components/machine/projects-app.ts` (`Overview`, `Features`, `Gallery`, `Architecture & Setup`, `Commands` / `API`, `Perf & Roadmap`). Empty tabs/sections are hidden automatically.

#### B. Making a New Project's Long-Form Data Also Appear on Static `/projects/[slug]`
The desktop OS Projects app automatically reads `detailData` from `projectsData.js`. For the **static Next.js SEO route `/projects/[slug]`**:
1. Add your `<slug>-data.js` import to the `LONG_FORM` map in **`lib/portfolio/projects.ts`**.
2. *(Optional)* If your project is alpha or in-development, add its slug to `inferStatus()` in **`lib/portfolio/projects.ts`**.
3. *(Optional)* If your title has special punctuation/abbreviations, add an override in `MANUAL_SLUG_OVERRIDES` in **`lib/portfolio/slugs.ts`**.
4. *(Optional)* Add the GitHub repo URL to **`portfolio_data/links.json`** as a fallback link lookup for `lib/portfolio/projects.ts`.

#### C. Hardcoded Project Copy Locations
- **`components/machine/projects-app.ts`** — Explorer heading (`Project Explorer`), search placeholder, section headings (`Featured Projects`, `All Projects`), tab labels, hero KPI labels, and the `terminal` layout path prefix (`kazim@fedxd:~/projects/<slug>`).
- **`app/projects/page.tsx`** — `metadata` description/OG copy, `collectionSchema` description, and page intro paragraph.
- **`app/projects/[slug]/page.tsx`** — Section headings (`Overview`, `Technology stack`, `Features`, `Technical architecture`, `Requirements`) and the alpha/partial-data note box.
- **`components/seo/semantic-fallback.tsx`** — Hardcoded summary paragraph listing your flagship projects.

---

### 4. Skills & Hire Me

#### Primary Data Files
- **`portfolio_data/content/skills.json`** — `header.subtitle`, `categories[].title`, `categories[].skills[]` (`name`, `level` 0–100, `icon`), `stats`, `proficiencyLegend`.
  - Feeds: Desktop `Hire Me` skill progress bars, Terminal `hire`, `/skills`, `/about`, `/portfolio`, `/llms-full.txt`, `/content.json`, `/content.txt`.
- **`portfolio_data/content/contact.json`** (`tags`) — Role/availability pills at the bottom of `Hire Me` (`Backend`, `Django`, `Python`, `Remote`, `Full-time`, etc.).

#### Hardcoded Code Locations
- **`components/machine/box-computer-engine.ts`** (`PAGES.hire`) — Kicker `// hire`, status pill `Available for Hire`, heading `Skills & Toolkit`, `Download resume.pdf` button, and `Contact Me →` button.
- **`app/skills/page.tsx`** — `metadata` (hardcodes a tech list), H1 (`"Skills & Expertise"`), and bottom OS CTA banner.
- **`lib/portfolio/identity.ts`** — `knowsAbout` array for Schema.org JSON-LD.

---

### 5. Experience, Education & Achievements

#### Primary Data Files
- **`portfolio_data/content/experience.json`** — `header`, `experiences[]` (`period`, `role`, `company`, `type`, `location`, `description`, `responsibilities`, `achievements`, `tech`, `current`), `skillsGained[]`.
  - Feeds: Desktop `About Me`, `/experience`, `/about`, `/portfolio`, all machine feeds.
- **`portfolio_data/content/education.json`** — `header`, `formalEducation[]` (`period`, `degree`, `institution`, `location`, `description`, `coursework`, `current`), `selfTaught`.
  - Feeds: `/education`, Desktop `Contact` location (`formalEducation[0].location`), `/llms-full.txt`, `/content.json`, `/content.txt`.
- **`portfolio_data/content/achievements.json`** — `header`, `achievements[]` (`year`, `title`, `position`, `badge`, `description`, `highlights`, `tech`, `link`), `certifications[]`, `stats[]`.
  - Feeds: Desktop `About Me`, Terminal `hire`, `/achievements`, `/about`, `/portfolio`, all machine feeds.

#### Hardcoded Code Locations
- **`app/portfolio/page.tsx`** — **Important:** The `Education` summary and paragraph on `/portfolio` are hardcoded directly in `app/portfolio/page.tsx` rather than read from `education.json`. Update it there when your semester/degree info changes!
- **`app/experience/page.tsx`**, **`app/education/page.tsx`**, **`app/achievements/page.tsx`** — Each file has its own hardcoded `export const metadata` (title/description/OG/Twitter) and bottom CTA text.

---

### 6. Contact & EmailJS Form

#### Primary Data File
- **`portfolio_data/content/contact.json`**
  - `header.subtitle` — intro paragraph on Desktop `Contact` and `/contact`.
  - `contactInfo[]` — Email, GitHub, LinkedIn (`title`, `value`, `link`).
  - `responseTime` — `"Replies within 24-48 hours"` (used in Desktop `Contact` pill & footer, Terminal `contact`, `/contact`).
  - `tags` — availability tags (`Remote`, `Full-time`, `Contract`, `Freelance`, etc.).
  - `form.emailJs` — `serviceId`, `publicKey`, `fallbackEmail`, `templates.notification`, `templates.confirmation` (used live by `wireContactForm()` in `box-computer-engine.ts`; automatically stripped from public `/contact` and machine feeds by `lib/portfolio/content.ts`).

#### Hardcoded Code Locations
- **`components/machine/box-computer-engine.ts`**:
  - `IDENTITY.email` fallback (`kazim@fedxd.net`) and `ALLOWED_LINKS.linkedin` fallback.
  - `PAGES.contact`: heading (`Get In Touch`), form placeholders, button (`Send Message →`).
  - `wireContactForm()`: validation messages (`"Please fill in name, email, and message."`, `"Message sent."`, error fallback) and default EmailJS subject (`"Portfolio Contact"`).
- **`app/contact/page.tsx`** — `metadata` and bottom `"Send a message from the OS"` CTA box.
- **`app/portfolio/page.tsx`** — **Important:** The `Contact` summary blurb on `/portfolio` is hardcoded inline.
- **`config/constants.ts`** — `EMAIL_USER` / `EMAIL_DOMAIN` (`kazim@fedxd.net`) for JSON-LD and error pages.

---

### 7. Resume & Static Assets (`public/`)

| Asset | Path | Where It Appears | How to Update |
| --- | --- | --- | --- |
| **Resume PDF** | `public/resume.pdf` | Desktop `Resume` icon, Start menu `Resume`, `Hire Me` download button | Replace file keeping exact name `resume.pdf` |
| **Favicon / App Icon** | `public/favicon.jpg` | Browser tab (`app/layout.tsx`), `public/manifest.json` | Replace file keeping name `favicon.jpg` |
| **Profile Photo** | `public/dp.jpg` | Referenced in `portfolio_data/seo_metadata.json` | Replace file keeping name `dp.jpg` |
| **OpenGraph Image** | `public/og-image.png` | Social share preview *(see Known Gotchas below!)* | Replace image and align `.png` vs `.jpg` in `app/layout.tsx` & `lib/portfolio/identity.ts` |
| **Desktop / UI Pixel Icons** | `public/machine/icons/*.svg` | Desktop tiles, `My Files`, window close, power button, mobile dock | Add SVG to `public/machine/icons/`, register `.icon-<name> { --icon-url: ... }` in `components/machine/box-computer.css` |
| **Project Screenshots** | `public/screenshots/<Dir>/*` | Desktop `Projects` app Gallery + Lightbox | Place image in folder matching `screenshotDir` in `projectsData.js` and list filename in `*-data.js` `screenshots[]` |

---

### 8. Privacy Policy & Terms of Service

#### Primary Data Files (Runtime Source of Truth)
- **`portfolio_data/content/privacy.ts`** (`PRIVACY_POLICY`)
- **`portfolio_data/content/terms.ts`** (`TERMS_OF_SERVICE`)
- **`portfolio_data/content/legal-types.ts`** (TypeScript schema for sections, subsections, tables, callouts, audience badges)
  - Editing these automatically updates: Desktop `Legal` app (both tabs + TOC), Terminal `privacy`/`tos`/`legal` commands, `/privacy`, and `/tos`.
  - Inline Markdown supported inside text blocks: `**bold**`, `*italic*`, `` `code` ``, `[label](href)` (via `lib/portfolio/legal-inline.ts`).

#### Reference Copies & Hardcoded Locations
- **Root `PRIVACY.md` & `TERMS.md`** — Human-readable repo-root Markdown copies. **Not imported by any code at runtime**; update them only if you want the root Markdown files to stay synced with `privacy.ts` / `terms.ts`.
- **`app/privacy/page.tsx`** & **`app/tos/page.tsx`** — Hardcoded `export const metadata` blocks.
- **`components/seo/legal-document.tsx`** — Shared UI chrome (`Contents`, `Last updated:`, `Effective:`, `Related document`, CTA button).
- **`components/machine/box-computer-engine.ts`** — `renderLegalDocHtml()` (tab labels `Privacy Policy` / `Terms of Service`, `Contents`, `Related:`) and `renderLegalInline()` link resolver.

---

### 9. FX-01 Workstation Shell, Boot Sequence, `Fx` Splash, Terminal, `My Files` & Games

#### Hardware Shell, Desktop Chrome & Splash Markup
- **`components/machine/box-computer-markup.ts`**:
  - Hardware nameplate: `.nameplate` (`FX SYSTEMS`) and `.model-label` (`FX-01 / FEDXD WORKSTATION`).
  - Desktop icons (`.dicons`) and Start menu (`#rootmenu`) — edit here to rename, reorder, or add a desktop app shortcut.
  - Taskbar start button (`:: FX`) and `Shut Down…` button.
  - `Fx` Startup Splash (`#fxSplash`): `.fx-logo` (`Fx`), `.fx-subtitle` (`FEDXD WORKSTATION`), initial status text.
  - Hardware rail labels: `BRIGHT`, `CONTRAST`, `POWER`.
- **`components/machine/box-computer.css`**:
  - Desktop etched watermark: `.rm-machine .desktop::after { content: "fedxd.net"; }`.
  - Icon mask URLs: `.icon-*` classes.

#### Boot Sequence, `Fx` Splash Timings & Audio
- **`components/machine/box-computer-engine.ts`**:
  - `biosPhase()` — BIOS version string, CPU/memory test text, IDE drive names (`FX-QUANTUM LPS40S`), and timings.
  - `KERNEL_LINES` & `kernelPhase()` — 11 simulated Linux boot lines (`FX-Linux 5.4.0-rm`).
  - `loginPhase()` — auto-login prompt, `"Last login: ..."` line, and `"Loading desktop environment..."`.
  - `startxPhase()` & `resetSplash()` — `Fx` splash progress bar stages (`35%` → `72%` → `100%`), status labels, and cross-fade timing (~2.5s).
  - Synthesized Web Audio: `playStartupSound()` / `stopStartupSound()` (Dmaj9 startup chord on `Fx` splash), plus one-shot `playSwitchClick`, `playDegauss`, `playCollapseThump`, `playPostBeep`, `playKeyClick`, `playDriveHum`, `playSeekClick`, `playStartxChime`.

#### Terminal Shell Commands & `My Files`
- **`components/machine/box-computer-engine.ts`**:
  - `HELP` array — text shown when running `help`.
  - `ALL_CMDS` array — tab-completion list.
  - `runShellCommand()` — implementation of `whoami`, `about`, `contact`, `hire`, `privacy`/`tos`/`terms`/`legal`, `github`, `guess`, `rps`, `ls`, `pwd`, `date`, `uname`, `uptime`, `neofetch` (live GitHub stats via `/api/github/stats`), `cowsay`, `fortune` (5 quotes), `echo`, `clear`, `sudo`, `startx`.
  - `FS_TREE` & `FILE_ICON_MAP` — folders and files shown inside the `My Files` app.

#### 7 Built-In Games
All 7 games live in **`components/machine/box-computer-engine.ts`** (logic, canvas colors, HUD text) and **`components/machine/box-computer.css`** (board & HUD styling):
- `buildMinesweeper` (9×9, 10 mines), `buildSnake` (20×15), `buildTicTacToe` (minimax CPU), `build2048` (4×4), `buildPong` (first to 7), `buildMemory` (4×4 symbol pairs `SYMS`), `buildSimon` (4 color pads).

---

### 10. Colors, Typography & Theme Tokens

- **`app/globals.css`** — Global Tailwind v4 OKLCH tokens (`--primary`, `--accent`, `--phosphor`, `--background`, `--card`, `:root` dark + `.light` mode) used by all standalone SEO routes (`/about`, `/projects`, `/skills`, etc.).
- **`components/machine/box-computer.css`** (`.rm-machine` root) — Hardware shell (`--shell*`), CRT screen (`--screen-bg`, `--phosphor`), and Modern Linux Glass tokens (`--glass-bg`, `--glass-surface`, `--glass-border*`, `--accent-purple`, `--accent-green`, `--text-*`, `--sans`, `--mono`).
- **`components/machine/projects-app.css`** — Consumes `.rm-machine` tokens plus per-project `--p-accent`, `--p-accent-2`, `--p-bg`, `--p-surface`, `--p-border` injected from each project's `theme` object in `portfolio_data/projectsData.js`.
- **`app/layout.tsx`** — Loads Google Fonts `Inter` (`--font-inter`) and `JetBrains_Mono` (`--font-jetbrains-mono`).
- **`config/constants.ts`** — `THEME_COLOR` (`#7a6aa8`) for mobile browser chrome.

---

### 11. SEO Feeds, Crawlers & Error / Easter-Egg Pages

- **Machine-Readable Feeds** (mostly data-driven from `lib/portfolio/*`, with template headings inside each route file):
  - `app/llms.txt/route.ts` — concise AI index.
  - `app/llms-full.txt/route.ts` — full portfolio markdown dump.
  - `app/content.json/route.ts` — structured JSON feed (note: hardcodes `$schema` domain and `pages` list).
  - `app/content.txt/route.ts` — plain-text portfolio dump.
- **Crawler & Sitemap Policies**:
  - `app/sitemap.ts` — `CORE_ROUTES` array + dynamic `/projects/[slug]` from `projectsData.js`.
  - `app/robots.ts` — `DISALLOWED_PATHS`, `SEARCH_FRIENDLY_CRAWLERS` (allowed), `TRAINING_CRAWLERS` (blocked).
- **Error & Easter-Egg Pages** (100% hardcoded copy — do not read `config/constants.ts`):
  - `app/not-found.tsx` — fake `curl`/`traceroute` 404 diagnostic terminal + GitHub issues link.
  - `app/error.tsx` & `app/global-error.tsx` — fake Next.js 500 crash log + email + GitHub issues link.
  - `app/admin/page.tsx` — fake `ssh admin@fedxd.net` access-denied easter egg.

---

## Files NOT to Edit (Unused / Legacy) & Known Gotchas

### Unused / Legacy Files (Do Not Waste Time Editing)
- **`data/skills.ts`** — Old pre-migration skills array. **Not imported anywhere** (live site uses `portfolio_data/content/skills.json`).
- **Unused exports in `config/constants.ts`** — `NAV_LINKS` (contains old `/spotify` link), `FOOTER_NAV_LINKS`, `SITEMAP_ROUTES`, and `TECH_TAGS` are **not imported anywhere** (live navigation lives in `components/seo/page-shell.tsx`; live sitemap lives in `app/sitemap.ts`).
- **`portfolio_data/project_route_mapping.json`** & **`portfolio_data/seo_metadata.json`** — Legacy reference JSONs not imported by `app/` or `components/machine/`.
- **Root `PRIVACY.md` & `TERMS.md`** — Reference copies only; runtime code reads `portfolio_data/content/privacy.ts` and `terms.ts`.
- **Unused icons in `public/machine/icons/`** — `users.svg`, `reload.svg`, and `chevron-left.svg` are unused leftovers from removed chrome.

### Known Drift Spots to Keep in Mind
1. **OG Image extension mismatch**: `public/og-image.png` is `.png` on disk, while `app/layout.tsx` and `lib/portfolio/identity.ts` reference `/og-image.jpg`. Keep them matched when updating your social preview image.
2. **Two emails in the repo**: `portfolio_data/content/contact.json` uses `fedxdofficial@gmail.com` (public contact form & cards), while `config/constants.ts`, `public/.well-known/security.txt`, and `app/error.tsx` use `kazim@fedxd.net`.
3. **Changing a project's `title` in `projectsData.js`**: `lib/portfolio/slugs.ts` derives static `/projects/[slug]` URLs from `title` (unless overridden in `MANUAL_SLUG_OVERRIDES`), so avoid renaming existing project titles without updating `MANUAL_SLUG_OVERRIDES`.
4. **`app/portfolio/page.tsx` hardcoded sections**: Education and Contact blurbs on `/portfolio` are written inline in JSX and do not auto-update from `education.json` / `contact.json`.

---

## After Editing: Verify & Build Checklist

Run these commands after any content or code edit to make sure both the OS desktop and all 40 static routes build cleanly:

```bash
# 1. Preview locally at http://localhost:3001
pnpm dev

# 2. Type-check (catches any projectsData.js / JSON schema drift)
npx tsc --noEmit

# 3. Full static export build (generates out/ with all routes & feeds)
npx next build
```

When everything looks good, deploy using `scripts/deploy.sh` or push to `main`.
