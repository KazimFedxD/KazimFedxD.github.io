import type { Metadata } from "next"
import { Code2, Cpu, Layers } from "lucide-react"
import { PageShell, Breadcrumbs } from "@/components/seo/page-shell"
import { OsPromoBanner, PageHero, SectionHeading } from "@/components/seo/seo-ui"
import { JsonLd, breadcrumbsSchema, personSchema } from "@/lib/portfolio/json-ld"
import { getSkills } from "@/lib/portfolio/content"
import { SITE_URL } from "@/config/constants"

export const metadata: Metadata = {
  title: "Skills",
  description:
    "Technical skillset of Kazim Abbas (FedxD): Python, Django, Django REST Framework, PostgreSQL, Redis, Celery, Docker, React 19, TypeScript, WebSockets, Deepgram, ElevenLabs, Groq, Anthropic, PySide6, Wayland/PipeWire.",
  alternates: { canonical: "/skills" },
  openGraph: {
    title: "Skills — Kazim Abbas (FedxD)",
    description: "Backend, AI/voice, Linux desktop, and DevOps toolkit in one place.",
    url: `${SITE_URL}/skills`,
    type: "profile",
  },
  twitter: {
    card: "summary_large_image",
    title: "Skills — Kazim Abbas (FedxD)",
    description: "Backend, AI/voice, Linux desktop, and DevOps toolkit.",
  },
}

function skillTier(level: number): {
  label: string
  badgeClass: string
  barClass: string
} {
  if (level >= 90) {
    return {
      label: "Core",
      badgeClass: "border-emerald-400/30 bg-emerald-400/12 text-emerald-300",
      barClass: "bg-gradient-to-r from-emerald-400 to-teal-300",
    }
  }
  if (level >= 80) {
    return {
      label: "Proficient",
      badgeClass: "border-violet-400/30 bg-violet-500/15 text-violet-200",
      barClass: "bg-gradient-to-r from-violet-400 to-purple-300",
    }
  }
  return {
    label: "Working",
    badgeClass: "border-sky-400/25 bg-sky-400/10 text-sky-200",
    barClass: "bg-gradient-to-r from-sky-400/90 to-indigo-400/90",
  }
}

export default function SkillsPage() {
  const skills = getSkills()

  const breadcrumbs = breadcrumbsSchema([
    { name: "Home", path: "/" },
    { name: "Skills", path: "/skills" },
  ])

  return (
    <PageShell activePath="/skills">
      <JsonLd schema={personSchema()} />
      <JsonLd schema={breadcrumbs} />

      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Skills" }]} />

      <PageHero
        eyebrow="Technical Stack"
        eyebrowIcon={<Code2 className="h-3.5 w-3.5" aria-hidden />}
        statusBadge={`${skills.categories.length} Engineering Domains`}
        title="Skills & Expertise"
        subtitle={skills.header.subtitle}
      >
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {skills.stats.map((s, idx) => (
            <li key={s.label} className="seo-glass rounded-xl p-4 text-center">
              <div
                className={`font-mono text-2xl font-bold tracking-tight ${
                  idx % 2 === 0 ? "text-violet-300" : "text-emerald-300"
                }`}
              >
                {s.value}
              </div>
              <div className="mt-1 font-mono text-[11px] uppercase tracking-wider text-[#9e94be]">
                {s.label}
              </div>
            </li>
          ))}
        </ul>

        {/* Legend */}
        <div className="mt-5 flex flex-wrap items-center gap-3 font-mono text-[11px] text-[#a49bc4]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden />
            Core (90%+)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-violet-400" aria-hidden />
            Proficient (80–89%)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-sky-400" aria-hidden />
            Working (&lt;80%)
          </span>
        </div>
      </PageHero>

      <div className="seo-fade-up seo-delay-1 space-y-12">
        {skills.categories.map((cat, idx) => (
          <section key={cat.title} aria-labelledby={`skill-${cat.title}`}>
            <SectionHeading
              id={`skill-${cat.title}`}
              eyebrow={`${cat.skills.length} Technologies`}
              icon={
                idx % 2 === 0 ? (
                  <Cpu className="h-3.5 w-3.5 text-emerald-400" aria-hidden />
                ) : (
                  <Layers className="h-3.5 w-3.5 text-violet-300" aria-hidden />
                )
              }
              title={cat.title}
            />

            <ul className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {cat.skills.map((s) => {
                const pct = Math.max(0, Math.min(100, s.level))
                const tier = skillTier(pct)
                return (
                  <li key={s.name} className="seo-glass seo-glass-hover rounded-xl p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#f7f5ff]">{s.name}</span>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${tier.badgeClass}`}
                        >
                          {tier.label}
                        </span>
                        <span className="font-mono text-xs text-[#a49bc4]">{pct}%</span>
                      </div>
                    </div>
                    <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#130e24]">
                      <div
                        className={`h-full rounded-full ${tier.barClass}`}
                        style={{ width: `${pct}%` }}
                        aria-hidden
                      />
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </div>

      <OsPromoBanner
        hintCommand="hire"
        description="Explore this same technical toolkit inside the FX-01 Desktop Hire Me window — with interactive resume download and direct contact."
      />
    </PageShell>
  )
}
