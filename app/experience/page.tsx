import type { Metadata } from "next"
import { Briefcase, CheckCircle2, Compass, MapPin, Sparkles } from "lucide-react"
import { PageShell, Breadcrumbs } from "@/components/seo/page-shell"
import { OsPromoBanner, PageHero, SectionHeading } from "@/components/seo/seo-ui"
import { JsonLd, breadcrumbsSchema } from "@/lib/portfolio/json-ld"
import { getExperience } from "@/lib/portfolio/content"
import { SITE_URL } from "@/config/constants"

export const metadata: Metadata = {
  title: "Experience",
  description:
    "Professional experience of Kazim Abbas (FedxD): backend and content creation roles across KayzBlog and Disutils, plus leadership and growth skills gained.",
  alternates: { canonical: "/experience" },
  openGraph: {
    title: "Experience — Kazim Abbas (FedxD)",
    description: "Backend engineering and content creation experience timeline.",
    url: `${SITE_URL}/experience`,
    type: "profile",
  },
  twitter: {
    card: "summary_large_image",
    title: "Experience — Kazim Abbas (FedxD)",
    description: "Backend engineering and content creation experience timeline.",
  },
}

export default function ExperiencePage() {
  const experience = getExperience()

  const breadcrumbs = breadcrumbsSchema([
    { name: "Home", path: "/" },
    { name: "Experience", path: "/experience" },
  ])

  return (
    <PageShell activePath="/experience">
      <JsonLd schema={breadcrumbs} />

      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Experience" }]} />

      <PageHero
        eyebrow="Work History"
        eyebrowIcon={<Briefcase className="h-3.5 w-3.5" aria-hidden />}
        statusBadge={`${experience.experiences.length} Documented Roles`}
        title="Experience"
        subtitle={experience.header.subtitle}
      />

      <ol className="seo-fade-up seo-delay-1 relative space-y-8 pl-7">
        <div
          className="seo-timeline-line absolute bottom-3 left-[5px] top-3 w-[2px] rounded-full"
          aria-hidden
        />

        {experience.experiences.map((exp) => (
          <li key={`${exp.company}-${exp.role}`} className="relative">
            <span
              className={`absolute -left-[27px] top-7 h-3.5 w-3.5 rounded-full border-2 border-[#090612] ${
                exp.current
                  ? "bg-emerald-400 shadow-[0_0_14px_rgba(60,242,138,0.8)]"
                  : "bg-violet-400 shadow-[0_0_12px_rgba(167,139,250,0.75)]"
              }`}
              aria-hidden
            />

            <article className="seo-glass rounded-2xl p-6 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md border border-violet-300/20 bg-[#130e24] px-2.5 py-0.5 text-violet-200">
                    {exp.period}
                  </span>
                  <span className="rounded-md border border-violet-300/12 bg-[#130e24]/70 px-2.5 py-0.5 text-[#a49bc4]">
                    {exp.type}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#a49bc4]">
                    <MapPin className="h-3 w-3 text-violet-400" aria-hidden />
                    <span>{exp.location}</span>
                  </span>
                </div>

                {exp.current && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-400/12 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#3cf28a]" aria-hidden />
                    Current
                  </span>
                )}
              </div>

              <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#f7f5ff]">{exp.role}</h2>
              <p className="mt-1 text-base font-medium text-violet-300">{exp.company}</p>
              <p className="mt-3 text-[15px] leading-7 text-[#e2ddf3]">{exp.description}</p>

              <div className="mt-6 grid gap-5 border-t border-violet-300/12 pt-5 md:grid-cols-2">
                <div>
                  <h3 className="font-mono text-xs font-semibold uppercase tracking-widest text-violet-300">
                    Responsibilities
                  </h3>
                  <ul className="mt-3 space-y-2 text-sm leading-6 text-[#d5cde8]">
                    {exp.responsibilities.map((r, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-400" aria-hidden />
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-300">
                    Key Achievements
                  </h3>
                  <ul className="mt-3 space-y-2 text-sm leading-6 text-[#e2ddf3]">
                    {exp.achievements.map((a, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-400" aria-hidden />
                        <span>{a}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <p className="mt-5 flex flex-wrap gap-1.5 border-t border-violet-300/10 pt-4">
                {exp.tech.map((t) => (
                  <span
                    key={t}
                    className="rounded-md border border-violet-300/15 bg-[#120d22]/90 px-2.5 py-0.5 font-mono text-[11px] text-[#c0b6da]"
                  >
                    {t}
                  </span>
                ))}
              </p>
            </article>
          </li>
        ))}
      </ol>

      <section aria-labelledby="skills-gained-heading" className="mt-16">
        <SectionHeading
          id="skills-gained-heading"
          eyebrow="Growth"
          icon={<Sparkles className="h-3.5 w-3.5 text-emerald-400" aria-hidden />}
          title="Skills Gained"
        />

        <div className="grid gap-4 sm:grid-cols-3">
          {experience.skillsGained.map((sg) => (
            <article key={sg.category} className="seo-glass seo-glass-hover rounded-2xl p-5">
              <div className="mb-3 flex items-center gap-2">
                <Compass className="h-4 w-4 text-violet-300" aria-hidden />
                <h3 className="font-mono text-xs font-semibold uppercase tracking-widest text-violet-300">
                  {sg.category}
                </h3>
              </div>
              <ul className="space-y-2 text-sm leading-6 text-[#e2ddf3]">
                {sg.items.map((it) => (
                  <li key={it} className="flex items-start gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" aria-hidden />
                    <span>{it}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <OsPromoBanner
        hintCommand="about"
        description="View this experience timeline inside the FX-01 Desktop About window or jump straight into the terminal."
      />
    </PageShell>
  )
}
