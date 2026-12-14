# Flow 018 — Privacy Policy (`/privacy`), Terms of Service (`/tos`), and CRT Legal App

## Entry Points
1. **Static HTML routes (Next.js App Router, `output: "export"`):**
   - `app/privacy/page.tsx` → `/privacy`
   - `app/tos/page.tsx` → `/tos`
2. **Interactive CRT Desktop (`BoxComputer`):**
   - Desktop icon (`[data-app="legal"]`) & root menu button (`#rootmenu button[data-app="legal"]`) in `components/machine/box-computer-markup.ts`
   - `My Files` virtual filesystem entries `privacy.md` and `terms.md` in `components/machine/box-computer-engine.ts`
   - Shell commands `privacy`, `tos`, `terms`, `legal` in `runShellCommand()`
3. **Site-wide discovery:**
   - `components/seo/page-shell.tsx` (`SiteFooter`)
   - `components/seo/semantic-fallback.tsx` (homepage `sr-only` nav)
   - `app/sitemap.ts`
   - `app/llms.txt/route.ts`

---

## Execution Flow

### A. Static Routes (`/privacy` and `/tos`)
```
Next.js static export build
  ├─ app/privacy/page.tsx :: PrivacyPage()
  │    └─ lib/portfolio/content.ts :: getPrivacyPolicy()
  │         └─ portfolio_data/content/privacy.ts :: PRIVACY_POLICY
  └─ app/tos/page.tsx :: TermsPage()
       └─ lib/portfolio/content.ts :: getTermsOfService()
            └─ portfolio_data/content/terms.ts :: TERMS_OF_SERVICE
                 │
                 ▼
  components/seo/legal-document.tsx :: LegalDocument({ doc })
    ├─ PageShell (SiteHeader + #main-content + SiteFooter with /privacy & /tos)
    ├─ JsonLd(breadcrumbsSchema) + JsonLd(websiteSchema)
    ├─ Breadcrumbs
    ├─ Header (Last updated / Effective pills, title, sibling doc link)
    ├─ Intro / Notice Callout / Overview Table
    ├─ Contents TOC (anchor links to #section-id)
    └─ Sections & Subsections
         └─ LegalBlockView() → LegalTableView() / InlineText()
              └─ lib/portfolio/legal-inline.ts :: parseInlineTokens()
```

### B. CRT Console (`BoxComputer`) Legal App
```
app/page.tsx :: Home()
  └─ components/machine/box-computer.tsx :: BoxComputer()
       └─ useEffect → components/machine/box-computer-engine.ts :: initBoxComputer(root)
            ├─ Module init imports PRIVACY_POLICY & TERMS_OF_SERVICE
            ├─ renderLegalDocHtml(doc)
            │    ├─ renderLegalBlock() / renderLegalTable()
            │    └─ renderLegalInline() → lib/portfolio/legal-inline.ts :: renderInlineHtml()
            │         ├─ #anchor → in-window hash link
            │         ├─ /privacy | /tos → [data-legal-tab="privacy|tos"]
            │         └─ mailto / github / linkedin → [data-link="email|github|linkedin"]
            ├─ Pre-renders LEGAL_DOCS = { privacy, tos } and registers PAGES.legal
            │
            ├─ Trigger 1: Desktop icon / Root menu click
            │    └─ openApp("legal") → opens .win-browser on Privacy Policy tab
            ├─ Trigger 2: My Files click (privacy.md / terms.md)
            │    └─ buildFileManager() → openApp("legal", { tab: "privacy" | "tos" })
            └─ Trigger 3: Terminal command (`privacy` | `tos` | `terms` | `legal`)
                 └─ runShellCommand() → prints title + URL; if desktop active, openApp("legal", { tab })
                      │
                      ▼
            Inside openApp("legal"):
              ├─ setLegalTab(tab) swaps .browser-page innerHTML, updates .browser-addr, resets scrollTop
              └─ pageEl click listener handles:
                   ├─ [data-legal-tab] → setLegalTab(...)
                   ├─ a[href^="#"] → pageEl.querySelector('[id="..."]').scrollIntoView(...)
                   ├─ [data-app] → openApp(...)
                   └─ [data-link] → window.open(ALLOWED_LINKS[key], "_blank", "noopener,noreferrer")
```

---

## Files Modified / Added in This Change Cycle
- **Added** `portfolio_data/content/legal-types.ts` — shared TypeScript types for legal documents.
- **Added** `portfolio_data/content/privacy.ts` — structured Privacy Policy content (copied from `PRIVACY.md`).
- **Added** `portfolio_data/content/terms.ts` — structured Terms of Service content (copied from `TERMS.md`).
- **Added** `lib/portfolio/legal-inline.ts` — inline text tokenizer & HTML renderer (`**bold**`, `*italic*`, `` `code` ``, `[label](href)`).
- **Modified** `lib/portfolio/content.ts` — exported `getPrivacyPolicy()` and `getTermsOfService()`.
- **Added** `components/seo/legal-document.tsx` — designed Server Component layout for legal documents.
- **Added** `app/privacy/page.tsx` — static `/privacy` route + metadata.
- **Added** `app/tos/page.tsx` — static `/tos` route + metadata.
- **Added** `public/machine/icons/legal.svg` — 24×24 pixel-art desktop icon for Legal app.
- **Modified** `components/machine/box-computer-markup.ts` — added Legal desktop icon & root menu button.
- **Modified** `components/machine/box-computer-engine.ts` — wired `LEGAL_DOCS`, `PAGES.legal`, tab switching, in-window anchor scrolling, `linkedin` in `ALLOWED_LINKS`, `FS_TREE` (`privacy.md`, `terms.md`), `HELP`, `ALL_CMDS`, and `runShellCommand`.
- **Modified** `components/machine/box-computer.css` — added `.icon-legal` mask and retro-browser styles for `h3`, `ol`, `code`, `table`, `.legal-tabs`, `.legal-toc`, `.legal-meta`.
- **Modified** `components/seo/page-shell.tsx` — added Privacy & Terms links to `SiteFooter`.
- **Modified** `components/seo/semantic-fallback.tsx` — added `/privacy` and `/tos` links to homepage crawler fallback.
- **Modified** `app/sitemap.ts` — added `/privacy` and `/tos` to `CORE_ROUTES`.
- **Modified** `app/llms.txt/route.ts` — added `## Legal` section.
- **Modified** `decisions.md` — logged architectural decision.
