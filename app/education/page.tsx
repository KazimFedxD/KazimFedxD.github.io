import type { Metadata } from "next"
import { BookOpen, GraduationCap, Lightbulb, MapPin, Sparkles } from "lucide-react"
import { PageShell, Breadcrumbs } from "@/components/seo/page-shell"
import { OsPromoBanner, PageHero, SectionHeading } from "@/components/seo/seo-ui"
import { JsonLd, breadcrumbsSchema } from "@/lib/portfolio/json-ld"
import { getEducation } from "@/lib/portfolio/content"
import { SITE_URL } from "@/config/constants"

export const metadata: Metadata = {
  title: "Education",
  description:
    "Education path of Kazim Abbas (FedxD): BSe Software Engineering at Bahria University Karachi Campus (BUKC, 2026-2030), Intermediate Computer Science (Fatimiyah Boys College), and parallel self-taught learning.",
  alternates: { canonical: "/education" },
  openGraph: {
    title: "Education — Kazim Abbas (FedxD)",
    description: "Bachelor's program and self-taught learning trajectory.",
    url: `${SITE_URL}/education`,
    type: "profile",
  },
  twitter: {
    card: "summary_large_image",
    title: "Education — Kazim Abbas (FedxD)",
    description: "Bachelor's program and self-taught learning trajectory.",
  },
}

export default function EducationPage() {
  const education = getEducation()

  const breadcrumbs = breadcrumbsSchema([
    { name: "Home", path: "/" },
    { name: "Education", path: "/education" },
  ])

  return (
    <PageShell activePath="/education">
      <JsonLd schema={breadcrumbs} />

      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Education" }]} />

      <PageHero
        eyebrow="Academic & Self-Taught Path"
        eyebrowIcon={<GraduationCap className="h-3.5 w-3.5" aria-hidden />}
        statusBadge="BSe Software Engineering · 2026–2030"
        title="Education"
        subtitle={education.header.subtitle}
      />

      {/* Formal Education */}
      <section aria-labelledby="formal-heading" className="seo-fade-up seo-delay-1 mb-16">
        <SectionHeading
          id="formal-heading"
          eyebrow="Degrees & Credentials"
          icon={<GraduationCap className="h-3.5 w-3.5 text-emerald-400" aria-hidden />}
          title="Formal Education"
        />

        <ul className="space-y-6">
          {education.formalEducation.map((ed) => (
            <li
              key={ed.degree}
              className={`seo-glass rounded-2xl border-l-2 p-6 sm:p-7 ${
                ed.current ? "border-l-emerald-400" : "border-l-violet-400"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-md border border-violet-300/20 bg-[#130e24] px-2.5 py-0.5 text-violet-200">
                    {ed.period}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#a49bc4]">
                    <MapPin className="h-3 w-3 text-violet-400" aria-hidden />
                    <span>{ed.location}</span>
                  </span>
                </div>

                {ed.current ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-400/12 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#3cf28a]" aria-hidden />
                    Current
                  </span>
                ) : (
                  <span className="rounded-full border border-violet-300/20 bg-violet-500/12 px-3 py-0.5 text-[11px] text-violet-200">
                    {ed.status}
                  </span>
                )}
              </div>

              <h3 className="mt-3 text-xl font-bold tracking-tight text-[#f7f5ff] sm:text-2xl">
                {ed.degree}
              </h3>
              <p className="mt-1 text-base font-medium text-violet-300">{ed.institution}</p>
              <p className="mt-3 text-[15px] leading-7 text-[#e2ddf3]">{ed.description}</p>

              {ed.courses.length > 0 && (
                <div className="mt-5 border-t border-violet-300/12 pt-4">
                  <h4 className="font-mono text-xs font-semibold uppercase tracking-widest text-violet-300">
                    Key Coursework
                  </h4>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {ed.courses.map((c) => (
                      <li
                        key={c}
                        className="rounded-lg border border-violet-300/15 bg-[#120d22]/90 px-3 py-1 font-mono text-xs text-[#d5cde8]"
                      >
                        {c}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {ed.current && (
                <p className="mt-4 inline-block rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1 font-mono text-xs text-emerald-200">
                  {ed.status}
                </p>
              )}
            </li>
          ))}
        </ul>
      </section>

      {/* Self-Taught Learning */}
      <section aria-labelledby="self-heading" className="mb-16">
        <SectionHeading
          id="self-heading"
          eyebrow="Continuous Practice"
          icon={<BookOpen className="h-3.5 w-3.5 text-violet-300" aria-hidden />}
          title="Self-Taught Learning"
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {education.selfLearning.map((sl) => (
            <article key={sl.category} className="seo-glass seo-glass-hover rounded-2xl p-5">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-widest text-violet-300">
                {sl.category}
              </h3>
              <ul className="mt-3.5 space-y-2 text-sm leading-6 text-[#e2ddf3]">
                {sl.topics.map((t) => (
                  <li key={t} className="flex items-start gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" aria-hidden />
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {/* Learning Philosophy */}
      <section
        aria-labelledby="philosophy-heading"
        className="seo-glass relative overflow-hidden rounded-2xl border-violet-400/30 p-6 sm:p-8"
      >
        <div
          className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full blur-3xl"
          style={{ background: "radial-gradient(circle, rgba(60, 242, 138, 0.16) 0%, transparent 70%)" }}
          aria-hidden
        />
        <div className="relative">
          <div className="mb-2 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-emerald-300">
            <Lightbulb className="h-3.5 w-3.5" aria-hidden />
            <span>Learning Philosophy</span>
          </div>
          <h2 id="philosophy-heading" className="text-2xl font-bold tracking-tight text-[#f7f5ff]">
            {education.philosophy.title}
          </h2>
          <p className="mt-3 max-w-3xl text-[15px] leading-7 text-[#e2ddf3]">
            {education.philosophy.body}
          </p>
          <ul className="mt-5 flex flex-wrap gap-2">
            {education.philosophy.tags.map((t) => (
              <li
                key={t}
                className="inline-flex items-center gap-1.5 rounded-full border border-violet-300/22 bg-violet-500/14 px-3 py-1 font-mono text-xs text-violet-200"
              >
                <Sparkles className="h-3 w-3 text-emerald-300" aria-hidden />
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <OsPromoBanner
        hintCommand="about"
        description="Explore this education timeline alongside interactive project windows inside the FX-01 Desktop environment."
      />
    </PageShell>
  )
}
