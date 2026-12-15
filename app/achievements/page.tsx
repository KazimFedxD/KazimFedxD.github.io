import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, ArrowUpRight, Award, CheckCircle2, Sparkles, Trophy } from "lucide-react"
import { PageShell, Breadcrumbs } from "@/components/seo/page-shell"
import { OsPromoBanner, PageHero, SectionHeading } from "@/components/seo/seo-ui"
import { JsonLd, breadcrumbsSchema } from "@/lib/portfolio/json-ld"
import { getAchievements } from "@/lib/portfolio/content"
import { getAllProjects } from "@/lib/portfolio/projects"
import { SITE_URL } from "@/config/constants"

export const metadata: Metadata = {
  title: "Achievements",
  description:
    "Awards and recognitions earned by Kazim Abbas (FedxD): Best Use of AI at AI Preneur '26 (TeachBack) and 2nd Place at NASA Space Apps Challenge Karachi 2025 (Skyntel).",
  alternates: { canonical: "/achievements" },
  openGraph: {
    title: "Achievements — Kazim Abbas (FedxD)",
    description: "AI Preneur '26 (Best Use of AI) and NASA Space Apps '25 (2nd Place).",
    url: `${SITE_URL}/achievements`,
    type: "profile",
  },
  twitter: {
    card: "summary_large_image",
    title: "Achievements — Kazim Abbas (FedxD)",
    description: "AI Preneur '26 (Best Use of AI) and NASA Space Apps '25 (2nd Place).",
  },
}

export default function AchievementsPage() {
  const achievements = getAchievements()
  const projects = getAllProjects()

  const breadcrumbs = breadcrumbsSchema([
    { name: "Home", path: "/" },
    { name: "Achievements", path: "/achievements" },
  ])

  const matchProjectSlug = (link?: string) => {
    if (!link) return null
    const lower = link.toLowerCase()
    const match = projects.find((p) => p.github && p.github.toLowerCase() === lower)
    return match?.slug ?? null
  }

  return (
    <PageShell activePath="/achievements">
      <JsonLd schema={breadcrumbs} />

      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Achievements" }]} />

      <PageHero
        eyebrow="Awards & Hackathons"
        eyebrowIcon={<Trophy className="h-3.5 w-3.5 text-amber-300" aria-hidden />}
        statusBadge={`${achievements.achievements.length} Hackathon Wins`}
        title="Achievements"
        subtitle={achievements.header.subtitle}
      />

      <ul className="seo-fade-up seo-delay-1 grid gap-6 lg:grid-cols-2">
        {achievements.achievements.map((ach) => {
          const internalSlug = matchProjectSlug(ach.link)
          return (
            <li
              key={ach.title}
              className="seo-glass seo-glass-hover relative flex h-full flex-col overflow-hidden rounded-2xl border-amber-400/25 p-6 sm:p-7"
            >
              <div
                className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-300 via-emerald-400 to-violet-400"
                aria-hidden
              />

              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                    <span className="rounded-full border border-amber-400/35 bg-amber-400/12 px-2.5 py-0.5 font-semibold text-amber-200">
                      {ach.year}
                    </span>
                    <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-0.5 text-emerald-300">
                      {ach.position}
                    </span>
                  </div>
                  <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#f7f5ff]">
                    {ach.title}
                  </h2>
                  <p className="mt-1 font-mono text-xs text-violet-300">{ach.badge}</p>
                </div>

                <span
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-amber-400/30 bg-amber-400/12 text-amber-300 shadow-[0_0_22px_rgba(251,191,36,0.18)]"
                  aria-hidden
                >
                  <Trophy className="h-6 w-6" />
                </span>
              </div>

              <p className="mt-4 text-[15px] leading-7 text-[#e2ddf3]">{ach.description}</p>

              {ach.highlights.length > 0 && (
                <div className="mt-5 border-t border-violet-300/12 pt-4">
                  <h3 className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-300">
                    Highlights
                  </h3>
                  <ul className="mt-2.5 space-y-2 text-sm leading-6 text-[#d5cde8]">
                    {ach.highlights.map((h, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-400" aria-hidden />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {ach.tech.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-1.5">
                  {ach.tech.map((t) => (
                    <span
                      key={t}
                      className="rounded-md border border-violet-300/15 bg-[#120d22]/90 px-2.5 py-0.5 font-mono text-[11px] text-[#c0b6da]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-auto flex flex-wrap items-center gap-4 pt-6 font-mono text-xs">
                {internalSlug && (
                  <Link
                    href={`/projects/${internalSlug}`}
                    className="group inline-flex items-center gap-1.5 font-semibold text-emerald-300 transition hover:text-emerald-200"
                  >
                    <span>Read case study</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
                  </Link>
                )}
                {ach.link && (
                  <a
                    href={ach.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-violet-300 transition hover:text-[#f7f5ff]"
                  >
                    <span>Project source</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                  </a>
                )}
              </div>
            </li>
          )
        })}
      </ul>

      {achievements.certifications.length > 0 && (
        <section aria-labelledby="certs-heading" className="mt-16">
          <SectionHeading
            id="certs-heading"
            eyebrow="Ongoing"
            icon={<Award className="h-3.5 w-3.5 text-violet-300" aria-hidden />}
            title="Continuous Learning"
          />
          <ul className="space-y-4">
            {achievements.certifications.map((c) => (
              <li key={c.title} className="seo-glass rounded-2xl p-6">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <h3 className="flex items-center gap-2 text-lg font-bold text-[#f7f5ff]">
                    <Sparkles className="h-4 w-4 text-emerald-400" aria-hidden />
                    <span>{c.title}</span>
                  </h3>
                  <span className="rounded-full border border-violet-300/20 bg-violet-500/12 px-2.5 py-0.5 font-mono text-xs text-violet-200">
                    {c.year}
                  </span>
                </div>
                <p className="mt-2 text-[15px] leading-7 text-[#e2ddf3]">{c.description}</p>
                <p className="mt-3 font-mono text-xs text-[#a49bc4]">Issuer: {c.issuer}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <OsPromoBanner
        hintCommand="about"
        description="The trophy showcase also lives inside the FX-01 Desktop environment — open it directly from the About window."
      />
    </PageShell>
  )
}
