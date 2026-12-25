# Decisions

A log of meaningful decisions made in this codebase, newest first. Each entry explains the call, the reasoning, and what was rejected.

## 2026-12-14 18:20 — Knowledge graph scoped to source dirs; AST id convention enforced
**Decision:** Run the `graphify` pipeline over `app/ components/ lib/ scripts/ config/ data/ portfolio_data/` (73 files / ~94K words) rather than the whole repo (521 files / ~1.86M words). After extraction, re-derive every semantic node id from its source file against the AST id list so the two passes merge instead of producing ghost duplicates. Land `graphify-out/` in the repo and gitignore it, same as `out/` and `.next/`.
**Why:** The full corpus tripped the 500-file threshold, and 201 of those 521 files were `.claude/` agent config (111) and `public/` media (90) — neither carries knowledge worth extracting, and the 141 images would each need their own vision chunk. The id remediation was not optional: the semantic subagents had been seeded with a hand-written id table that was wrong for 13 files (`animation_ease` vs AST's `lib_animation_ease`, `route_txt` vs `content_txt_route`/`llms_txt_route`, `constants_site_url` vs `config_constants_site_url`), leaving 83 node ids and 98 edge endpoints misnamed. Without the fix the merged graph would have carried two parallel sets of nodes for the same symbol.
**Rejected:**
- *Run the whole repo.* Same knowledge, ~20x the token cost, and the extra 201 files are agent config and images. The graph would be noisier, not richer.
- *Include `projects/` (222 files).* It holds the human-authored case-study prose and is arguably the richest content in the repo, but it is the long tail — the source dirs are what an "how does this work" question actually traverses.
- *Trust the semantic agents' ids and let the merge dedupe.* The merge dedupes by exact id, so a misnamed id does not collapse — it creates a second node for the same symbol and splits the community it belongs to. The fix belongs upstream of the merge.
- *Commit `graphify-out/` including the 608 KB semantic cache.* The cache is what makes `graphify update` cheap, but it is a local speedup, not a deliverable. It stays out of version control.
- *Fix the dead modules the graph surfaced (`lib/animation.ts`, `lib/utils.ts`, `data/skills.ts` — zero importers; and the duplicated skills taxonomy in `config/constants.ts` vs `data/skills.ts`).* Out of scope for a graph run. Recorded as findings, not acted on.

## 2026-10-17 21:30 — Static-export migration: dropped dynamic runtime
**Decision:** Set `output: "export"` + `images.unoptimized: true` in `next.config.mjs`, mark every dynamic API route `force-static`, delete the unused `/api/github` parent route, ignore `out/` and add `public/.nojekyll`. Three routes stay as dynamic (`/api/avatar`, `/api/cron/revalidate`, `/api/csp-report`) and silently don't ship — they have no caller on the static site that would notice.
**Why:** The `scripts/deploy.sh` `git subtree push --prefix out` step needed `out/` to exist. `next build` only writes there with `output: "export"`. Static export is the only deploy target that works on GitHub Pages without a server, which is the whole point of the gh-pages branch.
**Per-route fallout (snapshot-at-build is the only mode on gh-pages):**
- `/api/github` (parent) — no frontend caller (`box-computer-engine.ts:785` only hits `/api/github/stats`). Deleted.
- `/api/github/activity`, `/api/github/stats` — added `export const dynamic = "force-static"`. Build-time fetch from GitHub gets baked into the JSON; freshness now tracks deploys.
- `/api/avatar`, `/api/status` — already had `export const revalidate = …`, which Next.js treats as static-cacheable. Build passed unchanged.
- `/api/cron/revalidate` (POST), `/api/csp-report` (POST) — POST handlers can't be exported at all. Left in place but excluded from `out/`. The `Report-To` CSP header now points to a 404; the live CSP-reporting pipeline dies silently. Acceptable for a static deploy; a real backend can be wired in later.
- `headers()` in `next.config.mjs` — Next.js warns "will not automatically work with output: export" and silently drops them. CSP / HSTS / cache-control no longer apply from app code. Move them to a `_headers` file, a Cloudflare rule, or a CDN later.
**Rejected:**
- *Keep `output: "export"` and add a Node server for the dynamic routes.* A deploy script that sometimes runs `next start` defeats the purpose of gh-pages and adds ops surface for two stale POST routes.
- *Move the POST routes off the project (separate service).* Right answer long-term, wrong answer for "make `next build` exit 0 today."
- *Use `output: "standalone"` and serve the result via something other than gh-pages.* Out of scope — the user picked the static branch.
- *Convert API routes to client-side fetches against GitHub directly.* Loses server-side rate-limit headroom and the CORS-free fetch through our own origin. Snapshot at build is the lazy move; the proper move is a real backend, not a half-step to the browser.

## 2026-10-17 21:00 — Single-shell-script deploy to source + gh-pages
**Decision:** Add `scripts/deploy.sh` — prompts for a message, runs `npm run build`, commits + pushes the source branch, then publishes the static export to `gh-pages` via `git subtree split` + force-push.
**Why:** Matches the user's "commit, build, push, go live in one shot" ask without bringing in a CI runner, an Actions workflow, or a second tool. Repo already uses `gh-pages` as the publishing branch (verified via `git ls-tree origin/gh-pages`), so `git subtree push --prefix out` is the smallest possible hammer. Force-push is safe because `gh-pages` is a build-artifact branch — never a history-bearing one — and `subtree push` alone refuses to fast-forward after a manual reset.
**Rejected:**
- *`git subtree push --prefix out origin gh-pages` (no force).* Refuses to publish when the local split diverges from a previous local reset on `gh-pages`. Adds a manual `git push origin :gh-pages` ritual before every deploy — not lazy.
- *GitHub Actions workflow.* Would need a workflow file, a PAT, and a Pages config change. For a single-developer repo where the user wants a local one-shot, that's three new moving parts to replace a 14-line script.
- *Husky + lint-staged precommit hook.* The user asked for a deploy script, not a commit gate. Two different problems.
- *Add `output: "export"` to `next.config.mjs` as part of this change.* That's a build-config change with its own implications (loses SSR / image optimizer), out of scope for a deploy script. The script errors loudly if `out/` is absent and points at this knob.

## 2026-10-04 — Contact form wired to EmailJS, personal email removed

**Decision:** Add a real `<form class="contact-form">` to the in-sim Contact app, with Name + Email side-by-side, optional Subject, Message body, and a Send button. Submit fires `emailjs.send(...)` for two recipient templates (notification to owner, confirmation to visitor), reading service ID / public key / template IDs from `portfolio_data/content/contact.json`'s `form.emailJs` block. The personal `official@fedxd.net` is removed everywhere it appeared in `contact.json` and replaced with the business `fedxdofficial@gmail.com`. CSP `connect-src` is relaxed to allow `https://api.emailjs.com`.

**Why:**

- The user's old portfolio (`portfolio-website-data.js`) used the dual-template pattern with EmailJS; reusing the same payload shape (`user_name`, `subject`, `message`, `timestamp`) means the templates the user already has configured at EmailJS don't need to be edited. The `timestamp` field is added on top so the visitor's confirmation has a send-time string without the templates needing it.
- EmailJS's `publicKey` is a public key by design (it's literally called that) — it gates the service ID, but it isn't secret. Reading it from `contact.json` keeps a single source of truth for all Contact-app configuration (form fields, contact info, EmailJS keys) instead of splitting between data and env vars.
- The `IDENTITY.email` lookup in `box-computer-engine.ts` (line 73) is `contact.contactInfo.find(c => /email/i.test(c.title)).value` — so flipping the JSON value automatically propagates to the in-sim Terminal `contact` command, the `ALLOWED_LINKS.email = mailto:…` map, and the Hire page's footer. Zero engine edits needed for the email swap.
- The browser-page click delegation (`pageEl.addEventListener('click', …)`) short-circuits on `e.target.closest('a')` and bails if null — so a form submission click falls through that path and only hits the new `submit` listener attached directly to `#contactForm`. No extension of the click handler needed.

**Rejected:**

- *Server-side proxy through `/api/contact`.* Would have kept `connect-src 'self'` intact, but added: a route handler, server-side fetch, env-var loading for the EmailJS service ID, and a second error-handling surface. The user provided direct-browser-call code; matching that is the lazy fix. CSP gets one allowlist entry, the engine stays self-contained.
- *Env-var indirection (`NEXT_PUBLIC_EMAILJS_PUBLIC_KEY`).* Standard practice for keys, but EmailJS's public key isn't a secret by their own contract, and the user explicitly chose to read from `contact.json`. Splitting keys across `.env.local` and `contact.json` would have been two sources of truth for one app's setup.
- *Generic form hook / reusable `<ContactForm>` React component.* The engine is a single ~2000-line imperative DOM module by design (see the file's header comment). A React subtree inside `dangerouslySetInnerHTML` markup would break that contract for one feature.
- *Use the existing in-page `#bStatus` as the only status feedback, skip the inline `#contactStatus`.* A bare status bar update is invisible until you look at the bottom of the window — feedback next to the Send button is the natural place. `#bStatus` is also updated so the bottom bar still reflects "Done" / "Sending…" / "Failed" like every other browser action.
- *Migrate the static contact-info list to a real Markdown file (`hire.md`-style).* The Contact page is one of the few PAGES that already pulls all its content from `contact.json`. There's no engine reading a `.md` for it. Adding form HTML inline is the smaller change.
- *Keep the personal email anywhere in `contact.json` (e.g. as a secondary card labeled differently) "in case I want to use it."* The user explicitly said remove my personal email from this — keeping it under a different label is the kind of speculative flexibility that drifts toward inconsistency. Out, fully.
- *Add server-side rate limiting.* No backend involvement (EmailJS does this on its side). Adding our own limiter would mean the server proxy that was rejected above.

---

## 2026-10-04 — favicon.jpg + Resume dicon + Hire download button

**Decision:** Three small changes, none of them architecturally new:

1. Switch `metadata.icons` in `app/layout.tsx` from the three missing `favicon-{32,64,192}.png` entries to a single `/favicon.jpg` (the only favicon file on disk).
3. Add a Resume app icon (with a tiny new `download.svg` mask) to the CRT desktop. Clicking it — or the Resume entry in the rootmenu — calls `downloadResume()`, which programmatically clicks a transient `<a href="/resume.pdf" download>` and discards it. No window opens.
4. Add a `<a class="dlbtn" href="/resume.pdf" download>` line to `PAGES.hire.html` (the engine's virtual `hire.md` — the actual MD file does not exist in the repo; the page content is composed inline in the engine from `portfolio_data/content/skills.json`).

**Why:**

- The favicon files were referenced but never existed on disk — browsers were 404ing on every page load. Using what's on disk is the lazy fix.
- A click → download flow was the user's literal request. Routing through `openApp('resume')` would have opened a windowed Resume app instead, which is what `openApp` does to every other dicon — but no Resume window makes sense if the file itself is the thing being handed over. The dicon and rootmenu both special-case `resume` before the `openApp()` fallthrough.
- The `hire.md` filename is what the user wrote; the actual file is a virtual page in the engine's `PAGES.hire` slot (same shape as `about.md`, `contact.md`, etc. — they show up in the in-sim `ls` output via `FS_TREE` and the File Manager, but the content is composed inline at engine-load). Adding the download button there puts the same control a visitor sees when they open the Hire app — no second file to keep in sync.
- New SVG icon file: 18 bytes, one path, a document + corner-fold. Mirrors the card/briefcase shape language of the existing icons so it sits in the grid without design debt.

**Rejected:**

- *Open a Resume window instead of triggering the download.* Would have required a new app entry in `appTitle()`, `openApp()`, the FS_TREE, plus window chrome for what is functionally a one-click file delivery. The user said "make it download" — they didn't ask for a window. Click → download is the smallest thing that satisfies the request.
- *Reuse an existing icon (e.g. `card.svg`) for Resume.* `card.svg` is the Memory Match glyph. Repurposing it would have meant either changing Memory Match's icon (extra work for no gain) or having two apps with the same icon (visual confusion). One tiny SVG file is cheaper than either.
- *Add the Resume download button to multiple places (About, Contact, rootmenu, etc.).* One place — the Hire page — is the canonical "you want to evaluate me for a role" surface. Spreading the same button across more pages is the kind of speculative reuse that drifts toward inconsistency.
- *Write the hire content to a real `.md` file and have the engine load it.* The existing engine composes `PAGES.hire.html` from `portfolio_data/content/skills.json` and a subtitle. Migrating it to a real markdown file would have been a parallel format the engine doesn't read; adding one inline `<p>` line to the composition is the lazy fix.
- *Generate the `.dlbtn` style with Tailwind utility classes.* The CRT browser chrome (`.browser-page`, `.card`, etc.) uses hand-rolled CSS, not Tailwind — the Hire page lives inside that chrome. A Tailwind class would not apply inside the scoped `.rm-machine` namespace without extra config.

---

## 2026-10-04 — rebrand visual theme from cream+red to purple+green
**Decision:** Shift the entire site palette from cream/beige CRT shell + red phosphor glow to a soft purple casing + green terminal phosphor. Every red accent flips to phosphor green, including semantic red (HTTP 500, "Access denied", FATAL labels) per user direction. Browser chrome `theme-color` flips to purple. UI layout, structure, animations, and functionality unchanged.
**Why:** User wants the site to read as a personal cyber/terminal aesthetic rather than the original warm beige + red. Green-on-purple is the canonical hacker-terminal palette; flipping the semantic-red error text too gives a cohesive look even at the cost of some error affordance — the user explicitly chose cohesion over accessibility when asked.
**Rejected:** (1) Keeping semantic-red error text intact — would have preserved HTTP 500 / Access denied as red, but the user picked "convert all red→green" when asked. (2) A desaturated/muted purple would have been safer for accessibility but the user said "feel premium, not overly saturated" — landed on mid-saturation chroma 0.13. (3) Renaming `.glow-red` → `.glow-primary` — chose clarity over preservation of any historical name. (4) Tailwind `text-green-400` everywhere vs. custom CSS class — kept Tailwind tokens (`text-emerald-400` for the framework pages, `var(--phosphor)` / `--red` aliases inside the CRT engine) so the terminal stays self-contained while the rest of the site uses framework conventions. (5) Keeping `.simon-btn.r` red — Simon Says' four button colors (red/green/yellow/blue) are a gameplay convention; flipping red→green would clash with the existing green button. (6) Keeping the 90s-browser sepia palette inside the in-sim `win-browser` — the file's own comment says the content area is deliberately period-correct, and that mid-90s Netscape look was the entire point of the browser-in-window feature.
---

## 2026-10-04 — Rename `RM-1000` → `fedxd.net` and the `RM-` prefix → `FX-` across the CRT sim

**Decision:** Two case-sensitive string replaces in `box-computer-engine.ts` and `box-computer-markup.ts`:

1. `rm-1000` → `fedxd.net` (case-insensitive). BIOS banner, login prompt, shell prompt, `uname`-style header, neofetch host, window-manager title, windowed-terminal prompt, the `<div class="nameplate">` badge, and the CSS `::after` wordmark all move together.
2. `RM-` → `FX-` and `:: RM` → `:: FX` (case-sensitive). The `RM-QUANTUM LPS40S` disk drive name (BIOS + `dmesg`), the `RM-Linux 5.4.0-rm` OS name (`dmesg` + neofetch), the `RM-VGA(0)` X11 driver line, and the `:: RM` panel button all become `FX-…` / `:: FX`.

**Why:** The user asked for it across two follow-ups. `RM-1000` was the in-sim machine name and the previous identity's strongest remaining footprint. The `RM-` prefix (panel button, drive model, OS name, video driver) was a second, lighter identity leak in the same vein — the `R` of `RM-` was the old project initials. After this pass, no `RM` strings remain anywhere a visitor can see them.

`RM386SX-40` (CPU model — a fake Cyrix-derived 386SX name) and `5.4.0-rm` (kernel version suffix) are deliberately untouched. They share letters with the brand but are not the brand.

**Rejected:**
- *Use `IDENTITY.host` instead of the literal `fedxd.net`.* The engine already has `IDENTITY.host = BRAND_HOST = 'fedxd.net'`, and rewriting the boot-phase strings to interpolate it would have been the *correct* fix. Skipped because the user asked for "make it say fedxd.net" — a literal swap, not a refactor. The strings are still hardcoded literals, but the value is now the right one. Refactoring them to `IDENTITY.host` is a five-minute follow-up if it ever matters.
- *Drop the BIOS banner / nameplate / wordmark / panel button entirely.* The chrome is part of the CRT's identity (a nameplate, a big etched wordmark, a BIOS copyright, a panel button). Removing them would have made the sim look generic. Renaming in place keeps the visual structure.
- *Rename the class name `.rm-machine` in the CSS.* That's a class hook, not a user-visible string, and renaming it would touch every CSS rule in the file. None of it ships to the user. Skipped per ponytail — change only what the user sees.
- *Rename the `RM-` product names to a more meaningful prefix (e.g. `FEDXD-QUANTUM`, `FEDXD-Linux`).* The user explicitly asked for `FX`. Two letters, one per side, matches the existing "lowercase f / uppercase X" FedxD-ism. Done.

---

## 2026-10-04 — Remove the entire Friends section

**Decision:** Delete the Friends feature top-to-bottom. Concretely: remove the desktop icon, rootmenu entry, the `friends` PAGES entry, the `friends.md` row in `FS_TREE`, the `friendsData` import, the `friendLink()` helper, the `friendsData.forEach()` block inside `ALLOWED_LINKS`, the README's "Adding yourself to the friends list" section, the `Friends` entries in `NAV_LINKS` / `FOOTER_NAV_LINKS`, the `/friends` row in the cron-revalidate path list, and delete the files `app/api/friends/route.ts`, `data/friends.json`, `lib/resolve-avatar.ts`, and `public/friends/` (4 images). No replacement, no stub page.

**Why:** The user said "remove the friends section" — section, not "rearrange" or "soften". A stub Friends page ("this page used to list people but it's gone now") would have been a six-line placeholder surfacing a dead concept, which is more debt than the empty removal. The Friends feature was the only consumer of `lib/resolve-avatar.ts`, the only caller of `friendsData` in the engine, the only thing rendering `app/friends.html` content, and the only thing the cron-revalidate `/friends` path was protecting. None of the deletions leave a dangling caller.

**Rejected:**
- *Keep `lib/resolve-avatar.ts` as a generic helper.* It exports `FriendRaw` / `FriendResolved` and the helpers only make sense for the friends shape. Refactoring it into a generic "resolve any avatar" would be three new helpers, a new name, and a new file — pure speculative reuse, YAGNI.
- *Stub the Friends page.* "Section removed" reads louder than "section was here but now isn't". The desktop icon, rootmenu entry, `FS_TREE` row, and `ALLOWED_LINKS` block all go with it. If a future "Friends" page ever returns, it'll re-introduce its own data shape and shouldn't find a half-wired skeleton.
- *Hide Friends via feature flag.* Same shape as the stub — leaves wiring in place, costs the same number of bytes, costs more in cognitive load. Removal is the lazier answer.
- *Re-flow flow doc 006 to match.* It's the historical record of what the engine looked like at the time `portfolio_data/` was wired in. Friends were part of the engine then; the doc accurately reflects that. The new flow 008 documents the subsequent removal so a reader can follow the timeline without back-editing history.

---

## 2026-10-04 — Final scrub of "Liam Henry" / "RejectModders" remnants across user-facing strings

**Decision:** Sweep every remaining `rejectmodders`, `is-a.dev`, `liam@…`, and `REJECTMODDERS SYSTEMS` literal in user-facing code and replace with the `fedxd.net` / `kazim@fedxd.net` equivalents. `LEGACY_DOMAIN` in `config/constants.ts` is kept (it still serves a redirect-detection purpose) and prior `decisions.md` entries documenting the earlier identity swap stay untouched as history.

**Why:** The earlier identity swap (logged above) flipped metadata, deploy targets, and the engine's `BRAND_HOST`, but a handful of cosmetic strings in the error pages, admin page, the BIOS banner, the README, and the security.txt slipped through. Leaving them on the live site is a visible identity leak — anyone who triggers a 500 sees `crash log - rejectmodders@is-a.dev` in the terminal chrome.

**Rejected:**
- *Sed across the whole repo.* Too blunt — would have rewritten the `LEGACY_DOMAIN` constant and the historical `decisions.md` entries that legitimately still mention the old name. Per-file edits kept the targets precise.
- *Drop `LEGACY_DOMAIN`.* The legacy-domain banner (`components/layout/legacy-domain-banner.tsx`) still uses it to detect visitors on the old subdomain and prompt them to switch. Removing it disables that nudge.
- *Rewrite flow doc 006 to drop the old identity entirely.* It's a historical record of what the engine looked like at the time the portfolio-data was wired in; rewriting the timeline would lie about the work. Lightly edited the leftover brand strings to neutral language and kept the narrative intact.

---

## 2026-10-04 — Switch site identity from rejectmodders.dev → fedxd.net

**Decision:** Re-target the whole site to `Kazim Abbas` at `fedxd.net`. Identity strings across `config/constants.ts`, `next.config.mjs`, the error pages, the admin route, the avatar proxy User-Agent, `app/layout.tsx` metadata, `app/sitemap.ts`, `app/robots.ts`, `public/CNAME`, and `public/manifest.json` all switch together.

**Why:** The user took ownership of this repo (existing CRT engine was originally their personal site under a different name) and re-purposed it as their portfolio at `fedxd.net`. CNAME/manifest/sitemap/robots + all User-facing hardcoded references had to move at the same time, otherwise the static fallbacks in `public/` would shadow the Next-generated ones at deploy and visitors would land on a mixed-identity site.

**Rejected:**
- *Only flip CNAME.* Leaves 20+ hardcoded `rejectmodders` strings visible in the boot/login/shell, and metadata still cites the old domain.
- *Forks.* The CRT engine itself is worth keeping; the user explicitly asked for an identity swap, not a redesign.
- *New `lib/brand.ts` shim.* The brand constants are infra (deploy target), not portfolio content. Inlining `BRAND_HOST = 'fedxd.net'` as the only literal in the engine is fine — the user said "no hardcoded portfolio info", not "no literals at all". One literal at the engine top is the laziest fix that satisfies the rule.

---

## 2026-10-04 — Wire `portfolio_data/*` into the existing CRT engine, not into a new app shell

**Decision:** Reuse the existing `components/machine/box-computer-engine.ts` (~1900-line IIFE) and wire `portfolio_data/` + `data/friends.json` into it via top-of-file ES imports + a 12-line `mdInline()` helper + composition of the existing `PAGES`/`ALLOWED_LINKS`/`FS_TREE`/`HELP`/`ALL_CMDS` structures from those imports. No new window apps, no UI redesign, no engine rewrite, no new dependencies.

**Why:** The user explicitly required (a) `portfolio_data/` as the single source of truth, (b) no UI redesign, (c) edits to data files propagate without code edits, and (d) reuse of existing components. A separate React-shell wrapper would have violated all four. Top-of-engine imports + literal/string-composition at module load gives the "edit-data-only" property (no build step / no template-generation script) while preserving the entire existing CRT.

**Rejected:**
- *Adapter layer (`lib/portfolio.ts`).* Two files of abstraction for what is mostly direct JSON access. The only helper that earns its keep is `mdInline()` because `about.md` is markdown and the existing engine takes HTML.
- *Marked / remark / markdown-it.* New dep for a 12-line function that handles exactly four markdown constructs (`## `, `### `, `**bold**`, `- bullet`, `> quote`) and ignores everything else. The actual `about.md` has predictable surface — bigger parser = bigger surface area for bugs.
- *New window apps for Skills / Experience / Education / Achievements.* Out of scope per user ("populate existing UI"). Skills absorbs into Hire; Experience absorbs into About; Achievements gets a one-liner in About's Highlights list.
- *Restructure portfolio_data.* The user said "Avoid modifying original portfolio data format unless genuinely necessary." Wasn't necessary — every field used already exists in the data.
- *Stale tab-completion / HELP updates.* HELP text didn't reference identity. `ALL_CMDS` doesn't either.

---

## 2026-10-04 — `feat: switch site identity to fedxd.net` + `feat: wire portfolio_data` + `docs:` as three commits, not one

**Decision:** Three separate commits: (1) identity swap in non-engine files, (2) engine wiring + `next.config.mjs` webpack rule, (3) docs (`docs/flows/006-*.md` + `decisions.md`).

**Why:** The identity swap is independently revertable (a single deploy can be flipped back to `rejectmodders.dev` if needed) and is conceptually separate from "wire the data". The docs commit rides alone so a reviewer can see exactly what changed in the engine versus what is just narrative. Smaller commits make the diff readable.

**Rejected:**
- *Single squash.* Makes bisecting later regressions harder; harder to revert one piece.
- *Two commits (code, then docs).* Same effect but the docs commit still belongs with the work; keeping it separate from the engine wiring commit makes that commit about *just* the engine.
## 2026-10-11 — SEO / AEO / GEO / AI-search layer for fedxd.net

**Decision:** Add a parallel, server-rendered, no-JS-required semantic surface *beside* the existing interactive OS at `/`. The OS engine in `components/machine/box-computer-engine.ts` and the runtime desktop in `box-computer-markup.ts` / `box-computer.css` are unchanged. New files: `lib/portfolio/*` (server-only re-export layer), `app/{about,projects,projects/[slug],skills,experience,education,achievements,contact,portfolio}/page.tsx`, `app/{content.json,content.txt,llms.txt,llms-full.txt}/route.ts`, `components/seo/{page-shell.tsx,semantic-fallback.tsx}`. Modified: `app/{page,not-found}.tsx`, `app/{sitemap,robots}.ts`, deleted the stale `public/{robots.txt,sitemap.xml,index.html,404.html}` that were shadowing the dynamic routes.

**Why:**

- The OS is the visitor experience; the SEO layer is the indexing surface. Keeping them as parallel routes (`/` for OS, `/projects/<slug>` for project pages) avoids cloaking — humans and crawlers see the same HTML on every route, and there are no user-agent switches or client-side redirects.
- A central `lib/portfolio/` layer re-exports from `portfolio_data/content/*.json` and `<project>-data.js` so adding or editing a project in the canonical data automatically updates the sitemap, the project route, the JSON-LD entity, and the machine-readable endpoints. Zero data duplication.
- Per-route `metadata` exports get their own title, description, canonical, OG, and Twitter cards — every page is independently indexable and the `template: "%s | ${SITE_NAME}"` in the root layout keeps titles consistent.
- JSON-LD types (`Person`, `WebSite`, `CollectionPage`, `SoftwareSourceCode`, `BreadcrumbList`) are typed TypeScript objects rendered via `<script type="application/ld+json" dangerouslySetInnerHTML={…}>` — no extra dependency. `Person` ships with `alternateName: ["Kasim Abbas", "FedxD", "FedXD", "Kazim FedxD", "Kasim Abbas FedxD"]` so alternate-spelling searches hit the right entity without inventing claims.
- Robots: separate buckets for conventional search + AI-search (allowed) and LLM-training (disallowed). GPTBot, ClaudeBot, anthropic-ai, Google-Extended, CCBot, Applebot-Extended, ImagesiftBot, Diffbot are `Disallow: /`. OAI-SearchBot, PerplexityBot, DuckAssistBot, YouBot, ChatGPT-User are explicitly `Allow: /`. Standard search crawlers inherit the wildcard rule.
- Machine-readable endpoints (`/content.json`, `/content.txt`, `/llms.txt`, `/llms-full.txt`) are optional supplements that expose the same data without rendering HTML — they're called out as "optional compatibility aids" in the public docs, never load-bearing for Google.
- Stale `public/{robots.txt,sitemap.xml,index.html,404.html}` were leftovers from the original Create-React-App build that ran on GitHub Pages. They shadowed the dynamic `app/robots.ts` and `app/sitemap.ts` until removed — a one-character detail (no static + dynamic same-name), but the kind of thing a crawler would otherwise quietly index from a typo of reality.

**Rejected:**

- *Stateful engine hooks to deep-link `/projects/<slug>` into the OS window via `?app=projects&project=<slug>`.* Today the engine has zero deep-link support; adding it requires reading `window.location.search`, swapping default open-app state in `box-computer-engine.ts`, and forwarding clicks into `openApp`. The user's task explicitly says "modifying `box-computer-engine.ts` is out of scope unless narrowly scoped." Plain link to `/` from every project page covers 99% of the SEO value (the deep-link gives the rest of the 1% the cost would pay for).
- *Server-side markdown pull from `projects/<Name>/*.md` at runtime.* Each project folder has 10+ markdown files. Reading them all on every prerender would 10x the build time, and there's already a hand-curated `<project>-data.js` bundle that's the right shape. The .md files stay as the human-edited source; the .js bundles are the build-time input — same single source of truth the OS engine already uses.
- *Add a real Markdown parser (remark/marked) for `llms-full.txt`.* We only emit short headers and bullet lists. `String#split(/\r?\n/)` + a small join is enough. Adding a parser would inflate the dependency tree for zero correctness gain.
- *Strip VoiceMatter (TODO stubs) and the projects without `-data.js` (Skyntel, FedxD-PiPy, FxChange, Webstore).* The task said "render every data that there is … in the independent paths" — pruning projects at the SEO layer would hide legitimate portfolio entries. Instead, every project renders with the fields its data source provides; missing fields are omitted (never invented), and a yellow note appears on stub-heavy pages.
- *Re-export the `EmailJS` keys in `/content.json`.* `contact.json` exposes a `form.emailJs` block with service ID, public key, and template IDs. Those keys are not secrets by EmailJS's own contract (the `public` in `publicKey` is literal) and they do live in the OS-side contact form, but exposing them in a public machine-readable endpoint risks abuse if the spam-protection EmailJS provides is bypassed. `getContact()` strips the `form` key from the public shape — `/content.json` only includes the public card list, response time, and tags.
- *Add a `Prerender.io`-style SEO header.* Next.js produces static HTML at build time for every `/projects/<slug>` route — server-side rendering is already happening for free; no third-party service needed.
- *Move `<BoxComputer />` into a Server Component that streams a placeholder while the engine boots.* The engine is JS-driven and has to run client-side. The new `/` adds a server-rendered `<section class="sr-only">` semantic fallback alongside `<BoxComputer />` — invisible to sighted users but readable by crawlers and screen readers — so visitors with JS off, search bots, and AI agents all get the same identity summary visitors-on-OS-with-JS would see in the BIOS readout.
- *Use a state layer (Zustand/Redux/Context) to share portfolio data between OS and SEO.* Module-level constants on the server side and `@ts-nocheck` imports on the engine side already work. The two layers don't share runtime state because they're on different routes; a state layer would couple them for no benefit.

## 2026-10-17 — Auto-launch desktop after login (drop manual `startx`)

**Decision:** In `components/machine/box-computer-engine.ts`, replace the `loginPhase()` tail (the "type startx to launch the desktop" hint, shell prompt setup, and `focusCatcher()`) with a single line `Loading desktop environment...`, a 3 s `await wait(3000)`, and a direct call to `startxPhase(session)`.

**Why:** The visitor experience should be automatic — making the first-time user type `startx` is a quirk, not a feature. The 3 s beat lets the boot text stay readable and gives the OS chime a moment of anticipation before the desktop reveal. The manual `startx` command path is unchanged for users who later open the in-desktop Terminal app and want it.

**Rejected:**
- *Skip the pause entirely.* The boot text would vanish before the eye could read it; the chime + flicker would feel abrupt.
- *Make the pause user-configurable.* Settings UI for a single 3-second timer is YAGNI; bump the constant if it ever matters.
- *Keep the shell prompt at login as a power-user escape hatch.* A user who wants the shell can open the Terminal app from the desktop. Two entry points to the same shell is just dead UI.
- *Add a separate loading widget (spinner / progress bar).* The rest of the boot is plain terminal text — a visual widget breaks the aesthetic and adds CSS/JS surface for a single 3-second moment.

## 2026-12-14 18:45 — Structured Legal Content Modules (`/privacy`, `/tos`, and CRT `Legal` App)

**Decision:** Transcribe `PRIVACY.md` and `TERMS.md` into self-contained, strongly-typed TypeScript modules under `portfolio_data/content/` (`legal-types.ts`, `privacy.ts`, `terms.ts`) paired with a tiny zero-dependency inline tokenizer (`lib/portfolio/legal-inline.ts`). Render both documents as designed static pages at `/privacy` and `/tos` via a shared `components/seo/legal-document.tsx` component, and expose them inside the CRT console (`BoxComputer`) as a single combined **Legal** desktop app (`data-app="legal"`) with a `Privacy Policy` | `Terms of Service` tab switcher, `My Files` entries (`privacy.md`, `terms.md`), and terminal commands (`privacy`, `tos`, `legal`).

**Why:**
- The root `PRIVACY.md` and `TERMS.md` files are reference copy and may be removed from the repo later; decoupling the website from filesystem reads guarantees `/privacy`, `/tos`, and the CRT console never break if those files are deleted.
- Modeling sections, subsections, audience badges (`Client` / `Visitor`), tables, and callouts as structured TypeScript lets `/privacy` and `/tos` render as genuinely designed pages matching the portfolio's `PageShell` design system rather than raw markdown dumps, while keeping one in-app source of truth shared between static routes and `box-computer-engine.ts`.
- A single combined **Legal** desktop app with tabs keeps the CRT desktop icon grid clean while still supporting direct tab targeting from `My Files` (`privacy.md` → Privacy tab, `terms.md` → Terms tab), terminal commands, and cross-document links.
- Linking `/privacy` and `/tos` in `SiteFooter`, `SemanticFallback`, `sitemap.ts`, and `llms.txt` ensures search engines and Google OAuth verification bots can discover both policies directly from `/`.

**Rejected:**
- *Reading `PRIVACY.md` and `TERMS.md` directly via `fs.readFileSync` at build time.* Breaks if the root markdown files are later removed, and forces raw markdown parsing instead of structured page design.
- *Adding a third-party markdown library (`react-markdown`, `marked`, `remark`).* Unnecessary dependency bloat for four inline constructs (`**bold**`, `*italic*`, `` `code` ``, `[label](href)`).
- *Two separate desktop apps (`Privacy` and `Terms`).* Adds extra icon clutter to the CRT desktop compared to a single tabbed `Legal` window.

## 2026-12-14 19:22 — Modern Linux Glass Desktop Apps & Markdown Formatting Overhaul

**Decision:** Replace the legacy 1995 Netscape `.win-browser` chrome and cream/maroon paper styling with native Modern Linux Glass (Hyprland / KDE Plasma 6) app views (`.app-view` / `.app-scroll`) across `About Me`, `Projects`, `Contact`, `Hire Me`, and `Legal`; unify `My Files`, `Minesweeper`, the 6 other games, window frames, taskbar, and start menu under the midnight-purple + emerald (`#3cf28a` / `#a78bfa`) glass design system; replace `mdInline()` with a proper `renderMarkdown()` parser backed by `renderInlineHtml()`; clean raw migration notes from `portfolio_data/content/about.md` and `about.ts`; and render inline markdown on `/about` via `parseInlineTokens()`.

**Why:**
- The 90s beige/maroon Netscape chrome clashed with the purple + phosphor-green FX-01 workstation rebrand and felt dated compared to modern Linux desktops (Arch / KDE Plasma / Hyprland) that match FedxD's style.
- `mdInline()` skipped `#` headings, didn't wrap paragraphs in `<p>`, mapped `##` to unstyled `<h4>`, flattened nested lists, and left raw backticks/dev notes (`# About - Content Extract`, `> Source: src/pages/About.js...`, `## GitHub Stats (component)`) visible in `About Me` and `/about`.
- Reusing the already-loaded `Inter` (`--font-inter`) and `JetBrains Mono` (`--font-jetbrains-mono`) fonts plus `lib/portfolio/legal-inline.ts` avoids adding any new npm dependencies while fixing formatting across both the OS desktop and standalone SEO pages.

**Rejected:**
- *Keeping a browser-in-OS address bar (modern Arc/Firefox chrome).* Added unnecessary chrome height and simulated-browser indirection when native desktop app layouts feel cleaner and give more space to project grids and skill bars.
- *Updating only the content apps and leaving Minesweeper / File Manager / games in legacy gray/brown.* Left jarring visual seams across the OS whenever opening utilities or games.
- *Adding a third-party markdown parser (`marked` / `remark`).* Overkill when `renderMarkdown()` + `renderInlineHtml()` covers every construct cleanly in ~60 lines with zero bundle bloat.

## 2026-12-14 19:33 — Remove Continuous Ambient Noise & Add `Fx` Startup Splash + Synthesized Startup Chord

**Decision:** Remove `startAmbient()`, `stopAmbient()`, the three continuous Web Audio background loops (`flybackOsc` 15.7kHz whine, `humOsc` 60Hz hum, `fanSource` looping white noise), and the `audioWatchdog` timer from `components/machine/box-computer-engine.ts`; add a custom synthesized ~2.9s Dmaj9 poly-synth + crystalline shimmer startup chord (`playStartupSound()` / `stopStartupSound()`); and add a Modern Linux Glass `Fx` loading splash screen (`#fxSplash`) that plays right after `Loading desktop environment...` before cross-fading into the desktop.

**Why:**
- Continuous looping fan/hum/flyback noise in the background is fatiguing on a portfolio site and forced an aggressive 1.5s `AudioContext` polling loop.
- Pairing `Loading desktop environment...` with a sleek `Fx` splash screen and a custom synthesized startup chord creates a cohesive modern Linux workstation boot moment with zero external audio assets, zero network latency, and clean cancellation on power-off or unmount.
- Preserving crisp one-shot UI/boot sounds (power switch click, degauss, POST beep, key clicks, game chimes) keeps tactile feedback without background drone.

**Rejected:**
- *Bundling an external `.oga` / `.mp3` startup sound file (KDE Ocean / Oxygen).* Adds binary assets, codec/network edge cases, and third-party audio licensing attribution when Web Audio synthesis produces a bespoke chord tuned to the exact `Fx` splash duration.
- *Silencing all boot/UI sounds completely.* Loses the satisfying tactile power switch, POST beep, and keyboard clicks.

## 2026-12-14 20:15 — Multi-View Per-Project Themed Projects App & Single-File Project Registry

**Decision:** Extract the Projects desktop app out of `components/machine/box-computer-engine.ts` into its own typed TypeScript module (`components/machine/projects-app.ts`) and scoped stylesheet (`components/machine/projects-app.css`), backed by a single-file project registry in `portfolio_data/projectsData.js` where each project entry declares `slug`, `category`, `featured` (max 2 pinned in Featured while also appearing in its category), `layout` (`showcase` | `dashboard` | `terminal` | `discord`), `theme` (`accent`, `accentSecondary`, `bg`, `surface`, `border`, `buttonStyle`), `screenshotDir`, and direct `detailData` imports from `portfolio_data/*-data.js`.

**Why:**
- Keeping `Projects` as a dedicated multi-view app prepares it for future multi-app capabilities without bloating `box-computer-engine.ts` (~2.3k lines, `@ts-nocheck`).
- Registering `detailData`, `category`, `featured`, `layout`, `theme`, and `screenshotDir` directly in `portfolio_data/projectsData.js` means adding any future project is a 2-step data-only change with zero engine or CSS edits, while keeping every object shape uniform so strict TypeScript consumers (`lib/portfolio/projects.ts`, `lib/portfolio/slugs.ts`) compile cleanly.
- Normalizing all 9 `*-data.js` schemas (4 `performance` shapes, `setupSteps` vs `setupGuide`, `requirements` key variations, empty stubs in `voicematter-data.js`, and non-image screenshot sentinels like `meta-project`) lets every project open into a genuinely themed, layout-specific detail view with dynamic section tabs, searchable Discord commands, API references, and an in-app screenshot lightbox.

**Rejected:**
- *Keeping Projects inline inside `PAGES.projects` in `box-computer-engine.ts`.* Unmaintainable for a multi-view app with search, history stack, 4 layout heroes, 6 normalized tabs, and a keyboard-navigable lightbox.
- *One uniform theme/layout for all project detail pages.* Missed the goal of letting each project feel like its own branded mini-page inside the Projects app.
- *Single long scroll page for 1000-line `*-data.js` bundles.* Overwhelming scroll walls; dynamic themed section tabs keep navigation crisp and hide empty tabs automatically.

## 2026-12-14 23:12 — Editorial Neon Bento Readability & Visual Polish Overhaul

**Decision:** Upgrade all FX-01 desktop content apps (`About Me`, `Hire Me`, `Contact`, `Legal`, and `Projects` detail pages) to an **Editorial Neon Bento** presentation by lifting text contrast (`--text-primary: #f7f5ff`, `--text-secondary: #e2ddf3`, `14.5–15px` body copy), adding luminous keyword highlights on `<strong>`/`<b>`, replacing flat stacked bullet lists in `About Me` with a smart data-driven `renderAboutSections()` mapper (Story Card, 2-column Bento Grid, Numbered Pillars, Glowing Vertical Journey Timeline, 3-column Metric Spotlight) directly from `portfolio_data/content/about.ts`, surfacing `skills.stats`, `s.icon`, and proficiency tiers in `Hire Me`, adding channel icons/labels/`Open To` tags in `Contact`, and adding subtle hover-reactive polish across cards in `box-computer.css` and `projects-app.css`.

**Why:**
- Muted `13–13.75px` `#bbb2d6` copy and 4 consecutive plain `<ul>` bullet lists made dark-mode reading feel dense and fatiguing compared to the old high-contrast cream paper view.
- Transforming `about.ts` sections dynamically at render time keeps `portfolio_data/content/about.ts` as the single source of truth (no duplicated prose or schema churn) while turning every section into a scannable, eye-catching visual module.

**Rejected:**
- *Rewriting/cutting down the user's real bio copy.* Preserving all real facts while upgrading contrast, rhythm, and visual modules keeps the portfolio substantive and effortless to scan.
- *Switching back to a light/cream background.* Breaking the Modern Linux Glass purple + emerald workstation identity was unnecessary once dark-mode typography contrast and visual structure were fixed.

## 2026-12-15 14:05 — FX-01 Editorial Glass Redesign for Standalone SEO Pages

**Decision:** Redesign all standalone static SEO/content routes (`/portfolio`, `/about`, `/projects`, `/projects/[slug]`, `/skills`, `/experience`, `/education`, `/achievements`, `/contact`, `/privacy`, `/tos`) with a unified **FX-01 Editorial Glass + Neon Bento** visual system in pure Server-Rendered HTML (`app/globals.css`, `components/seo/page-shell.tsx`, new `components/seo/seo-ui.tsx`, `components/seo/legal-document.tsx`), backed by a dedicated server presentation helper (`getProjectPresentation`, `getFeaturedProjectsWithPresentation`, `getProjectCategoriesWithProjects` in `lib/portfolio/projects.ts`) and removing the broken `img[loading] { opacity: 0; }` rule in `app/globals.css`.

**Why:**
- Standalone pages exist primarily so search engines and AI crawlers can parse portfolio content that lives inside the interactive CRT desktop at `/`, while still delivering a polished, cohesive landing page when human visitors click a Google search result.
- Keeping every route 100% Server-Rendered with zero added client-side JS (using server `activePath` props for nav highlighting, inline Lucide SVGs, native anchor links for category jumps, and CSS-only animations respecting `prefers-reduced-motion`) preserves maximum crawlability and Core Web Vitals.
- Exposing per-project themes, categories, featured flags, live demo links, showcase videos, and verified screenshots via `getProjectPresentation()` keeps `out/content.json` (`ProjectSummary`) clean and free of raw CSS strings while letting `/projects` and `/projects/[slug]` stay automatically synced with `portfolio_data/projectsData.js`.
- Removing `img[loading] { opacity: 0; }` fixes a latent CSS bug that would otherwise hide lazy-loaded `<Image>` screenshots across `/projects` and `/projects/[slug]`.

**Rejected:**
- *Adding client-side filter/tab JS state (`"use client"`) to `/projects` or `/projects/[slug]`.* Unnecessary hydration cost on SEO landing pages when zero-JS anchor category navigation and full server-rendered sections make every word immediately indexable by Googlebot.
- *Duplicating `theme` and `screenshots` onto `ProjectSummary`.* Would bloat `/content.json` (machine-readable AI/crawler feed) with UI styling strings.
- *Touching `/` (`BoxComputer`) or `CustomCursor`.* Out of scope; `/` already isolates its styles under `.rm-machine`.

## 2026-12-15 15:05 — Comprehensive SEO / AEO / GEO Engine Optimization (`ENGINEOPTIMIZATION.md`)

**Decision:** Execute all repo-level phases of `ENGINEOPTIMIZATION.md`: (1) generate 21 `1200×630` PNG OG cards via `sharp` (`scripts/generate-og-images.mjs`) and centralize metadata in `lib/portfolio/metadata.ts` (`buildPageMetadata()`) so every route emits 50–60 char titles, 140–160 char descriptions, canonicals (including `/`), corrected `og:type`, and explicit `og:image`/`twitter:image`; (2) replace `new Date()` and 48 ignored `<priority>`/`<changefreq>` tags in `app/sitemap.ts` with git-derived per-route `lastModified` via `lib/portfolio/dates.ts`; (3) replace the homepage `sr-only` crawl wall with a visible FX-01 Standby Boot Hub (`#bootHub`) inside `#screen`, convert content desktop tiles to real `<a href>` anchors with plain-left-click interception, and code-split `box-computer-engine.ts` + `projects-app.ts` behind a dynamic `import()` triggered only on Power On (cutting `/` initial JS from 1.35 MB to 782 KB); (4) harden `/about` as the Entity Home (`@graph` with `WebSite` + `ProfilePage` + `Person`, verified `hasOccupation`/`worksFor`/`alumniOf`, 4 foundational facts in the first 150 words, and `rel="me"` on verified GitHub/LinkedIn links); (5) build `/hire` (with verbatim-matched `FAQPage` JSON-LD), `/blog` + `/blog/[slug]` (3 original 2,000+ word engineering articles with `TechArticle`/`BlogPosting` schema), and `/rss.xml`; (6) publish `public/schemas/portfolio.json`, normalize `/llms.txt` to `llmstxt.org`, add `X-Robots-Tag: noindex` in feed route handlers (paired with a documented Cloudflare Transform Rule for static GitHub Pages delivery), and add `Claude-SearchBot`/`Claude-User`/`Perplexity-User`/`Applebot`/`Meta-ExternalAgent` to `app/robots.ts` while keeping bulk training bots disallowed per the 2026-10-11 policy; (7) upgrade `/projects/[slug]` with co-typed `["SoftwareApplication", "SoftwareSourceCode"]` JSON-LD, normalized real telemetry from `*-data.js` bundles, explicit screenshot pixel dimensions, primary-source trade-offs, Q&As, and `/?app=projects&project=<slug>` deep-links; (8) add IndexNow (`scripts/ping-indexnow.mjs` in `scripts/deploy.sh`) and a build-time verification harness (`scripts/verify-seo.mjs`).

**Why:**
- Live production audits showed three separate OG bugs (404 `.jpg`, 1145×331 banner, and 0 `og:image` tags on every sub-page due to Next.js replacing page-level `openGraph`), an uncanonicalized homepage, `sr-only` hidden homepage links, 1.35 MB eager JS on `/`, a dangling `$schema` 404, and missing `/hire`, `/blog`, and `/rss.xml` surfaces.
- Lazy-loading `box-computer-engine.ts` at the existing Power On boundary preserves 100% of the FX-01 interactive desktop while eliminating 620 KB of upfront JavaScript from initial paint and making `/` genuinely readable without JS.
- Only verified facts, real bundle benchmarks (e.g., FxDC `0.043ms` parse / `0.017ms` serialize), and verified `sameAs` profiles (GitHub, LinkedIn) were included; ASP.NET Core (present in an example prompt line, absent from `skills.json`) and fabricated ratings were explicitly excluded.
- Because `output: "export"` on GitHub Pages strips Route Handler HTTP headers, `X-Robots-Tag: noindex`, `http://` → `https://` 301s, and Cloudflare's 403 on `PerplexityBot`/`YouBot` are explicitly escalated as Cloudflare dashboard rules rather than faked in code.

**Rejected:**
- *Allowing bulk training crawlers (`GPTBot`, `ClaudeBot`, `Google-Extended`, `CCBot`) in `app/robots.ts`.* Owner explicitly confirmed keeping the 2026-10-11 allow-search / block-training split.
- *Adding third-party analytics `<script>` tags to `app/layout.tsx`.* Would require weakening the strict `script-src 'self'` CSP; Cloudflare Web Analytics at the edge solves AI-referral tracking with zero CSP relaxation.
- *Rewriting `box-computer-engine.ts` into React components.* Violates scope and stability; a dynamic `import()` wrapper plus minimal anchor/boot-hub hooks achieves the 43.6% JS reduction with zero OS regressions.
- *Inventing benchmark numbers for unmeasured projects (`VoiceMatter`, `Skyntel`, `FxChange`, `Webstore`, `FedxD-PiPy`).* Explicit "not yet benchmarked" notes with profiling methods maintain engineering credibility and Hard Constraint 3.

## 2026-12-15 15:46 — CRT-Native OSD Standby Refactor, Non-Scroll Mobile Fit & Skip Boot Control

**Decision:** Refactor the FX-01 standby hub (`#bootHub`) inside `components/machine/box-computer-markup.ts` and `components/machine/box-computer.css` into a sharp-cornered (`3px`), single-color muted phosphor CRT OSD panel rendered strictly beneath `.screen::before` (scanlines, `z-index: 50`) and `.screen::after` (vignette + glass glare, `z-index: 51`), replace the 10 rounded nav pills (and duplicate `Hire` link) with a single slash-separated monospace row, fix the `BSE Software Engineering` subtitle typo, enforce a compact non-scrolling mobile standby layout under `@media (max-width: 700px)` (plus a `@media (max-height: 540px)` short-viewport safeguard), and add a bottom-right `#bootSkip` (`Skip Boot »`) button wired to `skipBoot()` / `enterDesktop()` and `stopDriveHum()` in `components/machine/box-computer-engine.ts`.

**Why:**
- The prior `#bootHub` used `16px` rounded corners, purple/green gradients, heavy drop shadows, and 10 rounded pill tags — reading like a modern SaaS modal floating *above* the monitor rather than an OSD rendered *by* the CRT hardware.
- On mobile viewports (`<= 700px`), `.boot-hub` had no responsive overrides, causing the standby card to exceed the `#screen` height and turn the simulated OS viewport into a scrollable webpage. Tightening mobile typography/spacing, arranging secondary CTAs in a 2-column row beneath a full-width Power On button, and hiding the desktop-specific "right bezel" hint fits the entire OSD + all 9 nav links into `~434px` (84px CRT glass margin top/bottom on `375×667` iPhone SE) with zero scrolling and zero SEO regressions (`verify-seo.mjs` retains 20 visible anchors).
- Full CRT warm-up + BIOS + kernel + login + FX splash takes ~13.6s. Bumping `session++` inside `skipBoot()` reuses the engine's existing cancellation token so every in-flight async phase stops cleanly on its next `alive(s)` check, while `stopDriveHum()` and `stopStartupSound()` prevent stray Web Audio from bleeding onto the desktop.

**Rejected:**
- *Keeping `overflow-y: auto` on mobile `#bootHub`.* Preserves the "scrollable webpage inside a monitor" look that breaks the OS illusion.
- *Truncating the recruiter summary on standard portrait phones.* Unnecessary once pill bloat and excessive vertical margins are removed; 3-line clamping is reserved strictly for ultra-short `@media (max-height: 540px)` viewports.
- *Adding a separate cancellation boolean alongside `session` for Skip Boot.* Reusing `session++` + `clearAnimTimer()` guarantees uniform race safety across `powerOn()`, `powerOff()`, and `skipBoot()`.

## 2026-12-21 17:20 — Three Project-Type Tabs (`Software` / `Hardware` / `Automations`) & Per-Type Detail Dispatchers

**Decision:** Introduce a top-level `projectType: 'software' | 'hardware' | 'automation'` taxonomy (`PROJECT_TYPES` in `portfolio_data/projectsData.js`), assign `Anti-Theft AI System` to `'hardware'` and all other 19 builds to `'software'` (leaving `'automation'` empty with a dedicated empty state), place a 3-tab single-panel switcher directly below **Featured Projects** across both the FX-01 OS Projects app (`components/machine/projects-app.ts`) and `/projects` (`components/seo/projects-explorer-tabs.tsx`), scope the existing 4 `PROJECT_CATEGORIES` sub-filters strictly inside **Software Projects**, and split project detail rendering by `projectType` on both surfaces (`renderSoftwareProjectDetail` / `renderHardwareProjectDetail` / `renderAutomationProjectDetail` in `projects-app.ts` and `components/projects/{software,hardware,automation}-project-detail.tsx` for `/projects/[slug]`).

**Why:**
- Keeping `projectType` as a first-class field in `projectsData.js` preserves the single-source-of-truth contract across the OS app, static `/projects` index, `/projects/[slug]`, and machine-readable `/content.json`.
- Showing only 1 visible tabpanel at a time below Featured Projects matches the requested tabbed UX while rendering all 3 `role="tabpanel"` elements in SSR HTML with the native `hidden` attribute on `/projects` keeps every project link (including Hardware projects) discoverable in static HTML for search engines and AI crawlers, and hash synchronization (`#software`, `#hardware`, `#automations`) enables direct deep-linking.
- Scoping the 4 software sub-category pills (`AI & Voice`, `Full-Stack & Web`, `Languages & Libraries`, `Discord Bots`) strictly inside Software Projects prevents irrelevant category pills from cluttering Hardware and Automations and prevents `Anti-Theft AI System` from inflating Software's `AI & Voice` count.
- Splitting Hardware and Automation detail renderers into dedicated functions/components that currently delegate to the Software layout keeps behavior identical today while making future Hardware-specific (BOM, pinout, firmware) and Automation-specific (cron schedules, triggers, workflow graphs) views a drop-in change with zero routing or metadata churn.

**Rejected:**
- *Keeping all 3 sections stacked simultaneously below Featured Projects.* User explicitly opted for 1 visible section at a time switched by the 3 tabs.
- *Unmounting inactive tab panels on `/projects`.* Would omit `Anti-Theft AI System` from the initial static HTML of `/projects` under `output: "export"`, weakening internal-link discoverability for non-JS crawlers.
- *Replacing `PROJECT_CATEGORIES` completely.* Software Projects has 19 builds across 4 distinct domains; retaining sub-category filtering inside Software keeps browsing fast.


## 2026-12-21 17:58 — FX-01 OS Window Controls, Workspace Maximize & Taskbar Multitasking

**Decision:** Upgrade the FX-01 imperative window manager (`components/machine/box-computer-engine.ts`, `components/machine/box-computer.css`, and new pixel-art mask icons `public/machine/icons/{minimize,maximize,restore}.svg`) with: (1) per-window **Minimize** (`.wmin`), **Maximize / Restore** (`.wmax` + titlebar `dblclick`), and **Close** (`.wclose`) controls inside `.win-actions`; (2) maximize scoped to the `.windows` desktop workspace right above `.panel` (`z-index: 10`, `bottom: 34px`, `pointer-events: none` with `.win { pointer-events: auto }`) so window `zTop` stacking can never climb over the taskbar (`z-index: 30`) or Start Menu (`z-index: 40`); (3) single-instance multi-app window state (`minimized`, `maximized`, `restoreRect`, plus shared `activeAppId`) with automatic focus handoff via `findTopVisibleApp()` and interactive icon-badged `.taskbtn` pills (click to restore minimized, focus background, or minimize currently focused app); (4) synchronous `term.resize()` + `0×0` buffer preservation when minimizing Terminal windows; and (5) scrollable `.rootmenu` (`max-height` + `overflow-y: auto`) plus mobile (`<= 700px`) minimize-to-dock support (with `.wmax` hidden on mobile sheets).

**Why:**
- Keeping maximized windows inside `.windows` above `.panel` preserves one-click multitasking via the taskbar and Start Menu without needing keyboard shortcuts to exit fullscreen.
- Giving `.windows` its own CSS stacking context eliminates a latent bug where clicking between open windows ~20 times pushed `zTop` past `.panel` (`z-index: 30`) and `.rootmenu` (`z-index: 40`).
- Preserving single-instance windows per app `id` while allowing unlimited different apps open simultaneously keeps the taskbar scannable and matches clicking a desktop icon to restore a minimized app.
- Calling `term.resize()` synchronously on open, restore, and maximize/unmaximize eliminates a 1-frame stretched canvas lag and avoids deferred-`rAF` resizing issues, while guarding `rect < 2px` prevents `display: none` from collapsing Terminal buffers to `1×1`.

**Rejected:**
- *Fullscreen covering the taskbar (or browser `requestFullscreen()` API).* Hides the taskbar and breaks quick switching between open/minimized apps.
- *Unbounded multi-instance spawning per app (e.g., duplicate Projects/About windows).* Clutters the compact CRT taskbar and breaks `openApps[id]` deep-linking (`/?app=projects&project=<slug>`, Legal tab switching).
- *Unmounting minimized windows from the DOM.* Would destroy live Terminal command history, Projects view state, scroll positions, and active mini-game progress.

## 2026-12-21 18:20 — Reusable Hardware Project Detail Schema & AI-Verified Smart Intrusion Detection System

**Decision:** Replace the placeholder `Anti-Theft AI System` row with `AI-Verified Smart Intrusion Detection System` (`slug: 'ai-verified-smart-intrusion-detection-system'`, `projectType: 'hardware'`, `layout: 'hardware'`), introduce a structured `hardwareDetail` case-study schema in `portfolio_data/smart-intrusion-detection-data.js` (typed via `HardwareDetailData` in `lib/portfolio/types.ts`), and implement dedicated hardware detail renderers on both surfaces — `components/projects/hardware-project-detail.tsx` for `/projects/[slug]` and `renderHardwareProjectDetail()` in `components/machine/projects-app.ts` (5 hardware tabs: `Overview`, `Architecture`, `Hardware & Circuit`, `Firmware & Edge AI`, `Challenges & Roadmap`). Also updated project cards and `scripts/generate-og-images.mjs` to display the project type label (`Hardware`) instead of software sub-category labels for non-software projects.

**Why:**
- Hardware engineering projects carry fundamentally different technical artifacts than web/software projects: Bills of Materials & pinout mappings, discrete circuit design & electrical equations (e.g., 3× 220 Ω UART voltage divider math and current draw), microcontroller Flash/SRAM budgets, AT-command socket multiplexing, and analog/RF signal-integrity debugging.
- Authoring a reusable `hardwareDetail` schema in `portfolio_data/<slug>-data.js` keeps both surfaces in sync from one source of truth and lets future hardware builds opt into the full hardware layout automatically while still falling back gracefully to `SoftwareProjectDetail` when `hardwareDetail` is omitted.
- Keeping standard `shortDescription`, `techStack`, `overview`, and `performance.keyMetrics` populated alongside `hardwareDetail` ensures `/content.json`, `/llms-full.txt`, JSON-LD (`projectSchema`), and `verify:seo` continue extracting real measured data with zero duplication.

**Rejected:**
- *Hardcoding `AI-Verified Smart Intrusion Detection System` content directly inside `hardware-project-detail.tsx`.* Would prevent reusing the hardware layout for future hardware builds and would break single-source-of-truth parity with the FX-01 OS Projects app.
- *Shoe-horning BOM tables, voltage divider math, and dual firmware/edge-AI blocks into the software `architecture.services` / `setupSteps` tabs.* Loses semantic clarity for pinouts, electrical notes, and multi-stage verification flows.


## 2026-12-21 19:10 — GPU-Composited FLIP & Taskbar-Convergence Window Animations

**Decision:** Implement FX-01 OS window transition animations using the Web Animations API (`element.animate()`) with GPU-composited **FLIP** transforms (`translate` + `scale` + `opacity` / `borderRadius`) in `components/machine/box-computer-engine.ts` (`getTaskTargetRect()`, `computeConvergeTransform()`, `computeRectTransform()`, `runWinAnim()`, `animateFlip()`, `cancelWinAnim()`) paired with `.win.is-animating` / `.win.is-minimizing` helper classes in `components/machine/box-computer.css`.

**Why:**
- **Minimize ↔ Restore convergence:** Measuring the window's live bounding rect and the matching `.taskbtn[data-app] .ticon` center in `#tasklist` computes the exact `(dx, dy, sx, sy)` transform so minimizing glides and shrinks straight into that app's taskbar icon (230ms, `cubic-bezier(0.4, 0, 0.2, 1)`) and reopening expands back out from the same icon (250ms, `cubic-bezier(0.22, 1, 0.36, 1)`) on both desktop and mobile bottom dock.
- **Maximize ↔ Un-maximize FLIP:** Applying `.is-maximized` once and inverting from `firstRect` → `lastRect` via `transform` keeps Terminal's `ResizeObserver` and Projects' grid layout to a single synchronous reflow instead of thrashing every frame.
- **Interruption safety & accessibility:** Tracking `app.anim` on each `openApps[id]` record lets rapid mid-flight reversals (e.g., clicking a taskbar pill halfway through minimizing, or double-toggling maximize) sample the live visual rect, cancel the previous animation without stale `onfinish` hiding, and reverse seamlessly. Guarding via `prefersReduced()` keeps `prefers-reduced-motion: reduce` synchronous and zero-motion.

**Rejected:**
- *CSS `transition` on `left`, `top`, `width`, and `height`.* Triggers continuous layout reflows and repeated `ResizeObserver` callbacks on Terminal/game canvases during maximize/restore, causing visible stutter.
- *Static CSS `@keyframes` toward a hardcoded bottom-left corner.* Cannot track the dynamic horizontal position of each app's actual pill in `#tasklist` when multiple apps are open or reordered.


## 2026-12-21 19:26 — FX-01 OS Blog App, Cross-App Deep Linking & Blog Authoring Runbook

**Decision:** Build a dedicated, strictly-typed FX-01 OS **Blog** application (`components/machine/blog-app.ts` + `components/machine/blog-app.css` + `public/machine/icons/blog.svg`) reading directly from the existing single-source-of-truth blog data layer (`portfolio_data/blog/*` via `lib/portfolio/blog.ts`), wire it across every OS entry point (desktop `<a class="dicon" href="/blog" data-app="blog">` tile, Start menu `#rootmenu`, window manager with wide `880x580` default sizing, Terminal `blog` / `blog <slug>` command, `My Files` dynamic `blog/` folder, and `/?app=blog&post=<slug>` URL deep-linking), expose `onApiReady({ openProject })` on `projects-app.ts` for seamless Blog → Projects cross-app navigation, and document the complete Blog authoring/editing runbook in `EDITING-GUIDE.md` (§8b).

**Why:**
- Reusing `lib/portfolio/blog.ts` (which has zero Node dependencies) guarantees 100% single-source-of-truth parity between the FX-01 Desktop Blog app, the static `/blog` and `/blog/[slug]` pages, `/rss.xml`, `/sitemap.xml`, and all LLM/crawler feeds — adding a future post to `portfolio_data/blog/index.ts` automatically surfaces it everywhere including `My Files` and Terminal.
- Using CSS Container Queries (`container-name: blog-reader`) inside `.blog-reader-scroll` lets the sticky Table-of-Contents rail adapt dynamically to the OS window's own dragged/maximized width rather than only the browser viewport.
- Mirroring `projects-app.ts`'s dedicated module architecture keeps `box-computer-engine.ts` clean while giving the Blog reader full editorial polish (Latest Issue spotlight, live search & dynamic category filtering, reading progress bar, active-section scroll-spy, terminal-chrome copyable code blocks, and inline Markdown formatting via `renderInlineHtml`).
- Adding a real `<a class="dicon" href="/blog">` tile preserves Cmd/Ctrl/middle-click navigation to `/blog` and strengthens non-JS crawlability on `/` while plain left-click launches the native OS window.

**Rejected:**
- *Embedding `/blog` inside an `<iframe>` within an OS window.* Breaks Modern Linux Glass theme cohesion, prevents native cross-app deep-linking (`Blog → Projects / About / Hire / Contact`), and duplicates page chrome (`PageShell` header/footer) inside a window.
- *Duplicating blog prose inside `PAGES.blog` in `box-computer-engine.ts`.* Violates single source of truth and would require manual edits in two places for every new article.
- *Static hardcoded `FS_TREE` blog entries.* Would drift out of sync whenever a new blog post is added later; deriving `blog/` children dynamically from `getAllBlogPosts()` keeps `My Files` permanently accurate.


## 2026-12-25 21:16 — FX-01 CRT / Terminal Heavy Email Templates Redesign

**Decision:** Redesign `email_templates/to_me.html` (EmailJS `template_4fsca3d`) and `email_templates/to_user.html` (EmailJS `template_i0a3otb`) in the FX-01 CRT / Terminal Heavy aesthetic using standalone HTML5 `role="presentation"` table layouts, 100% inline pre-blended solid hex styles (derived from `components/machine/box-computer.css`), dark-mode meta hints, progressive `<head><style>` mobile stacking rules, and `official@fedxd.net` as the sole certified reply address in `to_user.html`.

**Why:**
- **Visual parity with the FX-01 Workstation:** Replaces legacy black/magenta (`#0f0a0a` / `#ff00ee`) templates and stale placeholder copy (`Your Company`, `2025`, broken `href="KazimFedxD.github.io"`) with the site's purple monitor chassis (`#1f1838` / `#3d3068`), recessed bezel (`#0a0812`), obsidian-violet CRT screen (`#080510`), phosphor green (`#3cf28a`), violet accent (`#a78bfa`), and monospace terminal typography.
- **Email-client & EmailJS resilience:** Major email clients strip CSS custom properties (`var(--*)`), `oklch()`, `backdrop-filter`, and `clip-path`, and visual editors can strip `<head>`. Pre-blending every surface/border to solid hex and inlining all structural styles ensures identical rendering across Gmail, Apple Mail, Outlook, and ProtonMail while keeping `<head><style>` strictly for progressive mobile stacking and webfont hints.
- **Zero frontend churn:** Preserving all five EmailJS payload variables (`{{user_name}}`, `{{email}}`, `{{subject}}`, `{{message}}`, `{{timestamp}}`) from `components/machine/box-computer-engine.ts` (`wireContactForm`) keeps the contact form integration completely untouched.
- **Single certified reply address:** Narrowing the `to_user.html` certified reply notice to `official@fedxd.net` gives visitors one unambiguous domain-authenticated address to trust.

**Rejected:**
- *FX-01 Editorial Glass (`og-image.png` / `/contact` card style) with softer glassmorphism.* User explicitly preferred the heavier phosphor-green CRT / terminal workstation framing over softer editorial cards.
- *Bare HTML table fragment for `to_user.html`.* Lacked `<!DOCTYPE html>`, viewport metadata, dark-mode color-scheme hints, inbox preheader, and mobile responsive stacking.
- *Listing multiple certified reply addresses (`official@fedxd.net` + `fedxdofficial@gmail.com` / `kazim@fedxd.net`).* User chose `official@fedxd.net` only to keep official correspondence anchored to a single verified address.


## 2026-12-25 23:29 — Disable Sparse Pack Traversal in gh-pages Deploy Push

**Decision:** Pass `-c pack.useSparse=false` to the `git push -f origin HEAD:"$PUBLISH_BRANCH"` step in `scripts/deploy.sh` while keeping the throwaway worktree detached from `HEAD` (`main`) and force-pushed to `gh-pages`.

**Why:**
- `scripts/deploy.sh` detaches the throwaway worktree from `HEAD` (`main`), deletes all source files (including `public/`), and copies `out/*` to the worktree root (`screenshots/`, `og/`, `dp.jpg`, etc.).
- With Git's default `pack.useSparse=true`, `git pack-objects` only traverses root paths present in the parent commit (`main`), so it fails to notice that the ~19.7 MiB of static images already exist on GitHub under `public/` in `origin/main` and re-uploads all 21.26 MiB on every deploy — causing HTTP 408 request timeouts on slower uplinks.
- Disabling sparse pack traversal forces Git to inspect `origin/main`'s `public/` subtree and omit already-uploaded blobs, cutting the deploy push size ~10× (from 21.26 MiB down to ~1.98 MiB) while preserving the single-commit force-pushed `gh-pages` artifact model established in the 2026-10-17 deploy decision.

**Rejected:**
- *Detaching the deploy worktree from `origin/gh-pages` and appending fast-forward deploy commits.* Cuts the push further (~537 KiB via HTML/JS deltas against the prior build), but makes `gh-pages` accumulate deploy history instead of remaining a single-commit force-pushed build artifact branch. User chose to keep the force-pushed single-commit model.
- *Bumping `http.postBuffer` or retrying the 21.26 MiB upload.* Treats the symptom rather than the unnecessary re-upload of ~19.7 MiB of unchanged binary assets on every deploy.
