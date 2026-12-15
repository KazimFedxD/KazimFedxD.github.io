/**
 * Shared layout shell for SEO/portfolio HTML routes. Provides:
 *  - skip-link target (`#main-content`)
 *  - sticky Modern Linux Glass top nav with server-side active route indicator
 *  - ambient FX-01 radial mesh aura (tintable per project via accentColor)
 *  - structured footer with quick links, legal/machine feeds, and FX-01 OS CTA
 *
 * 100% Server-Rendered HTML — zero client-side JS hydration overhead.
 */

import Link from "next/link"
import type { CSSProperties, ReactNode } from "react"
import { ArrowUpRight, ChevronRight, Home, Monitor, Terminal } from "lucide-react"
import { SITE_URL } from "@/config/constants"

interface NavItem {
  href: string
  label: string
}

const NAV: NavItem[] = [
  { href: "/portfolio", label: "Portfolio" },
  { href: "/about", label: "About" },
  { href: "/projects", label: "Projects" },
  { href: "/hire", label: "Hire" },
  { href: "/blog", label: "Blog" },
  { href: "/skills", label: "Skills" },
  { href: "/experience", label: "Experience" },
  { href: "/contact", label: "Contact" },
]

interface Props {
  children: ReactNode
  /** Prevents rendering the default nav when rendered inside a custom container. */
  showNav?: boolean
  /** Current route path (e.g. "/about", "/projects") for server-side active nav styling. */
  activePath?: string
  /** Optional hex/CSS primary accent override (used by per-project themed case studies). */
  accentColor?: string
  /** Optional hex/CSS secondary accent override. */
  accentSecondary?: string
}

export function PageShell({
  children,
  showNav = true,
  activePath,
  accentColor,
  accentSecondary,
}: Props) {
  const accentStyle: CSSProperties | undefined =
    accentColor || accentSecondary
      ? ({
          ...(accentColor ? { "--page-accent": accentColor } : {}),
          ...(accentSecondary ? { "--page-accent-2": accentSecondary } : {}),
        } as CSSProperties)
      : undefined

  return (
    <div
      className="seo-shell flex min-h-screen flex-col text-foreground selection:bg-violet-400/30"
      style={accentStyle}
    >
      <div className="seo-aura" aria-hidden />
      <div className="seo-grid-backdrop" aria-hidden />

      {showNav && <SiteHeader activePath={activePath} />}

      <main
        id="main-content"
        className="mx-auto w-full max-w-5xl flex-1 px-4 pb-20 pt-8 sm:px-6 sm:pt-12 lg:px-8"
        tabIndex={-1}
      >
        {children}
      </main>

      <SiteFooter />
    </div>
  )
}

function SiteHeader({ activePath }: { activePath?: string }) {
  return (
    <header className="sticky top-0 z-40 border-b border-violet-300/15 bg-[#0b0716]/80 backdrop-blur-xl supports-[backdrop-filter]:bg-[#0b0716]/72">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Kazim Abbas (FedxD) — Interactive FX-01 Desktop"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg border border-violet-400/35 bg-gradient-to-br from-violet-500/25 via-fuchsia-500/15 to-emerald-400/20 font-mono text-xs font-bold tracking-tight text-white shadow-[0_0_18px_rgba(167,139,250,0.28)] transition group-hover:border-emerald-400/50 group-hover:shadow-[0_0_22px_rgba(60,242,138,0.3)]">
            Fx
          </span>
          <span className="hidden font-mono text-sm font-semibold tracking-tight text-[#f7f5ff] transition group-hover:text-violet-300 sm:inline">
            <span className="text-emerald-400">~</span> kazim@fedxd
          </span>
        </Link>

        <nav aria-label="Primary" className="min-w-0 flex-1 overflow-x-auto scrollbar-hide">
          <ul className="flex items-center justify-start gap-1 font-mono text-xs sm:justify-center">
            {NAV.map((item) => {
              const isActive = activePath === item.href
              return (
                <li key={item.href} className="shrink-0">
                  <Link
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    className={
                      isActive
                        ? "inline-flex items-center rounded-full border border-violet-400/35 bg-violet-500/18 px-3 py-1.5 font-semibold text-[#f7f5ff] shadow-[0_0_16px_rgba(167,139,250,0.18)] transition"
                        : "inline-flex items-center rounded-full border border-transparent px-2.5 py-1.5 text-[#a49bc4] transition hover:border-violet-300/15 hover:bg-violet-400/10 hover:text-[#f7f5ff]"
                    }
                  >
                    {item.label}
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <Link
          href="/"
          className="hidden shrink-0 items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-400/10 px-3 py-1.5 font-mono text-xs font-semibold text-emerald-300 transition hover:border-emerald-300/60 hover:bg-emerald-400/20 hover:text-emerald-200 md:inline-flex"
        >
          <Monitor className="h-3.5 w-3.5" aria-hidden />
          <span>Launch OS</span>
        </Link>
      </div>
    </header>
  )
}

function SiteFooter() {
  return (
    <footer className="border-t border-violet-300/15 bg-[#0b0716]/75 backdrop-blur-md">
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 font-mono text-sm font-semibold text-[#f7f5ff]">
              <span className="flex h-6 w-6 items-center justify-center rounded-md border border-violet-400/35 bg-violet-500/20 text-[11px] font-bold text-white">
                Fx
              </span>
              <span>Kazim Abbas (FedxD)</span>
              <span className="text-[#7e749e]">·</span>
              <span className="text-xs font-normal text-[#a49bc4]">{new Date().getFullYear()}</span>
            </div>
            <p className="text-xs text-[#a49bc4]">
              Backend &amp; Applied-AI Engineer · Karachi, Pakistan · Semantic HTML Edition
            </p>
          </div>

          <Link
            href={`${SITE_URL}?utm_source=seo_footer`}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-400/12 px-4 py-2.5 font-mono text-xs font-semibold text-emerald-300 shadow-[0_0_24px_rgba(60,242,138,0.14)] transition hover:border-emerald-300/70 hover:bg-emerald-400/20 hover:text-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Terminal className="h-3.5 w-3.5" aria-hidden />
            <span>Boot FX-01 Desktop</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-violet-300/10 pt-5 font-mono text-xs text-[#9e94be]">
          <nav aria-label="Legal" className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href="/portfolio" className="transition hover:text-[#f7f5ff]">
              Portfolio Hub
            </Link>
            <Link href="/projects" className="transition hover:text-[#f7f5ff]">
              Projects
            </Link>
            <Link href="/hire" className="transition hover:text-[#f7f5ff]">
              Hire
            </Link>
            <Link href="/blog" className="transition hover:text-[#f7f5ff]">
              Blog
            </Link>
            <Link href="/education" className="transition hover:text-[#f7f5ff]">
              Education
            </Link>
            <Link href="/achievements" className="transition hover:text-[#f7f5ff]">
              Awards
            </Link>
            <Link href="/privacy" className="transition hover:text-[#f7f5ff]">
              Privacy
            </Link>
            <Link href="/tos" className="transition hover:text-[#f7f5ff]">
              Terms
            </Link>
          </nav>

          <nav aria-label="Machine readable feeds" className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-[#847aa4]">
            <a href="/rss.xml" className="transition hover:text-emerald-300">
              rss.xml
            </a>
            <a href="/llms.txt" className="transition hover:text-violet-300">
              llms.txt
            </a>
            <a href="/content.json" className="transition hover:text-violet-300">
              content.json
            </a>
            <a href="/sitemap.xml" className="transition hover:text-violet-300">
              sitemap.xml
            </a>
          </nav>
        </div>
      </div>
    </footer>
  )
}

/** Terminal-styled breadcrumb pill trail reused by all SEO sub-routes. */
export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-7">
      <ol className="inline-flex flex-wrap items-center gap-1 rounded-full border border-violet-300/15 bg-[#151026]/70 px-3.5 py-1.5 font-mono text-xs text-[#a49bc4] backdrop-blur-md">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1
          const isHome = idx === 0 && item.href === "/"
          return (
            <li key={`${item.label}-${idx}`} className="flex items-center gap-1">
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className="inline-flex items-center gap-1.5 transition hover:text-[#f7f5ff]"
                >
                  {isHome && <Home className="h-3 w-3 text-emerald-400" aria-hidden />}
                  <span>{item.label}</span>
                </Link>
              ) : (
                <span aria-current={isLast ? "page" : undefined} className="font-medium text-[#f7f5ff]">
                  {item.label}
                </span>
              )}
              {!isLast && <ChevronRight className="h-3 w-3 text-violet-400/50" aria-hidden />}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
