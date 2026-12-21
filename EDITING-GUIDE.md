# Content Editing Guide — `fedxd.net`

This guide maps **every editable piece of content in the repository** — whether it lives in a data file (`portfolio_data/`, `config/`), hardcoded inside code (`components/machine/`, `app/`, `lib/`), or as a static asset (`public/`) — and shows **every place your edit updates** across:

1. **The FX-01 Desktop OS** (`/`) — Boot sequence, `Fx` splash, Terminal, and all 16 desktop apps (including `Projects` and `Blog`).
2. **The Static SEO & Portfolio Routes** — `/portfolio`, `/about`, `/projects`, `/projects/[slug]`, `/blog`, `/blog/[slug]`, `/hire`, `/skills`, `/experience`, `/education`, `/achievements`, `/contact`, `/privacy`, `/tos`.
3. **Machine-Readable & Crawler Feeds** — `/llms.txt`, `/llms-full.txt`, `/content.json`, `/content.txt`, `/rss.xml`, `/sitemap.xml`, `/robots.txt`.

---

## Quick Master Map

| What you want to edit | Primary Data File(s) | Hardcoded Code Locations (also check!) | Surfaces Updated Automatically |
| --- | --- | --- | --- |
| **Name, Bio Summary, Taglines, Stats** | `portfolio_data/content/home.json`, `config/constants.ts` | `lib/portfolio/identity.ts`, `components/seo/semantic-fallback.tsx`, `components/seo/page-shell.tsx` | Desktop Terminal, About Me hero, `/`, `/portfolio`, `/about`, JSON-LD, all feeds |
| **About Me / Long Bio** | `portfolio_data/content/about.ts` *(keep `about.md` in sync)* | `components/machine/box-computer-engine.ts` (`PAGES.about` status pill/headings), `app/about/page.tsx` (`metadata` + headings), `app/portfolio/page.tsx` (`Who I am` summary) | Desktop `About Me` app, `/about`, `/portfolio`, `/llms-full.txt`, `/content.json`, `/content.txt` |
| **Projects (Cards, Categories, Featured, Themes, Detail Pages, Screenshots)** | `portfolio_data/projectsData.js`, `portfolio_data/*-data.js`, `public/screenshots/<Dir>/` | `lib/portfolio/projects.ts` (`LONG_FORM` map & `inferStatus` for `/projects/[slug]`), `lib/portfolio/slugs.ts` (`MANUAL_SLUG_OVERRIDES`), `portfolio_data/links.json`, `app/projects/page.tsx` (`metadata`) | Desktop `Projects` multi-app, `/projects`, `/projects/[slug]`, `/portfolio`, `/sitemap.xml`, all feeds |
| **Blog Posts (Engineering Articles, Categories & OG Cards)** | `portfolio_data/blog/post-*.ts`, `portfolio_data/blog/index.ts` | `scripts/generate-og-images.mjs` (`BLOG_CARDS` for 1200×630 PNG), `components/machine/blog-app.ts` (`CATEGORY_THEMES` if adding a new category), `app/blog/page.tsx` (`metadata`) | Desktop `Blog` app, `My Files` (`blog/`), Terminal `blog`, `/blog`, `/blog/[slug]`, `/rss.xml`, `/sitemap.xml`, all feeds |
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
| **Brand Colors, Glass Theme & Fonts** | — | `app/globals.css`, `components/machine/box-computer.css`, `components/machine/projects-app.css`, `components/machine/blog-app.css`, `app/layout.tsx`, `config/constants.ts` (`THEME_COLOR`) | Entire site + mobile browser chrome |
| **Error / 404 / Admin Easter Egg** | — | `app/not-found.tsx`, `app/error.tsx`, `app/global-error.tsx`, `app/admin/page.tsx` | `/404`, error boundary, `/admin` |

---

## Content Flow Architecture

```mermaid
flowchart TD
    PD["portfolio_data/content/*<br/>(home, about.ts, skills, experience,<br/>education, achievements, contact, privacy, terms)"] --> Lib["lib/portfolio/*<br/>(content.ts, identity.ts, projects.ts, blog.ts, slugs.ts)"]
    PD --> Engine["components/machine/box-computer-engine.ts<br/>(About, Contact, Hire, Legal, Terminal, My Files)"]
    ProjReg["portfolio_data/projectsData.js<br/>(+ 10 *-data.js + public/screenshots/)"] --> ProjApp["components/machine/projects-app.ts<br/>(Multi-View Projects App)"]
    ProjReg --> Lib
    BlogReg["portfolio_data/blog/*<br/>(types.ts, index.ts, post-*.ts)"] --> Lib
    Lib --> BlogApp["components/machine/blog-app.ts<br/>(FX-01 Engineering Blog App)"]
    Const["config/constants.ts"] --> Lib
    Const --> Layout["app/layout.tsx"]
    Lib --> Routes["Static Routes<br/>/portfolio, /about, /projects, /projects/[slug],<br/>/blog, /blog/[slug], /hire, /skills, /experience,<br/>/education, /achievements, /contact, /privacy, /tos"]
    Lib --> Feeds["Machine Feeds<br/>/llms.txt, /llms-full.txt, /rss.xml,<br/>/content.json, /content.txt, /sitemap.xml"]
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
- **`components/seo/page-shell.tsx`** — Sticky Modern Linux Glass header (`NAV` array, `Fx` monogram + `~ kazim@fedxd`, `"Launch OS"` pill), terminal `Breadcrumbs`, ambient aura shell, and structured footer (quick links, legal `/privacy` & `/tos`, machine feeds `/llms.txt` & `/content.json`, and `"Boot FX-01 Desktop"` CTA).
- **`components/seo/seo-ui.tsx`** — Shared server-only editorial UI primitives (`PageHero`, `SectionHeading`, and the bottom `OsPromoBanner` callout used across all standalone SEO routes).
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
     projectType: 'software',         // 'software' | 'hardware' | 'automation'
     category: 'fullstack-web',       // Software sub-category: 'ai-voice' | 'fullstack-web' | 'languages-libs' | 'discord-bots'
     featured: false,                 // Max 2 projects render in Featured (also shown in its projectType tab)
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
- **Featured section cap**: `MAX_FEATURED_PROJECTS = 2` in `portfolio_data/projectsData.js`. Featured projects appear in **both** the top Featured section and their `projectType` tab below it.
- **Project Types**: Edit `PROJECT_TYPES` in `portfolio_data/projectsData.js` (`software`, `hardware`, `automation`) for the 3 top-level tabs and empty-state copy.
- **Software Sub-Categories**: Edit `PROJECT_CATEGORIES` in `portfolio_data/projectsData.js` to rename or add sub-categories shown inside the Software Projects tab.
- **Per-Type Detail Renderers**:
  - FX-01 OS app (`components/machine/projects-app.ts`): `renderDetail()` dispatches to `renderSoftwareProjectDetail()`, `renderHardwareProjectDetail()`, and `renderAutomationProjectDetail()`.
  - Static `/projects/[slug]` (`app/projects/[slug]/page.tsx`): dispatches to `components/projects/software-project-detail.tsx`, `hardware-project-detail.tsx`, and `automation-project-detail.tsx`.
- **Detail tabs (Software)**: Automatically computed per project in `components/machine/projects-app.ts` (`Overview`, `Features`, `Gallery`, `Architecture & Setup`, `Commands` / `API`, `Perf & Roadmap`). Empty tabs/sections are hidden automatically.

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

### 8b. Engineering Blog Posts (FX-01 OS `Blog` App + `/blog` & `/blog/[slug]`)

Blog posts use a single typed TypeScript data source under **`portfolio_data/blog/`** (schema defined in `portfolio_data/blog/types.ts`). One post module feeds **both** the interactive FX-01 Desktop `Blog` app and the zero-JS static routes (`/blog`, `/blog/[slug]`), plus `/sitemap.xml`, `/rss.xml`, `/llms.txt`, `/llms-full.txt`, `/content.json`, `/content.txt`, `My Files` (`/home/kazim/blog/`), and the Terminal `blog` command.

#### A. Adding a New Blog Post (Step-by-Step)

1. **Create a new post module** at `portfolio_data/blog/post-<short-name>.ts` following the `BlogPost` schema:
   ```ts
   import type { BlogPost } from "./types"

   export const myNewPost: BlogPost = {
     slug: "my-new-engineering-post",           // URL-safe, keep stable once published!
     title: "Full Article H1 Headline Explaining the Architecture",
     shortTitle: "Short Title (28-38 chars)",   // Rendered as `<shortTitle> | Kazim Abbas (FedxD)` (50-60 total)
     description:
       "Self-contained 140-160 character meta description with no raw apostrophes so verify:seo passes cleanly.",
     leadAnswer:
       "40-60 word inverted-pyramid direct answer placed immediately under the H1 and on index cards.",
     category: "Backend & Voice AI",            // Existing categories get themed accents automatically
     datePublished: "2026-12-22",               // YYYY-MM-DD (controls newest-first sort order)
     dateModified: "2026-12-22",                // YYYY-MM-DD (drives sitemap <lastmod>, RSS, JSON-LD)
     readingTimeMinutes: 9,
     keywords: ["Python", "Django", "Architecture", "Kazim Abbas"],
     ogImage: "/og/blog/my-new-engineering-post.png",
     relatedProjects: [
       {
         slug: "teachback",                     // Must match `slug` in portfolio_data/projectsData.js
         label: "TeachBack case study",
         context: "One-line context explaining how this project connects to the article.",
       },
     ],
     relatedPosts: [
       {
         slug: "dual-surface-nextjs-static-export-portfolio",
         label: "Engineering a Dual-Surface Portfolio: Interactive Retro-OS and Zero-JS Static HTML",
       },
     ],
     sections: [
       {
         id: "section-url-anchor",              // Unique slug for TOC jump links & scroll-spy
         heading: "Section H2 Heading",
         directAnswer:
           "40-60 word direct summary shown in the highlighted callout immediately beneath the H2.",
         paragraphs: [
           "Body paragraph. Inline **bold**, *italic*, `inline code`, and [links](https://example.com) render automatically in the OS Blog app.",
         ],
         bullets: ["Optional bullet point"],    // Optional
         numberedSteps: ["Optional step 1"],    // Optional
         table: {                               // Optional comparison table
           caption: "Optional table caption",
           headers: ["Column A", "Column B"],
           rows: [["Row 1A", "Row 1B"]],
         },
         codeBlock: {                           // Optional terminal-framed code block with Copy button
           language: "python",
           caption: "Caption shown in code header",
           code: `print("hello from fedxd.net")`,
         },
         subsections: [                         // Optional H3 subsections
           {
             heading: "Subsection H3 Heading",
             paragraphs: ["Subsection prose..."],
             bullets: ["Optional nested bullet"],
             codeBlock: { language: "bash", caption: "Command", code: "echo ok" },
           },
         ],
         citations: [                           // Optional inline primary-source pills
           { label: "Official Spec or Docs", url: "https://example.com/docs" },
         ],
       },
     ],
     references: [
       { label: "Primary Source Reference", url: "https://example.com/spec" },
     ],
   }
   ```
2. **Register the post in `portfolio_data/blog/index.ts`**:
   Import your exported constant and add it to the `BLOG_POSTS` array. (`lib/portfolio/blog.ts` sorts posts automatically by `datePublished` descending, so the newest post automatically becomes the **Latest Issue** spotlight in the FX-01 OS `Blog` app.)
3. **Add its 1200×630 Open Graph social card in `scripts/generate-og-images.mjs`**:
   Append an entry to `BLOG_CARDS` matching your `slug`, then run:
   ```bash
   npm run generate:og
   ```
   This writes `public/og/blog/<slug>.png` (verified by `npm run verify:seo`).
4. *(Optional)* **Cross-link & theme**:
   - Add your new post to `relatedPosts` inside relevant older `portfolio_data/blog/post-*.ts` files.
   - If you introduce a brand-new `category` name, add an accent palette entry to `CATEGORY_THEMES` in `components/machine/blog-app.ts` (otherwise it gracefully falls back to purple/green).
   - Deep-link straight to a post inside the OS using `/?app=blog&post=<slug>`.

#### B. Editing an Existing Blog Post

1. Open the matching file in **`portfolio_data/blog/post-*.ts`** and edit its sections, paragraphs, code blocks, tables, or metadata.
2. **Bump `dateModified`** (`YYYY-MM-DD`) so `/sitemap.xml`, `/rss.xml`, and `TechArticle` JSON-LD reflect the freshness update.
3. **Do not change `slug`** on an already-published article (changing `slug` breaks indexed `/blog/<slug>` URLs, `/og/blog/<slug>.png`, and `relatedPosts` links).
4. If you change the title, subtitle, or tags shown on the social preview card, update the matching `BLOG_CARDS` entry in `scripts/generate-og-images.mjs` and re-run `npm run generate:og`.

#### C. SEO & Validator Guardrails (`npm run verify:seo`)

Every blog post is automatically audited by `scripts/verify-seo.mjs` during verification:
- **`shortTitle` budget (28–38 chars):** Combined with the site suffix (` | Kazim Abbas (FedxD)`), the rendered `<title>` **must be 50–60 characters** and unique across the site.
- **`description` budget (140–160 chars, no raw apostrophes):** Must be strictly **140–160 characters**, unique, and avoid raw `'` characters (which Next.js escapes as `&#x27;`).
- **`ogImage`:** Must point to `/og/blog/<slug>.png`, exist on disk, and measure exactly **1200×630 px**.
- **`relatedProjects[].slug`:** Must match a real `slug` in `portfolio_data/projectsData.js` so both `/projects/<slug>` links and the FX-01 OS Blog → Projects cross-app deep-links resolve cleanly.

#### D. What Auto-Updates When You Add or Edit a Post

| Surface | Updates Automatically? | Notes |
| --- | --- | --- |
| FX-01 Desktop `Blog` app (`components/machine/blog-app.ts`) | ✅ Auto | Index, Latest Issue spotlight, search, dynamic category pills, reader, TOC scroll-spy, copyable code blocks, cross-app project links |
| FX-01 `My Files` (`blog/<slug>.md`) & Terminal (`blog`, `blog <slug>`) | ✅ Auto | Dynamically populated from `getAllBlogPosts()` |
| Static `/blog` & `/blog/[slug]` + `TechArticle` JSON-LD | ✅ Auto | `generateStaticParams()` emits every registered slug |
| `/sitemap.xml`, `/rss.xml`, `/llms.txt`, `/llms-full.txt`, `/content.json`, `/content.txt` | ✅ Auto | Driven by `getAllBlogPosts()` and `dateModified` |
| OG social preview PNG (`public/og/blog/<slug>.png`) | ⚠️ Manual | Add to `BLOG_CARDS` in `scripts/generate-og-images.mjs` and run `npm run generate:og` |

#### E. Verify After Adding or Editing a Blog Post

```bash
npm run generate:og && npx tsc --noEmit && npx next build && npm run verify:seo
```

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
  - `runShellCommand()` — implementation of `whoami`, `about`, `contact`, `hire`, `blog` (`blog [slug]`), `privacy`/`tos`/`terms`/`legal`, `github`, `guess`, `rps`, `ls`, `pwd`, `date`, `uname`, `uptime`, `neofetch` (live GitHub stats via `/api/github/stats`), `cowsay`, `fortune` (5 quotes), `echo`, `clear`, `sudo`, `startx`.
  - `FS_TREE` & `FILE_ICON_MAP` — folders and files shown inside the `My Files` app (`blog/` is populated dynamically from `getAllBlogPosts()`).

#### 7 Built-In Games
All 7 games live in **`components/machine/box-computer-engine.ts`** (logic, canvas colors, HUD text) and **`components/machine/box-computer.css`** (board & HUD styling):
- `buildMinesweeper` (9×9, 10 mines), `buildSnake` (20×15), `buildTicTacToe` (minimax CPU), `build2048` (4×4), `buildPong` (first to 7), `buildMemory` (4×4 symbol pairs `SYMS`), `buildSimon` (4 color pads).

---

### 10. Colors, Typography & Theme Tokens

- **`app/globals.css`** — Global Tailwind v4 OKLCH tokens (`--primary`, `--accent`, `--phosphor`, `--background`, `--card`, `:root` dark + `.light` mode) used by all standalone SEO routes (`/about`, `/projects`, `/skills`, etc.).
- **`components/machine/box-computer.css`** (`.rm-machine` root) — Hardware shell (`--shell*`), CRT screen (`--screen-bg`, `--phosphor`), and Modern Linux Glass tokens (`--glass-bg`, `--glass-surface`, `--glass-border*`, `--accent-purple`, `--accent-green`, `--text-*`, `--sans`, `--mono`).
- **`components/machine/projects-app.css`** — Consumes `.rm-machine` tokens plus per-project `--p-accent`, `--p-accent-2`, `--p-bg`, `--p-surface`, `--p-border` injected from each project's `theme` object in `portfolio_data/projectsData.js`.
- **`components/machine/blog-app.css`** — Consumes `.rm-machine` tokens plus per-category `--b-accent` and `--b-accent-2` accents from `CATEGORY_THEMES` in `components/machine/blog-app.ts` (including CSS container queries for the adaptive sticky TOC rail).
- **`app/layout.tsx`** — Loads Google Fonts `Inter` (`--font-inter`) and `JetBrains_Mono` (`--font-jetbrains-mono`).
- **`config/constants.ts`** — `THEME_COLOR` (`#7a6aa8`) for mobile browser chrome.

---

### 11. SEO / AEO / GEO Layer — Maintenance Guide

This section is the runbook for the search + AI-answer-engine layer. It answers one
question: **"I changed X — what SEO surface do I have to touch?"**

#### 11.1 How the layer is wired

```mermaid
flowchart TD
    Const["config/constants.ts<br/>(SITE_TITLE, SITE_DESCRIPTION, SITE_KEYWORDS)"] --> Layout["app/layout.tsx<br/>root metadata + OG/Twitter"]
    Id["lib/portfolio/identity.ts<br/>(name, alternateName, jobTitle, knowsAbout, sameAs)"] --> JSONLD["lib/portfolio/json-ld.tsx"]
    Slugs["lib/portfolio/slugs.ts<br/>(slugify + MANUAL_SLUG_OVERRIDES)"] --> Routes["app/projects/[slug]/page.tsx"]
    Proj["portfolio_data/projectsData.js"] --> Slugs
    Proj --> LongForm["lib/portfolio/projects.ts<br/>LONG_FORM map"]
    LongForm --> Meta["generateMetadata()<br/>per-project title/desc/canonical"]
    Slugs --> Sitemap["app/sitemap.ts"]
    Slugs --> Feeds["/llms.txt /llms-full.txt<br/>/content.json /content.txt"]
    JSONLD --> Routes
    Sem["components/seo/semantic-fallback.tsx"] --> Home["app/page.tsx (sr-only homepage text)"]
```

**The rule that makes this maintainable:** there is exactly one authoring source per
fact. Edit the *source* (data file), not the *surfaces* (route files). Route files only
need touching when you add a **new kind** of thing (a new page, a new schema type).

#### 11.2 What auto-updates vs. what is manual

| Surface | Auto-updates from | You must manually edit |
| --- | --- | --- |
| `/sitemap.xml` | New project slugs (auto) | New **top-level page** → add to `CORE_ROUTES` in `app/sitemap.ts` |
| `/projects/[slug]` page | `projectsData.js` + `<slug>-data.js` | Nothing, unless you want custom copy |
| Per-project `<title>`/`<description>` | `project.description` (auto, sliced to 220 chars) | The description **source** in `projectsData.js` |
| JSON-LD `SoftwareSourceCode` | `project.title`, `.description`, `.tech`, `.github` | `extractAliases()` in `lib/portfolio/json-ld.tsx` for extra alt-names |
| JSON-LD `Person` | `lib/portfolio/identity.ts` | `identity.ts` only |
| `/llms.txt`, `/llms-full.txt` | All project + content data | The **section headings** inside the route files |
| `/content.json` | All project + content data | The hardcoded `pages{}` map + `$schema` URL |
| `robots.txt` | Nothing (static policy) | `app/robots.ts` only when you change crawler policy |
| Root OG/Twitter card | `config/constants.ts` | `app/layout.tsx` only |
| `manifest.json` | Nothing | `public/manifest.json` only |

#### 11.3 Adding a new project — the SEO/AEO checklist

Do this every time you ship a project. Steps marked ✅ are automatic; steps marked
⚠️ are the ones people forget.

1. ✅ Add the entry to `portfolio_data/projectsData.js` (see §3.A for the full shape).
2. ✅ Its `/projects/<slug>` page appears automatically — `generateStaticParams()` in
   `app/projects/[slug]/page.tsx` pulls from `getAllProjectSlugs()`.
3. ✅ It appears in `/sitemap.xml`, `/projects`, `/portfolio`, `/llms.txt`,
   `/llms-full.txt`, and `/content.json` automatically.
4. ⚠️ **Title → URL coupling.** The static URL is derived from `title`, **not** from the
   `slug:` field in `projectsData.js`. `slugify()` in `lib/portfolio/slugs.ts` strips
   punctuation and kebab-cases the title. The `slug:` field is used by the **OS app**
   (`components/machine/projects-app.ts`). If your title and slug disagree, you will
   end up with two different identifiers for the same project. Keep them identical.
5. ⚠️ **Punctuation / abbreviation in the title** → add a `MANUAL_SLUG_OVERRIDES` entry in
   `lib/portfolio/slugs.ts` so the URL stays clean and stable.
6. ⚠️ **Renaming an existing title changes its live URL.** The old URL 404s. If the
   project is already indexed, either (a) keep the title, or (b) add the old slug to
   `MANUAL_SLUG_OVERRIDES` so the URL is preserved.
7. ⚠️ **Long-form case study** → also add the import + `LONG_FORM` entry in
   `lib/portfolio/projects.ts`. `projectsData.js` `detailData:` alone only feeds the OS
   app; without a `LONG_FORM` entry, the static page renders a thin stub. Currently 9 of
   13 projects have bundles.
8. ⚠️ **Description length.** `app/projects/[slug]/page.tsx` slices `project.description`
   to **220 characters** for the meta description. Write the first sentence of
   `description` so it stands alone — it is the snippet in Google and the answer an AI
   engine will quote.
9. ⚠️ **Add the flagship mention.** If the project is one of your headline achievements,
   add it to the hardcoded summary paragraph in
   `components/seo/semantic-fallback.tsx` (this is the text AI crawlers read on `/`).
10. ⚠️ **Add a category if needed.** `PROJECT_CATEGORIES` in `portfolio_data/projectsData.js`
    defines the filter taxonomy. A new category also appears on `/projects`.
11. ✅ Rebuild — `npx next build` regenerates `out/` with the new route, sitemap entry,
    and feeds.

#### 11.4 Changing site-level SEO (name, tagline, keywords)

| What | Where | Auto-propagates to |
| --- | --- | --- |
| Site title / default title | `config/constants.ts` → `SITE_TITLE` | Root layout `<title>` + root OG/Twitter |
| Title template (`%s | Kazim Abbas`) | `config/constants.ts` → `SITE_NAME` | Every page title |
| Meta description | `config/constants.ts` → `SITE_DESCRIPTION` | Root layout, `/content.json`, `/llms.txt`, JSON-LD `WebSite`/`Person` |
| Keywords | `config/constants.ts` → `SITE_KEYWORDS` | Root layout `<meta name="keywords">` only |
| Alternate spellings (`Kasim Abbas`, `FedxD`…) | `lib/portfolio/identity.ts` → `alternateName` | JSON-LD `Person`, `/llms.txt`, `/content.json` |
| Job title | `lib/portfolio/identity.ts` → `jobTitle` | JSON-LD, `/content.json`, `/llms.txt` |
| Skills taxonomy (`knowsAbout`) | `lib/portfolio/identity.ts` → `knowsAbout` | JSON-LD `Person` only |
| Social profiles | `lib/portfolio/identity.ts` → `sameAs` | JSON-LD `Person`, `/llms.txt`, `/content.json` |
| Location | `lib/portfolio/identity.ts` → `location` + `config/constants.ts` → `SITE_LOCATION` | JSON-LD, all feeds |
| Theme colour (browser chrome) | `config/constants.ts` → `THEME_COLOR` | `<meta name="theme-color">` |

⚠️ Two of these are **not** connected and drift silently:
- `SITE_DESCRIPTION` (live) and `portfolio_data/seo_metadata.json` `site.description`
  (legacy, **not imported**) say different things about the NASA award. The live one is
  `config/constants.ts`.
- `public/manifest.json` `theme_color` is `#0d1410` while `THEME_COLOR` is `#7a6aa8`.
  They are separate files; update both if you rebrand.

#### 11.5 Per-page titles & descriptions

Every static route exports its own `metadata`. Template:
```ts
export const metadata: Metadata = {
  title: "About",                          // renders as "About | Kazim Abbas"
  description: "…",                        // 120–160 chars, self-contained
  alternates: { canonical: "/about" },    // REQUIRED on every page
  openGraph: { title, description, url, type },
  twitter:  { card: "summary_large_image", title, description },
}
```

- `/projects/[slug]` uses `generateMetadata()` instead of a static export.
- **Always set `alternates.canonical`.** Without it, Next falls back to the request URL
  and query strings (`?utm_source=…`) can create duplicate-index pages.
- **Never set `type: "profile"`** on a page that is not a person. Currently `/about`,
  `/achievements`, `/contact`, `/education`, `/experience` all use `"profile"` —
  only `/about` genuinely describes the person. Prefer `"website"` or `"article"`.
- Open Graph image is **not** set per-page — it inherits the root `/og-image.jpg`.
  See §11.9 for the live bug.

#### 11.6 Structured data (JSON-LD)

Builders live in `lib/portfolio/json-ld.tsx`. Each returns a plain object; render it
with `<JsonLd schema={…} />` inside a Server Component.

| Builder | Schema type | Rendered on |
| --- | --- | --- |
| `personSchema()` | `Person` | `/`, `/about`, `/portfolio`, `/skills` |
| `websiteSchema()` | `WebSite` | `/`, `/about`, `/portfolio` |
| `collectionSchema()` | `CollectionPage` | `/projects` |
| `projectSchema()` | `SoftwareSourceCode` | `/projects/[slug]` |
| `breadcrumbsSchema()` | `BreadcrumbList` | every static route except `/` |

Rules when editing:
- Add a new builder → also add its `@type` to the `@context`-typed interfaces in
  `lib/portfolio/types.ts` (they are hand-written, not generated).
- Keep the `@id` graph consistent: `Person` = `https://fedxd.net#person`,
  `WebSite` = `https://fedxd.net#website`. Cross-references use `{"@id": …}`.
- Never put secrets in JSON-LD. `getContact()` strips the EmailJS `form` block, and
  `/content.json` inherits that — keep it that way.
- Validate after changing schema: paste the page URL into
  `https://validator.schema.org/` or run Rich Results Test.

#### 11.7 Sitemap (`app/sitemap.ts`)

- `CORE_ROUTES` = the 11 static top-level pages. **Adding a new page route → add it here.**
- Project routes are appended automatically from `getAllProjectSlugs()`.
- ⚠️ `lastModified` is `new Date()` for **every** entry, so the whole sitemap looks
  freshly modified on every build. Search engines learn to ignore a `lastModified`
  that is always "now". If you want meaningful dates, thread a real per-content
  modified date through instead of the build timestamp.
- Priorities: `/` = 1.0, `/portfolio`/`/about`/`/projects` = 0.9, project pages = 0.6.

#### 11.8 Robots & AI crawler policy (`app/robots.ts`)

Current policy is deliberate and split into three buckets:
- **`*` (default)** — allow all, disallow `/api/`, `/admin/`, `/500-test/`.
- **`SEARCH_FRIENDLY_CRAWLERS`** — explicitly allowed: Googlebot, Google-InspectionTool,
  Bingbot, Slurp, DuckDuckBot, Baiduspider, YandexBot, **OAI-SearchBot, PerplexityBot,
  Perplexity, DuckAssistBot, YouBot, ChatGPT-User**.
- **`TRAINING_CRAWLERS`** — explicitly blocked: GPTBot, ClaudeBot, Claude-Web,
  anthropic-ai, Applebot-Extended, Google-Extended, CCBot, cohere-ai,
  cohere-training-data-crawler, ImagesiftBot, Diffbot.

The intent: **let answer engines retrieve and cite you, block bulk training scrapes.**
If you ever want to flip that (e.g. allow training), move the name from
`TRAINING_CRAWLERS` to `SEARCH_FRIENDLY_CRAWLERS` — do not hand-edit `out/robots.txt`,
it is regenerated on every build.

⚠️ `/api/` is disallowed for crawlers but the API routes are also **not static-export
compatible** for some handlers — if you add a new public feed, put it in `app/<name>/route.ts`
with `export const dynamic = "force-static"`.

#### 11.8b ⚠️ AI crawler access is blocked at the Cloudflare edge (live, verified 2026-12-15)

The **origin** is GitHub Pages, but a **Cloudflare proxy sits in front of the apex**
(DNS resolves to Cloudflare anycast; responses carry `server: cloudflare`, `cf-ray`,
`cf-cache-status`). GitHub Pages serves AI crawlers fine — the **edge** is the problem.

Measured against production with official UA strings, two passes:

| Crawler | robots.txt | Live HTTP |
|---|---|---|
| Googlebot, Bingbot, DuckAssistBot, OAI-SearchBot, ChatGPT-User | allow | **200** ✅ |
| Applebot, Meta-ExternalAgent, Claude-SearchBot, Claude-User, Perplexity-User | *not listed* | **200** ✅ |
| **PerplexityBot, YouBot** | **allow** | **403 ❌** |
| GPTBot, ClaudeBot, Claude-Web, CCBot | disallow | 403 (consistent with policy) |
| Bytespider | *not listed* | 403 |

A 403 body of `Your request was blocked.` carrying `cf-ray` but **no** `x-github-request-id`
= a Cloudflare edge block, not an origin response.

**How to spot it:** a 403 with `cf-ray` and no `x-github-request-id` is Cloudflare.
A 403 with `x-github-request-id` would be GitHub Pages.

**Fix (owner action, Cloudflare dashboard — not code):** Security → Bots → turn off
"Block AI bots" and Bot Fight Mode, or add a WAF custom rule that skips bot-management
checks for verified AI search crawlers. Note that Bot Fight Mode can challenge
PerplexityBot **even when a WAF skip rule exists**. Use Cloudflare's verified-bot
mechanism (real bots match on verified IP, not a spoofable User-Agent string).
⚠️ Cloudflare's Sept-2026 AI-training block option **also blocked Googlebot, Bingbot and
Applebot** when enabled carelessly — re-verify the classic search bots return 200 after
any change.

#### 11.8c ⚠️ Google holds a ONE-URL sitemap (live, verified 2026-12-15)

`gog searchconsole sitemaps list sc-domain:fedxd.net` returns:

```
lastSubmitted:  2025-10-21T13:20:01.819Z
lastDownloaded: 2025-12-28T01:52:29.636Z
contents:       web:0/1   (submitted: 1)
warnings:       1
```

The sitemap Google fetched in Dec 2025 was the old hand-written `public/sitemap.xml`
containing exactly one URL. The current 24-URL `app/sitemap.ts` only came into existence
on **2026-10-11** — four months later — and was **never re-submitted**. Google's discovery
path for the whole site currently runs through one URL.

**Fix (owner action, GSC):** re-submit `https://fedxd.net/sitemap.xml`, then run URL
Inspection → *Request Indexing* on each new route. The agent cannot re-submit.

#### 11.9 Social preview (OG / Twitter) — ⚠️ THREE live bugs, not one

**Bug 1 — the extension is wrong.** `public/og-image.png` is the file on disk.
`app/layout.tsx` and `lib/portfolio/identity.ts` both reference **`/og-image.jpg`**.
There is no `.jpg` file:

- `https://fedxd.net/og-image.jpg` → **HTTP 404** (verified live).
- Every link preview on Slack/LinkedIn/X/WhatsApp renders without an image.
- JSON-LD `Person.image` points at a 404.

Fix by making the references match the file (either rename the file to `og-image.jpg`
or change both code references to `/og-image.png`). **Do it in one commit** — the two
references must stay in sync forever.

**Bug 2 — the image is the wrong shape.** `public/og-image.png` is **1145×331 px**,
not 1200×630. It serves 200 and 227 KB, so the file is healthy — it is just a wide
banner, not a 1.91:1 share card. Produce a real 1200×630 card; don't crop the banner.
Set the `openGraph.images` `alt` text and `width`/`height` to the real pixel size.

**Bug 3 — `og:image` is missing on EVERY sub-page.** This is the sneaky one.
**Next.js does not deep-merge `openGraph`.** When a page declares its own
`openGraph` object it **replaces** the root layout's, it does not merge into it.
`app/layout.tsx` defines `openGraph.images`, but every sub-route defines
`openGraph: { title, description, url, type }` with **no `images` key** — so the
image is dropped on that route entirely. `twitter:image` is dropped the same way.

Verified live 2026-12-15: `/` emits **8** `og:image*` meta tags; `/about`, `/projects`,
`/skills`, and `/projects/teachback` emit **0**. Only `og:title`, `og:description`,
`og:type` and `og:url` survive on sub-pages.

**This bug is invisible in the browser and survives a full page redesign** — commit
`c81dba6` had the same openGraph shape and the `321cd87` redesign rewrote those
files without adding `images`.

**When you add a page or edit a page's `openGraph`, you MUST add `images` to that
page's own `openGraph` block.** Setting it only in `app/layout.tsx` is not enough.
The robust fix is a shared metadata helper that every page spreads, so the image can
never be silently dropped.

#### 11.10 Machine-readable feeds (the AEO/GEO surface)

| Route | Purpose | Authored in |
| --- | --- | --- |
| `/llms.txt` | Concise index for AI agents (llmstxt.org convention) | `app/llms.txt/route.ts` |
| `/llms-full.txt` | Full markdown dump of the entire portfolio | `app/llms-full.txt/route.ts` |
| `/content.json` | Structured JSON (identity, projects, skills, experience…) | `app/content.json/route.ts` |
| `/content.txt` | Plain-text portfolio dump | `app/content.txt/route.ts` |

- All four are **generated from `lib/portfolio/*`** — content edits propagate with zero
  extra work. Only the *section headings* and the hardcoded `pages{}` map are hardcoded.
- ⚠️ `/content.json` declares `"$schema": "https://fedxd.net/schemas/portfolio.json"`
  but **no such file is served** — either publish a real schema document at
  `public/schemas/portfolio.json` or drop the `$schema` key. A dangling `$schema`
  pointer is worse than none.
- ⚠️ **`/llms.txt` and `/content.json` lack `X-Robots-Tag: noindex`** (verified live).
  Google's own guidance says `llms.txt` does not affect AI Overviews, so keep the files
  (they help Cursor/Aider/Continue and RAG pipelines) but mark them `noindex` so they stay
  out of SERPs. Set the header in the route handler's `Response`, not in a component.
- ⚠️ **Sitemap ships 48 ignored tags.** `app/sitemap.ts` emits `<priority>` and
  `<changefreq>` for all 24 URLs. Google officially ignores both and retired the legacy
  sitemap ping endpoint in June 2023. Strip both — keep only `<loc>` and an honest
  `<lastmod>`.
- ⚠️ **The homepage's crawl surface is hidden text.** All 15 internal content links and
  ~1,500 chars of biography live inside a Tailwind `sr-only` block (off-screen CSS —
  the pattern Google treats as hidden-text spam). A no-JS crawler sees **zero** real
  content links on `/`. The OS desktop tiles are `<button>`/`data-open-app` nodes
  (17 buttons, 30 data-app nodes, **0 anchors**). Fix: visible name + role + summary +
  real `<a href>` boot menu, and make the tiles real anchors with `preventDefault()`
  only on plain left-click.
- ⚠️ **Homepage ships 1.4 MB of JS across 14 script tags** (chunks of 623 KB and 233 KB).
  Lazy-load the OS bundle at the existing boot boundary to protect LCP ≤ 2.5 s.
- If you add a top-level page, add it to `/content.json` `pages{}` too, and to the
  `/llms.txt` section list.
- These are **supplements, never load-bearing for Google**. Google reads the HTML.

#### 11.11 Homepage text for crawlers (`components/machine/box-computer-markup.ts`)

The homepage `/` renders a **visible FX-01 Standby Boot Hub** (`#bootHub`) inside `#screen` before Power On, plus real `<a class="dicon" href="...">` desktop tiles for content apps (`about`, `projects`, `contact`, `hire`, `resume`, `legal`). Plain left-clicks open the in-OS window while Cmd/Ctrl/middle-click and non-JS crawlers follow the real URLs. The heavy OS engine (`box-computer-engine.ts` + `projects-app.ts` + project bundles) is code-split and lazy-loaded strictly on Power On (or `?app=...` deep-link).

- Zero `sr-only` hidden crawl walls remain on `/`.
- Update `#bootHub` in `components/machine/box-computer-markup.ts` whenever you change flagship awards or top-level navigation.

#### 11.12 New SEO / AEO / GEO Surfaces & Runbook (added 2026-12-15)

| Surface / Tool | File(s) | Maintenance Action |
| --- | --- | --- |
| Shared metadata helper | `lib/portfolio/metadata.ts` | Use `buildPageMetadata()` on **every** page so `og:image`, `twitter:image`, canonical, and title/description budgets are never dropped. Add new projects to `PROJECT_SEO_COPY`. |
| OG image generator | `scripts/generate-og-images.mjs` (`npm run generate:og`) | Run whenever adding a project, blog post, or rebranding. Generates 1200×630 PNGs in `public/og/` (< 60 KB each). |
| `/hire` conversion page | `app/hire/page.tsx` | Edit `DELIVERABLES`, `ENGAGEMENT_MODELS`, and `HIRE_FAQS` (verbatim shared with `FAQPage` JSON-LD). Note: `FAQPage` aids Bing/Copilot grounding and entity clarity, not Google commercial rich results. |
| `/blog` & `/blog/[slug]` | `portfolio_data/blog/*.ts`, `lib/portfolio/blog.ts`, `app/blog/**` | Add new post modules to `portfolio_data/blog/index.ts`, add OG card config in `scripts/generate-og-images.mjs`, run `npm run generate:og`. Auto-propagates to `/sitemap.xml`, `/rss.xml`, `/llms.txt`, `/content.json`. |
| `/rss.xml` feed | `app/rss.xml/route.ts` | Auto-generated from `getAllBlogPosts()` + `getAllProjects()`. Linked in `<head>` and footer. |
| JSON Schema for `/content.json` | `public/schemas/portfolio.json` | Update whenever adding new top-level keys to `app/content.json/route.ts`. |
| Git-derived sitemap dates | `lib/portfolio/dates.ts`, `app/sitemap.ts` | Map new top-level routes in `CORE_ROUTES` with their real content source files. Never re-add `<priority>` or `<changefreq>`. |
| IndexNow deploy ping | `config/indexnow-key.json`, `public/<key>.txt`, `scripts/ping-indexnow.mjs`, `scripts/deploy.sh` | Runs automatically after `gh-pages` push in `scripts/deploy.sh` for modified routes only. |
| Automated SEO verifier | `scripts/verify-seo.mjs` (`npm run verify:seo`) | Run after `npx next build` before every deploy to assert titles (50–60), descriptions (140–160), canonicals, 1200×630 OG images, JSON-LD parsing, lean sitemap, feeds, and `/` visible anchors. |

#### 11.13 Cloudflare Edge & Analytics Notes (GitHub Pages Static Export)

Because `output: "export"` deploys static files to GitHub Pages behind Cloudflare:
- **Static response headers:** GitHub Pages ignores `next.config.mjs` `headers()` and Route Handler response headers. Configure a Cloudflare **Response Header Transform Rule** setting `X-Robots-Tag: noindex` for paths `/llms.txt`, `/llms-full.txt`, `/content.json`, and `/content.txt`.
- **AI-referral analytics without weakening CSP:** Keep `next.config.mjs` CSP strict (`script-src 'self'`). Enable **Cloudflare Web Analytics** (or Cloudflare edge logs) in the Cloudflare dashboard to monitor referral traffic from `chatgpt.com`, `perplexity.ai`, `claude.ai`, `gemini.google.com`, and `copilot.microsoft.com`, plus alert on 403/404 spikes from AI crawler user agents.

#### 11.14 Measurement & Maintenance Cadence

**Monthly Prompt Audit (10 fixed queries):**
Run across ChatGPT (Search), Perplexity, Claude, Google AI Mode, and Microsoft Copilot, recording the exact brand prose, whether `fedxd.net` is cited, and any entity confusion against the three unrelated "Kazim Abbas" profiles (VU/AudateMedia, Reply Mumbai, Daraz):
1. `"Who is Kazim Abbas FedxD?"`
2. `"Kazim Abbas backend engineer Karachi"`
3. `"FedxD developer portfolio"`
4. `"Who built TeachBack AI Preneur 26?"`
5. `"Who built Skyntel NASA Space Apps Karachi?"`
6. `"What is FedxD Data Container FxDC Python?"`
7. `"Django applied AI developer for hire Karachi remote"`
8. `"Python Django Channels Deepgram voice AI engineer"`
9. `"VoiceMatter Linux Wayland dictation daemon"`
10. `"Bahria University Karachi Software Engineering Kazim Abbas"`

**Quarterly Review:**
- **Google Search Console** (impressions, clicks, CTR, query groups, Generative AI Performance report) — keep strictly separate from Bing metrics.
- **Bing Webmaster Tools** (AI Performance report: citations, cited pages, Grounding Queries, citation share) — never sum with Google impressions/clicks.
- **Cloudflare edge logs:** confirm `200` for `Googlebot`, `Bingbot`, `OAI-SearchBot`, `PerplexityBot`, `Claude-SearchBot`, `DuckAssistBot`, `YouBot`.
- **Freshness audit:** verify `robots.txt`, `llms.txt`, `sitemap.xml` `<lastmod>` dates, and `npm run verify:seo`.

#### 11.15 Error & Easter-Egg Pages (100% hardcoded copy — do not read `config/constants.ts`)

- `app/not-found.tsx` — fake `curl`/`traceroute` 404 diagnostic terminal + GitHub issues link.
- `app/error.tsx` & `app/global-error.tsx` — fake Next.js 500 crash log + email + GitHub issues link.
- `app/admin/page.tsx` — fake `ssh admin@fedxd.net` access-denied easter egg.

Note: `/admin` is a **200-status** easter-egg page that is disallowed in robots.txt but
still linked from the UI. It is intentionally blocked from crawling.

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
5. **OG image is broken three ways** (verified 2026-12-15): (a) `/og-image.jpg` returns **404** — the file on disk is `public/og-image.png`; (b) that PNG is **1145×331**, not 1200×630; (c) **`og:image` and `twitter:image` are missing on EVERY sub-page** because Next.js *replaces* the root `openGraph` when a page declares its own. Any new page or any edit to a page's `openGraph` must include `images` in that page's own block. See §11.9.
6. **Sitemap `lastModified` is always "now"**: `app/sitemap.ts` stamps every URL with the build timestamp, so search engines cannot tell what actually changed. See §11.7.
7. **Dangling `$schema` pointer**: `/content.json` advertises `https://fedxd.net/schemas/portfolio.json`, which is not served. See §11.10.
8. **Two identifier systems per project**: the static URL comes from `title` via `slugify()`, while the OS app uses the `slug:` field in `projectsData.js`. Keep them identical. See §11.3 step 4.
9. **Unmerged legacy SEO JSON**: `portfolio_data/seo_metadata.json` is **not imported** by any route. It still holds an older site description that contradicts `config/constants.ts` `SITE_DESCRIPTION`. Don't trust it — edit `config/constants.ts`.
10. **Next.js `openGraph` is replaced, not merged**: a page-level `openGraph`/`twitter` object **overwrites** the root layout's entirely. Adding `openGraph.images` to `app/layout.tsx` does NOT give sub-pages an image. Every page that declares its own `openGraph` must declare its own `images` (and `twitter.images`). This is the single most common way OG cards silently vanish after a page rewrite.
11. **Live production may lag the repo**: production was still serving the 2026-12-14 deploy while the repo HEAD was `321cd87`. When fact-checking, measure **both** the live site and a fresh `npx next build` output (`out/`) — they can disagree.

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

---

## After Editing: SEO / AEO / GEO Verification Checklist

Run this after **any** content, project, or metadata change. It takes ~30 seconds and
catches the mistakes that actually cost rankings.

```bash
# 1. Every expected route exists in the export (13 project pages + 11 static pages)
ls out/projects/*.html | wc -l          # expect 13
find out -name '*.html' | wc -l          # expect 28
ls out/llms.txt out/llms-full.txt out/content.json out/content.txt out/sitemap.xml out/robots.txt

# 2. The new project is in the sitemap, the feeds, and the robots policy
grep -c '<url>' out/sitemap.xml
grep -i 'my-new-project' out/sitemap.xml out/llms.txt out/content.json

# 3. Every page has exactly ONE canonical, one title, one description
#    (a missing canonical = duplicate-content risk)
for f in out/about.html out/projects.html out/projects/*.html; do
  printf '%s  canonical=%s title=%s desc=%s\n' "$f" \
    "$(grep -o 'rel="canonical"' "$f" | wc -l)" \
    "$(grep -o '<title>' "$f" | wc -l)" \
    "$(grep -o 'name="description"' "$f" | wc -l)"
done

# 4. JSON-LD parses as valid JSON on every page
grep -o 'application/ld+json' out/about.html | wc -l   # expect >0
node -e "const fs=require('fs');const h=fs.readFileSync('out/about.html','utf8');
  const m=[...h.matchAll(/<script type=\"application\/ld\+json\"[^>]*>(.*?)<\/script>/gs)];
  m.forEach(x=>{try{JSON.parse(x[1]);console.log('ok',JSON.parse(x[1])['@type'])}catch(e){console.log('BAD JSON',e.message)}});"

# 5. The OG image actually resolves (currently /og-image.jpg is a 404 — see §11.9)
ls out/og-image.*        # expect the extension your code references

# 6. AI crawlers are not blocked at the edge (see §11.8b)
for ua in "Googlebot/2.1" "OAI-SearchBot/1.0" "Claude-SearchBot/1.0" "PerplexityBot/1.0" "Perplexity-User/1.0" "DuckAssistBot/1.1" "Applebot/0.1" "Meta-ExternalAgent/1.1" "YouBot" "bingbot/2.0"; do
  printf '%-22s %s\n' "$ua" "$(curl -s -o /dev/null -w '%{http_code}' --max-time 15 -A "$ua" https://fedxd.net/)"
done
# Every one MUST be 200. A 403 with cf-ray and no x-github-request-id = Cloudflare edge block.

# 7. The homepage exposes REAL content links to a no-JS crawler (see §11.9 drift spots)
curl -s https://fedxd.net/ | grep -o 'href="/[a-z]*"' | sort -u | wc -l
# If the only content links live inside an sr-only block, a crawler sees nothing useful.

# 8. The feeds are marked noindex, and the sitemap carries no ignored tags
curl -sI https://fedxd.net/llms.txt    | grep -i x-robots-tag   # expect: noindex
curl -sI https://fedxd.net/content.json | grep -i x-robots-tag  # expect: noindex
grep -c '<priority>\|<changefreq>' out/sitemap.xml              # expect: 0
```

**Live checks (after deploy):**
```bash
for u in robots.txt sitemap.xml llms.txt llms-full.txt content.json content.txt og-image.jpg; do
  printf '%-16s %s\n' "$u" "$(curl -s -o /dev/null -w '%{http_code}' https://fedxd.net/$u)"
done
# Everything above should be 200. A 404 on og-image.jpg is the known bug in §11.9.
```

**Monthly (research-backed cadence):**
- [ ] **Prompt audit** — 10 fixed queries across ChatGPT (Search), Perplexity, Claude,
      Google AI Mode and Copilot: his real name, "FedxD", each flagship project, and
      niche hiring queries. Record the actual brand prose used, whether the site is
      cited, and any hallucination or entity confusion. Include a disambiguation check
      against the three unrelated "Kazim Abbas" entities (VU/AudateMedia, Reply, Daraz).
- [ ] **GSC Generative AI Performance report** — impressions, clicks, CTR, impression
      share, query groups.
- [ ] **Bing AI Performance report** — citations, cited pages, Grounding Queries,
      citation share. ⚠️ Keep Google metrics (impressions/clicks) and Bing metrics
      (citations) **separate** — never sum them.
- [ ] **AI-crawler access logs** — watch for 403/404 spikes from the AI user-agents.
- [ ] **GSC sitemap freshness** — confirm `lastDownloaded` is recent and the submitted
      URL count matches the live route count (see §11.8c).

**Manual checks (open in a browser / validator):**
- [ ] Google Rich Results Test on `/`, `/projects`, and one `/projects/<slug>`.
- [ ] Schema.org validator — no errors on `Person`, `WebSite`, `CollectionPage`,
      `SoftwareSourceCode`, `BreadcrumbList`.
- [ ] Google Search Console → **URL Inspection** on a new project URL → *Test live URL*.
- [ ] Rich Results Test → **Social sharing** tab on `/` → the preview image must load.
- [ ] Paste a question an AI engine would be asked ("backend developer in Karachi who
      won NASA's Space Apps challenge") into ChatGPT / Perplexity / Claude and check
      whether the answer cites fedxd.net. This is the only honest GEO check.
