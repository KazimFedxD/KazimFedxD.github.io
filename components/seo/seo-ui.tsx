/**
 * Reusable server-only UI primitives for standalone SEO/content routes.
 * Renders pure semantic HTML + inline Lucide SVGs with zero client-side JS.
 */

import Link from "next/link"
import type { ReactNode } from "react"
import { ArrowRight, Monitor, Sparkles, Terminal } from "lucide-react"
import { SITE_URL } from "@/config/constants"

interface PageHeroProps {
  eyebrow: string
  eyebrowIcon?: ReactNode
  statusBadge?: string
  title: string
  subtitle?: string
  description?: string
  children?: ReactNode
}

export function PageHero({
  eyebrow,
  eyebrowIcon,
  statusBadge,
  title,
  subtitle,
  description,
  children,
}: PageHeroProps) {
  return (
    <header className="seo-fade-up mb-12">
      <div className="mb-4 flex flex-wrap items-center gap-2.5">
        <span
          className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider"
          style={{
            borderColor: "color-mix(in srgb, var(--page-accent) 36%, transparent)",
            backgroundColor: "color-mix(in srgb, var(--page-accent) 12%, transparent)",
            color: "color-mix(in srgb, var(--page-accent) 85%, #ffffff)",
          }}
        >
          {eyebrowIcon}
          <span>{eyebrow}</span>
        </span>

        {statusBadge && (
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 font-mono text-[11px] font-medium text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#3cf28a]" aria-hidden />
            <span>{statusBadge}</span>
          </span>
        )}
      </div>

      <h1 className="seo-title-gradient text-balance text-4xl font-bold tracking-tight sm:text-5xl lg:text-[3.25rem] lg:leading-[1.12]">
        {title}
      </h1>

      {subtitle && (
        <p className="mt-3 max-w-3xl text-lg font-medium leading-relaxed text-[#c9c0e4] sm:text-xl">
          {subtitle}
        </p>
      )}

      {description && (
        <p className="mt-4 max-w-3xl text-[15px] leading-7 text-[#e2ddf3]">
          {description}
        </p>
      )}

      {children && <div className="mt-6">{children}</div>}
    </header>
  )
}

interface SectionHeadingProps {
  id?: string
  eyebrow?: string
  icon?: ReactNode
  title: string
  subtitle?: string
  action?: {
    href: string
    label: string
  }
}

export function SectionHeading({
  id,
  eyebrow,
  icon,
  title,
  subtitle,
  action,
}: SectionHeadingProps) {
  return (
    <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
      <div>
        {eyebrow && (
          <div className="mb-1.5 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-violet-300/90">
            {icon}
            <span>{eyebrow}</span>
          </div>
        )}
        <h2 id={id} className="text-2xl font-bold tracking-tight text-[#f7f5ff] sm:text-[1.65rem]">
          {title}
        </h2>
        {subtitle && (
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-[#a49bc4]">{subtitle}</p>
        )}
      </div>

      {action && (
        <Link
          href={action.href}
          className="group inline-flex shrink-0 items-center gap-1.5 font-mono text-xs font-semibold text-violet-300 transition hover:text-emerald-300"
        >
          <span>{action.label}</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </Link>
      )}
    </div>
  )
}

interface OsPromoBannerProps {
  title?: string
  description?: string
  hintCommand?: string
}

export function OsPromoBanner({
  title = "Experience the Interactive FX-01 Desktop",
  description = "You're reading the search-friendly editorial edition. The full experience — CRT boot sequence, Hyprland-inspired glass windows, themed project explorer, terminal, and mini-games — lives at the homepage.",
  hintCommand,
}: OsPromoBannerProps) {
  return (
    <section
      aria-label="Interactive portfolio workstation"
      className="seo-glass relative mt-16 overflow-hidden rounded-2xl p-6 sm:p-8"
      style={{
        borderColor: "color-mix(in srgb, var(--page-accent) 32%, rgba(167, 139, 250, 0.2))",
      }}
    >
      <div
        className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, color-mix(in srgb, var(--page-accent) 26%, transparent) 0%, transparent 70%)",
        }}
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -bottom-24 left-1/3 h-52 w-52 rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, color-mix(in srgb, var(--page-accent-2) 18%, transparent) 0%, transparent 70%)",
        }}
        aria-hidden
      />

      <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
        <div className="max-w-2xl">
          <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
            <Sparkles className="h-3 w-3" aria-hidden />
            <span>FX-01 Workstation</span>
          </div>

          <h2 className="text-xl font-bold tracking-tight text-[#f7f5ff] sm:text-2xl">
            {title}
          </h2>

          <p className="mt-2 text-[15px] leading-7 text-[#d5cde8]">
            {description}
          </p>

          {hintCommand && (
            <p className="mt-3 inline-flex items-center gap-2 rounded-lg border border-violet-300/15 bg-[#0c0818]/80 px-3 py-1.5 font-mono text-xs text-[#c9c0e4]">
              <Terminal className="h-3.5 w-3.5 text-emerald-400" aria-hidden />
              <span className="text-[#8d82b0]">$</span>
              <code className="text-emerald-300">{hintCommand}</code>
            </p>
          )}
        </div>

        <div className="flex shrink-0 flex-col items-stretch gap-3 sm:flex-row lg:flex-col">
          {/* Stylized mini FX-01 glass window preview */}
          <div
            className="hidden w-52 rounded-xl border border-violet-300/20 bg-[#0b0716]/90 p-3 shadow-inner lg:block"
            aria-hidden
          >
            <div className="flex items-center justify-between border-b border-violet-300/15 pb-2">
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-rose-400/80" />
                <span className="h-2 w-2 rounded-full bg-amber-300/80" />
                <span className="h-2 w-2 rounded-full bg-emerald-400/80" />
              </div>
              <span className="font-mono text-[9px] tracking-wider text-[#9e94be]">FX-01 · OS</span>
            </div>
            <div className="mt-2.5 space-y-1.5 font-mono text-[10px]">
              <div className="flex items-center gap-1.5 text-emerald-300">
                <span>▸</span>
                <span>Loading desktop...</span>
              </div>
              <div className="h-1.5 w-4/5 rounded-full bg-violet-400/25" />
              <div className="h-1.5 w-3/5 rounded-full bg-emerald-400/25" />
            </div>
          </div>

          <Link
            href={SITE_URL}
            className="group inline-flex items-center justify-center gap-2 rounded-xl border border-violet-300/40 bg-gradient-to-r from-violet-500/90 to-purple-500/90 px-5 py-3 font-mono text-sm font-semibold text-white shadow-[0_8px_28px_-8px_rgba(167,139,250,0.65)] transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Monitor className="h-4 w-4" aria-hidden />
            <span>Boot FX-01 Desktop</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  )
}
