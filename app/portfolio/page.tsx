/**
 * /portfolio — accessible hub page that mirrors the OS shell in semantic HTML.
 * Linked from the homepage sr-only fallback and the not-found page. Acts as
 * the primary entry point for search engines and AI crawlers.
 */

import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Code2,
  FolderGit2,
  GraduationCap,
  Layers,
  Mail,
  MapPin,
  Monitor,
  Sparkles,
  Trophy,
  User,
} from "lucide-react"
import { PageShell, Breadcrumbs } from "@/components/seo/page-shell"
import { OsPromoBanner, PageHero, SectionHeading } from "@/components/seo/seo-ui"
import { JsonLd, breadcrumbsSchema, personSchema, websiteSchema } from "@/lib/portfolio/json-ld"
import { getAchievements, getBiography, getExperience, getSkills } from "@/lib/portfolio/content"
import { getIdentity } from "@/lib/portfolio/identity"
import {
  getAllProjects,
  getFeaturedProjectsWithPresentation,
  getProjectPresentation,
} from "@/lib/portfolio/projects"
import { SITE_URL } from "@/config/constants"

export const metadata: Metadata = {
  title: "Portfolio",
  description:
    "An accessible, no-JS index of Kazim Abbas's (FedxD) portfolio: identity, projects, skills, experience, education, achievements, and contact details. The same content is also available as an interactive OS-style portfolio at the homepage.",
  alternates: { canonical: "/portfolio" },
  openGraph: {
    title: "Portfolio — Kazim Abbas (FedxD)",
    description: "An accessible index of projects, skills, achievements, experience, and contact details.",
    url: `${SITE_URL}/portfolio`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Portfolio — Kazim Abbas (FedxD)",
    description: "Accessible portfolio index — same data as the OS, no JS required.",
  },
}

export default function PortfolioHubPage() {
  const identity = getIdentity()
  const biography = getBiography()
  const skills = getSkills()
  const experience = getExperience()
  const achievements = getAchievements()
  const projects = getAllProjects()
  const featuredProjects = getFeaturedProjectsWithPresentation()
  const featuredSlugs = new Set(featuredProjects.map((f) => f.summary.slug))
  const moreProjects = projects.filter((p) => !featuredSlugs.has(p.slug)).slice(0, 6)

  const breadcrumbs = breadcrumbsSchema([
    { name: "Home", path: "/" },
    { name: "Portfolio", path: "/portfolio" },
  ])

  const topSkills = skills.categories.flatMap((c) => c.skills.map((s) => s.name)).slice(0, 18)

  const quickStats = [
    { label: "Open-Source Projects", value: `${projects.length}`, tone: "text-violet-300" },
    { label: "Hackathon Awards", value: `${achievements.achievements.length}`, tone: "text-emerald-300" },
    { label: "Skill Categories", value: `${skills.categories.length}`, tone: "text-violet-300" },
    { label: "Based In", value: identity.location.city, tone: "text-emerald-300" },
  ]

  return (
    <PageShell activePath="/portfolio">
      <JsonLd schema={breadcrumbs} />
      <JsonLd schema={personSchema()} />
      <JsonLd schema={websiteSchema()} />

      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Portfolio" }]} />

      <PageHero
        eyebrow="Portfolio Hub"
        eyebrowIcon={<Layers className="h-3.5 w-3.5" aria-hidden />}
        statusBadge="Open to Remote Backend & AI Roles"
        title={`${identity.canonicalName} · Portfolio`}
        subtitle={`${identity.jobTitle} · ${identity.location.city}, Pakistan`}
        description={identity.shortBio}
      >
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/projects"
            className="group inline-flex items-center gap-2 rounded-xl border border-violet-300/40 bg-violet-500/20 px-4 py-2.5 font-mono text-xs font-semibold text-[#f7f5ff] shadow-[0_0_24px_rgba(167,139,250,0.2)] transition hover:border-violet-300/65 hover:bg-violet-500/30"
          >
            <FolderGit2 className="h-4 w-4 text-violet-300" aria-hidden />
            <span>Explore {projects.length} Projects</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 rounded-xl border border-violet-300/20 bg-[#17112a]/80 px-4 py-2.5 font-mono text-xs font-semibold text-[#e2ddf3] transition hover:border-emerald-400/45 hover:text-emerald-200"
          >
            <Mail className="h-4 w-4 text-emerald-400" aria-hidden />
            <span>Get in Touch</span>
          </Link>
          <Link
            href={SITE_URL}
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-400/10 px-4 py-2.5 font-mono text-xs font-semibold text-emerald-300 transition hover:border-emerald-300/60 hover:bg-emerald-400/20"
          >
            <Monitor className="h-4 w-4" aria-hidden />
            <span>Boot FX-01 Desktop</span>
          </Link>
        </div>

        <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {quickStats.map((stat) => (
            <div key={stat.label} className="seo-glass rounded-xl p-4">
              <dt className="font-mono text-[11px] uppercase tracking-wider text-[#9e94be]">
                {stat.label}
              </dt>
              <dd className={`mt-1.5 font-mono text-2xl font-bold tracking-tight ${stat.tone}`}>
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </PageHero>

      {/* Featured Projects Spotlight */}
      <section aria-labelledby="featured-projects-heading" className="seo-fade-up seo-delay-1 mt-14">
        <SectionHeading
          id="featured-projects-heading"
          eyebrow="Featured Work"
          icon={<Sparkles className="h-3.5 w-3.5 text-emerald-400" aria-hidden />}
          title="Highlighted Projects"
          subtitle={`${projects.length} open-source projects across Python, Django, TypeScript, C++, AI voice pipelines, custom languages, and Linux tooling.`}
          action={{ href: "/projects", label: `Browse all ${projects.length} projects` }}
        />

        <div className="grid gap-5 md:grid-cols-2">
          {featuredProjects.map(({ summary, presentation }) => {
            const cover = presentation.screenshots[0]
            return (
              <article
                key={summary.slug}
                className="seo-glass seo-glass-hover group flex h-full flex-col overflow-hidden rounded-2xl"
                style={{ borderColor: presentation.theme.border }}
              >
                <div
                  className="h-1 w-full"
                  style={{
                    background: `linear-gradient(90deg, ${presentation.theme.accent}, ${presentation.theme.accentSecondary})`,
                  }}
                />
                {cover && (
                  <Link
                    href={`/projects/${summary.slug}`}
                    className="relative block aspect-[16/9] w-full overflow-hidden border-b border-violet-300/12 bg-[#0b0716]"
                    tabIndex={-1}
                  >
                    <Image
                      src={cover.src}
                      alt={`${summary.title} — ${cover.caption}`}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover object-top transition duration-300 group-hover:scale-[1.03]"
                    />
                  </Link>
                )}

                <div className="flex flex-1 flex-col p-6">
                  <div className="mb-2.5 flex flex-wrap items-center gap-2">
                    <span
                      className="rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold"
                      style={{
                        backgroundColor: `color-mix(in srgb, ${presentation.theme.accent} 16%, transparent)`,
                        color: presentation.theme.accentSecondary,
                      }}
                    >
                      {presentation.categoryLabel}
                    </span>
                    {summary.badge && (
                      <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-0.5 font-mono text-[11px] text-amber-200">
                        {summary.badge}
                      </span>
                    )}
                  </div>

                  <h3 className="text-xl font-bold tracking-tight text-[#f7f5ff]">
                    <Link
                      href={`/projects/${summary.slug}`}
                      className="transition hover:text-violet-300"
                    >
                      {summary.title}
                    </Link>
                  </h3>

                  <p className="mt-2 flex-1 text-sm leading-6 text-[#d5cde8]">
                    {summary.shortDescription}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {summary.tech.slice(0, 5).map((t) => (
                      <span
                        key={t}
                        className="rounded-md border border-violet-300/12 bg-[#120d22]/90 px-2 py-0.5 font-mono text-[11px] text-[#b9afd4]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-violet-300/10 pt-4 font-mono text-xs">
                    <Link
                      href={`/projects/${summary.slug}`}
                      className="inline-flex items-center gap-1.5 font-semibold transition hover:brightness-125"
                      style={{ color: presentation.theme.accentSecondary }}
                    >
                      <span>Read case study</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                    </Link>
                    {summary.github && (
                      <a
                        href={summary.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#a49bc4] transition hover:text-[#f7f5ff]"
                      >
                        <span>GitHub</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            )
          })}
        </div>

        {/* Compact index of additional projects */}
        <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {moreProjects.map((p) => {
            const pres = getProjectPresentation(p.slug)
            return (
              <li key={p.slug}>
                <Link
                  href={`/projects/${p.slug}`}
                  className="seo-glass seo-glass-hover flex h-full flex-col rounded-xl p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 font-semibold text-[#f7f5ff]">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: pres.theme.accent }}
                        aria-hidden
                      />
                      <span>{p.title}</span>
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#8e84b0]" aria-hidden />
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-[#a49bc4]">
                    {p.shortDescription}
                  </p>
                </Link>
              </li>
            )
          })}
        </ul>
      </section>

      {/* Bento Row: Who I Am + Awards */}
      <div className="seo-fade-up seo-delay-2 mt-14 grid gap-6 lg:grid-cols-12">
        <section
          aria-labelledby="who-heading"
          className="seo-glass flex flex-col justify-between rounded-2xl p-6 lg:col-span-7"
        >
          <div>
            <div className="mb-2 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-violet-300">
              <User className="h-3.5 w-3.5" aria-hidden />
              <span>Who I Am</span>
            </div>
            <h2 id="who-heading" className="text-xl font-bold tracking-tight text-[#f7f5ff]">
              Backend engineer &amp; applied-AI builder
            </h2>
            <p className="mt-3 text-[15px] leading-7 text-[#e2ddf3]">{extractLead(biography)}</p>
          </div>
          <p className="mt-5 pt-2">
            <Link
              href="/about"
              className="group inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-violet-300 transition hover:text-emerald-300"
            >
              <span>Read full biography</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </p>
        </section>

        <section
          aria-labelledby="awards-heading"
          className="seo-glass flex flex-col justify-between rounded-2xl p-6 lg:col-span-5"
        >
          <div>
            <div className="mb-2 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-amber-300">
              <Trophy className="h-3.5 w-3.5" aria-hidden />
              <span>Recognition</span>
            </div>
            <h2 id="awards-heading" className="text-xl font-bold tracking-tight text-[#f7f5ff]">
              Awards &amp; Hackathons
            </h2>
            <ul className="mt-4 space-y-3">
              {achievements.achievements.map((a) => (
                <li
                  key={a.title}
                  className="rounded-xl border border-amber-400/20 bg-amber-400/[0.05] p-3.5"
                >
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                    <span className="font-semibold text-amber-300">{a.position}</span>
                    <span className="text-[#a49bc4]">{a.year}</span>
                  </div>
                  <div className="mt-1 text-sm font-semibold text-[#f7f5ff]">{a.title}</div>
                </li>
              ))}
            </ul>
          </div>
          <p className="mt-5 pt-2">
            <Link
              href="/achievements"
              className="group inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-violet-300 transition hover:text-emerald-300"
            >
              <span>View full achievements</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </p>
        </section>
      </div>

      {/* Skills Pill Cloud */}
      <section aria-labelledby="skills-hub-heading" className="seo-fade-up seo-delay-3 mt-14">
        <SectionHeading
          id="skills-hub-heading"
          eyebrow="Technical Toolkit"
          icon={<Code2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden />}
          title="Skills & Technologies"
          subtitle={`${topSkills.length} highlighted technologies across ${skills.categories.length} engineering categories.`}
          action={{ href: "/skills", label: "Full skill breakdown" }}
        />

        <div className="seo-glass rounded-2xl p-6">
          <ul className="flex flex-wrap gap-2">
            {topSkills.map((s, idx) => (
              <li
                key={s}
                className={
                  idx < 6
                    ? "rounded-lg border border-emerald-400/28 bg-emerald-400/10 px-3 py-1.5 font-mono text-xs font-medium text-emerald-200"
                    : "rounded-lg border border-violet-300/16 bg-[#17112a]/85 px-3 py-1.5 font-mono text-xs text-[#d5cde8]"
                }
              >
                {s}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Experience + Education & Contact Bento */}
      <section aria-labelledby="exp-hub-heading" className="mt-14">
        <SectionHeading
          id="exp-hub-heading"
          eyebrow="Career"
          icon={<Briefcase className="h-3.5 w-3.5 text-violet-300" aria-hidden />}
          title="Experience"
          subtitle={`${experience.experiences.length} documented engineering & management roles.`}
          action={{ href: "/experience", label: "Full timeline" }}
        />

        <div className="grid gap-4 md:grid-cols-2">
          {experience.experiences.map((exp) => (
            <article key={`${exp.company}-${exp.role}`} className="seo-glass seo-glass-hover rounded-2xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                <span className="text-[#a49bc4]">{exp.period}</span>
                {exp.current && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-400/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden />
                    Current
                  </span>
                )}
              </div>
              <h3 className="mt-2 text-lg font-bold tracking-tight text-[#f7f5ff]">{exp.role}</h3>
              <p className="mt-0.5 text-sm font-medium text-violet-300">{exp.company}</p>
              <p className="mt-2 line-clamp-2 text-sm leading-6 text-[#c9c0e4]">{exp.description}</p>
            </article>
          ))}
        </div>
      </section>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <section aria-labelledby="edu-hub-heading" className="seo-glass flex flex-col justify-between rounded-2xl p-6">
          <div>
            <div className="mb-2 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-violet-300">
              <GraduationCap className="h-3.5 w-3.5" aria-hidden />
              <span>Education</span>
            </div>
            <h2 id="edu-hub-heading" className="text-xl font-bold tracking-tight text-[#f7f5ff]">
              BSe Software Engineering · BUKC
            </h2>
            <p className="mt-2.5 text-sm leading-6 text-[#d5cde8]">
              Currently in Semester 1 of the BSe program at Bahria University Karachi Campus (2026–2030),
              enrolled in parallel with continuous self-teaching since 2023.
            </p>
          </div>
          <p className="mt-5">
            <Link
              href="/education"
              className="group inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-violet-300 transition hover:text-emerald-300"
            >
              <span>Full education path</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </p>
        </section>

        <section aria-labelledby="contact-hub-heading" className="seo-glass flex flex-col justify-between rounded-2xl p-6">
          <div>
            <div className="mb-2 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-emerald-300">
              <MapPin className="h-3.5 w-3.5" aria-hidden />
              <span>Contact · Replies in 24–48h</span>
            </div>
            <h2 id="contact-hub-heading" className="text-xl font-bold tracking-tight text-[#f7f5ff]">
              Let&apos;s build something real
            </h2>
            <p className="mt-2.5 text-sm leading-6 text-[#d5cde8]">
              Open to remote backend roles, applied-AI engineering, freelance work, contract assignments,
              and interesting open-source collaborations.
            </p>
          </div>
          <p className="mt-5">
            <Link
              href="/contact"
              className="group inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-emerald-300 transition hover:text-emerald-200"
            >
              <span>Contact details &amp; channels</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </p>
        </section>
      </div>

      <OsPromoBanner
        hintCommand="help"
        description="The full portfolio experience — CRT boot sequence, Hyprland-style glass apps, themed multi-view project explorer, interactive terminal, and mini-games — lives inside the simulated FX-01 operating system at the homepage."
      />
    </PageShell>
  )
}

// Read the first paragraph of about.md.
function extractLead(md: string): string {
  const lines = (md ?? "").split(/\r?\n/)
  const collected: string[] = []
  for (const line of lines) {
    const t = line.trim()
    if (!t) {
      if (collected.length > 0) break
      continue
    }
    if (t.startsWith("# ")) {
      collected.length = 0
      continue
    }
    if (t.startsWith("## ")) break
    if (t.startsWith("> ")) continue
    collected.push(t.replace(/\*\*([^*]+)\*\*/g, "$1"))
  }
  return collected.join(" ").trim()
}
