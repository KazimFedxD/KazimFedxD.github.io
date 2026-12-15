import type { Metadata } from "next"
import Link from "next/link"
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  CheckCircle2,
  Code2,
  Compass,
  Mail,
  ShieldCheck,
  Sparkles,
  Trophy,
  User,
} from "lucide-react"
import { PageShell, Breadcrumbs } from "@/components/seo/page-shell"
import { OsPromoBanner, PageHero, SectionHeading } from "@/components/seo/seo-ui"
import { JsonLd, aboutGraphSchema, breadcrumbsSchema } from "@/lib/portfolio/json-ld"
import { getAchievements, getBiography, getContact, getExperience, getSkills } from "@/lib/portfolio/content"
import { getIdentity } from "@/lib/portfolio/identity"
import { getLastModifiedForFiles } from "@/lib/portfolio/dates"
import { parseInlineTokens } from "@/lib/portfolio/legal-inline"
import { buildPageMetadata } from "@/lib/portfolio/metadata"

export const metadata: Metadata = buildPageMetadata({
  title: "About — Backend & AI Engineer",
  description:
    "Kazim Abbas (FedxD), backend and applied-AI engineer in Karachi, Pakistan. BSe Software Engineering at Bahria University. Python, Django, TypeScript, .NET, PostgreSQL, agent tooling and voice AI.",
  canonicalPath: "/about",
  ogType: "profile",
  ogImage: "/og/about.png",
  ogImageAlt: "About Kazim Abbas (FedxD) — Backend and Applied-AI Engineer",
})

export default function AboutPage() {
  const identity = getIdentity()
  const skills = getSkills()
  const experience = getExperience()
  const achievements = getAchievements()
  const contact = getContact()
  const biography = getBiography()

  const aboutLastMod = getLastModifiedForFiles([
    "portfolio_data/content/about.ts",
    "lib/portfolio/identity.ts",
    "app/about/page.tsx",
  ])
    .toISOString()
    .slice(0, 10)

  const breadcrumbs = breadcrumbsSchema([
    { name: "Home", path: "/" },
    { name: "About", path: "/about" },
  ])
  const entityGraph = aboutGraphSchema({
    dateCreated: "2026-10-11",
    dateModified: aboutLastMod,
  })

  const sections = splitMarkdown(biography)

  return (
    <PageShell activePath="/about">
      <JsonLd schema={breadcrumbs} />
      <JsonLd schema={entityGraph} />

      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "About" }]} />

      <PageHero
        eyebrow="Entity Home & Biography"
        eyebrowIcon={<User className="h-3.5 w-3.5" aria-hidden />}
        statusBadge={`${identity.location.city}, Pakistan · ${identity.location.timezone} · Remote-Ready`}
        title={`${identity.canonicalName} (${identity.additionalName})`}
        subtitle={`${identity.jobTitle} · ${identity.alumniOf.name}`}
      >
        {/* First-150-words Entity Home declarative summary (4 foundational facts + verified rel="me" profiles) */}
        <div className="seo-glass rounded-2xl border-l-2 border-l-emerald-400 p-5 sm:p-6">
          <p className="text-[15.5px] leading-7 text-[#f2edff]">
            <strong className="seo-strong">Kazim Abbas</strong> (online handle{" "}
            <strong className="seo-strong">FedxD</strong>, GitHub{" "}
            <code className="rounded border border-violet-300/20 bg-[#151026] px-1.5 py-0.5 font-mono text-xs text-emerald-300">
              {identity.homepageHandle}
            </code>
            ) is a <strong className="seo-strong">backend and applied-AI engineer</strong> based in{" "}
            <strong className="seo-strong">Karachi, Pakistan</strong>, pursuing a{" "}
            {identity.alumniOf.program} at{" "}
            <strong className="seo-strong">{identity.alumniOf.name}</strong> ({identity.alumniOf.period})
            and serving as {identity.worksFor.role} at <strong className="seo-strong">{identity.worksFor.name}</strong>.
            He engineers production systems in Python, Django, PostgreSQL, WebSockets, voice-first AI
            pipelines (Deepgram, Groq, ElevenLabs), and Linux desktop tooling, and is{" "}
            <Link href="/hire" className="text-emerald-300 underline decoration-emerald-400/50 underline-offset-4 hover:text-emerald-200">
              available for remote backend roles and freelance backend/AI work
            </Link>
            . Verifiable proof includes{" "}
            <Link href="/projects/teachback" className="text-violet-300 underline decoration-violet-400/50 underline-offset-4 hover:text-emerald-300">
              TeachBack
            </Link>{" "}
            (Best Use of AI, AI Preneur &apos;26),{" "}
            <Link href="/projects/skyntel" className="text-violet-300 underline decoration-violet-400/50 underline-offset-4 hover:text-emerald-300">
              Skyntel
            </Link>{" "}
            (2nd Place, NASA Space Apps Challenge Karachi 2025), and{" "}
            <Link href="/projects/fedxd-data-container-fxdc" className="text-violet-300 underline decoration-violet-400/50 underline-offset-4 hover:text-emerald-300">
              FxDC
            </Link>{" "}
            on PyPI.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-violet-300/12 pt-4">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
              <span>Verified Profiles:</span>
            </span>
            {identity.verifiedProfiles.map((profile) => (
              <a
                key={profile.url}
                href={profile.url}
                target="_blank"
                rel="me noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 font-mono text-xs font-medium text-emerald-200 transition hover:border-emerald-300/60 hover:bg-emerald-400/20"
              >
                <span>{profile.label} ({profile.handle})</span>
                <ArrowUpRight className="h-3 w-3" aria-hidden />
              </a>
            ))}
            <a
              href={`mailto:${identity.email}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-violet-300/25 bg-violet-500/12 px-3 py-1 font-mono text-xs text-violet-200 transition hover:border-violet-300/50"
            >
              <span>{identity.email}</span>
            </a>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          <span className="font-mono text-[#9e94be]">Also indexed as:</span>
          {identity.alternateName.map((alias) => (
            <span
              key={alias}
              className="rounded-full border border-violet-300/18 bg-[#17112a]/80 px-2.5 py-0.5 font-mono text-[#d5cde8]"
            >
              {alias}
            </span>
          ))}
        </div>
      </PageHero>

      {/* Editorial Neon Bento Biography */}
      <section aria-labelledby="biography-heading" className="seo-fade-up seo-delay-1 space-y-10">
        <SectionHeading
          id="biography-heading"
          eyebrow="The Story"
          icon={<Sparkles className="h-3.5 w-3.5 text-emerald-400" aria-hidden />}
          title="Biography"
        />

        {sections.map((section, idx) => (
          <BioSectionView key={section.heading ?? `intro-${idx}`} section={section} />
        ))}
      </section>

      {/* Skills Snapshot */}
      <section aria-labelledby="skills-heading" className="mt-16">
        <SectionHeading
          id="skills-heading"
          eyebrow="Toolkit"
          icon={<Code2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden />}
          title="Skills & Tech"
          subtitle="A working toolkit spanning backend systems, applied AI, and Linux desktop development."
          action={{ href: "/skills", label: `View all ${skills.categories.length} categories` }}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          {skills.categories.slice(0, 4).map((cat) => (
            <article key={cat.title} className="seo-glass seo-glass-hover rounded-2xl p-5">
              <h3 className="mb-3.5 font-mono text-xs font-semibold uppercase tracking-widest text-violet-300">
                {cat.title}
              </h3>
              <ul className="flex flex-wrap gap-2">
                {cat.skills.map((s) => (
                  <li
                    key={s.name}
                    className={
                      s.level >= 90
                        ? "rounded-lg border border-emerald-400/28 bg-emerald-400/10 px-2.5 py-1 font-mono text-xs text-emerald-200"
                        : "rounded-lg border border-violet-300/15 bg-[#151026]/90 px-2.5 py-1 font-mono text-xs text-[#d5cde8]"
                    }
                  >
                    {s.name}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      {/* Experience Timeline */}
      <section aria-labelledby="experience-heading" className="mt-16">
        <SectionHeading
          id="experience-heading"
          eyebrow="Timeline"
          icon={<Briefcase className="h-3.5 w-3.5 text-violet-300" aria-hidden />}
          title="Experience"
          action={{ href: "/experience", label: "Full experience timeline" }}
        />

        <ol className="relative space-y-6 pl-7">
          <div
            className="seo-timeline-line absolute bottom-2 left-[5px] top-2 w-[2px] rounded-full"
            aria-hidden
          />
          {experience.experiences.map((exp) => (
            <li key={`${exp.company}-${exp.role}`} className="relative">
              <span
                className="absolute -left-[27px] top-6 h-3 w-3 rounded-full border-2 border-[#090612] bg-emerald-400 shadow-[0_0_12px_rgba(60,242,138,0.7)]"
                aria-hidden
              />
              <div className="seo-glass rounded-2xl p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                  <span className="text-[#a49bc4]">{exp.period}</span>
                  {exp.current && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-400/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden />
                      Current
                    </span>
                  )}
                </div>
                <h3 className="mt-2 text-lg font-bold text-[#f7f5ff]">
                  {exp.role} <span className="text-violet-300">· {exp.company}</span>
                </h3>
                <p className="mt-2 text-[15px] leading-7 text-[#d5cde8]">{exp.description}</p>
                <ul className="mt-3 space-y-1.5 text-sm leading-6 text-[#e2ddf3]">
                  {exp.achievements.map((a, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-400" aria-hidden />
                      <span>{a}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 flex flex-wrap gap-1.5">
                  {exp.tech.map((t) => (
                    <span
                      key={t}
                      className="rounded-md border border-violet-300/15 bg-[#120d22]/90 px-2 py-0.5 font-mono text-[11px] text-[#b9afd4]"
                    >
                      {t}
                    </span>
                  ))}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Awards */}
      <section aria-labelledby="achievements-heading" className="mt-16">
        <SectionHeading
          id="achievements-heading"
          eyebrow="Milestones"
          icon={<Trophy className="h-3.5 w-3.5 text-amber-300" aria-hidden />}
          title="Awards & Recognition"
          action={{ href: "/achievements", label: "More on achievements" }}
        />

        <ul className="grid gap-4 sm:grid-cols-2">
          {achievements.achievements.map((ach) => (
            <li
              key={ach.title}
              className="seo-glass seo-glass-hover rounded-2xl border-amber-400/20 p-5"
            >
              <div className="flex items-center justify-between gap-2 font-mono text-xs">
                <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-0.5 text-amber-300">
                  {ach.position}
                </span>
                <span className="text-[#a49bc4]">{ach.year}</span>
              </div>
              <h3 className="mt-3 text-lg font-bold text-[#f7f5ff]">{ach.title}</h3>
              <p className="mt-2 text-sm leading-6 text-[#d5cde8]">{ach.description}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Contact CTA */}
      <section aria-labelledby="contact-heading" className="seo-glass mt-16 flex flex-col justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center">
        <div>
          <div className="mb-1 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-emerald-300">
            <Mail className="h-3.5 w-3.5" aria-hidden />
            <span>Direct Channels</span>
          </div>
          <h2 id="contact-heading" className="text-xl font-bold tracking-tight text-[#f7f5ff]">
            Get in touch
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-[#d5cde8]">{contact.header.subtitle}</p>
        </div>
        <Link
          href="/contact"
          className="group inline-flex shrink-0 items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-400/12 px-4 py-2.5 font-mono text-xs font-semibold text-emerald-300 transition hover:border-emerald-300/65 hover:bg-emerald-400/20"
        >
          <span>Contact details</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </Link>
      </section>

      <OsPromoBanner
        hintCommand="about"
        description="The same biography also lives inside the FX-01 retro CRT workstation — complete with glass windows, interactive terminal commands, and mini-games."
      />
    </PageShell>
  )
}

// ============================================================
// Smart Editorial Neon Bento section renderer for about.md
// Mirrors the FX-01 OS About app while keeping 100% semantic HTML.
// ============================================================

interface BioSection {
  heading: string | null
  paragraphs: string[]
  listItems: string[]
}

function splitLeadItem(raw: string): { lead: string | null; body: string } {
  const m = raw.match(/^\*\*([^*]+)\*\*\s*(?:[—–-]\s*|:?\s+)(.+)$/)
  if (!m) return { lead: null, body: raw }
  return { lead: m[1].trim(), body: m[2].trim() }
}

function BioSectionView({ section }: { section: BioSection }) {
  const lower = (section.heading ?? "").toLowerCase()

  // Leading Story Card (paragraphs before first ## heading)
  if (!section.heading) {
    return (
      <article className="seo-glass relative overflow-hidden rounded-2xl border-l-2 border-l-violet-400 p-6 sm:p-7">
        <div className="space-y-4">
          {section.paragraphs.map((p, i) => (
            <p key={i} className="text-[15.5px] leading-7 text-[#e6e1f6]">
              {renderInlineReact(p)}
            </p>
          ))}
        </div>
      </article>
    )
  }

  // What I Do → 2-Column Bento Grid
  if (lower.includes("what i do") && section.listItems.length > 0) {
    return (
      <article>
        <h3 className="mb-4 flex items-center gap-2 text-xl font-bold tracking-tight text-[#f7f5ff]">
          <Compass className="h-4 w-4 text-violet-300" aria-hidden />
          <span>{section.heading}</span>
        </h3>
        <ul className="grid gap-3.5 sm:grid-cols-2">
          {section.listItems.map((item, i) => {
            const { lead, body } = splitLeadItem(item)
            const isEmerald = i % 2 === 1
            return (
              <li
                key={i}
                className="seo-glass seo-glass-hover rounded-xl p-5"
                style={{
                  borderTopColor: isEmerald
                    ? "rgba(60, 242, 138, 0.28)"
                    : "rgba(167, 139, 250, 0.28)",
                }}
              >
                {lead ? (
                  <>
                    <div
                      className={`font-mono text-xs font-semibold uppercase tracking-wider ${
                        isEmerald ? "text-emerald-300" : "text-violet-300"
                      }`}
                    >
                      {lead}
                    </div>
                    <p className="mt-2 text-sm leading-6 text-[#e2ddf3]">{renderInlineReact(body)}</p>
                  </>
                ) : (
                  <p className="text-sm leading-6 text-[#e2ddf3]">{renderInlineReact(item)}</p>
                )}
              </li>
            )
          })}
        </ul>
      </article>
    )
  }

  // Core Values → Numbered Pillar Cards (01..04)
  if ((lower.includes("core values") || lower.includes("how i work")) && section.listItems.length > 0) {
    return (
      <article>
        <h3 className="mb-4 flex items-center gap-2 text-xl font-bold tracking-tight text-[#f7f5ff]">
          <Sparkles className="h-4 w-4 text-emerald-400" aria-hidden />
          <span>{section.heading}</span>
        </h3>
        <ol className="grid gap-3.5 sm:grid-cols-2">
          {section.listItems.map((item, i) => {
            const { lead, body } = splitLeadItem(item)
            const num = String(i + 1).padStart(2, "0")
            return (
              <li key={i} className="seo-glass seo-glass-hover flex items-start gap-4 rounded-xl p-5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-violet-400/30 bg-violet-500/15 font-mono text-xs font-bold text-violet-200">
                  {num}
                </span>
                <div>
                  {lead && <div className="font-semibold text-[#f7f5ff]">{lead}</div>}
                  <p className="mt-1 text-sm leading-6 text-[#d5cde8]">{renderInlineReact(body)}</p>
                </div>
              </li>
            )
          })}
        </ol>
      </article>
    )
  }

  // My Journey → Glowing Vertical Timeline
  if (lower.includes("journey") && section.listItems.length > 0) {
    return (
      <article>
        <h3 className="mb-4 text-xl font-bold tracking-tight text-[#f7f5ff]">{section.heading}</h3>
        <ol className="relative space-y-4 pl-7">
          <div
            className="seo-timeline-line absolute bottom-2 left-[5px] top-2 w-[2px] rounded-full"
            aria-hidden
          />
          {section.listItems.map((item, i) => {
            const { lead, body } = splitLeadItem(item)
            return (
              <li key={i} className="relative">
                <span
                  className="absolute -left-[27px] top-5 h-3 w-3 rounded-full border-2 border-[#090612] bg-violet-400 shadow-[0_0_10px_rgba(167,139,250,0.75)]"
                  aria-hidden
                />
                <div className="seo-glass rounded-xl p-4 sm:flex sm:items-baseline sm:gap-4">
                  {lead && (
                    <span className="inline-block shrink-0 rounded-md border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-300">
                      {lead}
                    </span>
                  )}
                  <p className="mt-2 text-sm leading-6 text-[#e2ddf3] sm:mt-0">
                    {renderInlineReact(body)}
                  </p>
                </div>
              </li>
            )
          })}
        </ol>
      </article>
    )
  }

  // GitHub Activity → Metric Strip
  if (lower.includes("github") && section.listItems.length > 0) {
    return (
      <article>
        <h3 className="mb-4 flex items-center gap-2 text-xl font-bold tracking-tight text-[#f7f5ff]">
          <Activity className="h-4 w-4 text-emerald-400" aria-hidden />
          <span>{section.heading}</span>
        </h3>
        <ul className="grid gap-3.5 sm:grid-cols-3">
          {section.listItems.map((item, i) => {
            const { lead, body } = splitLeadItem(item)
            return (
              <li key={i} className="seo-glass seo-glass-hover rounded-xl p-5">
                {lead && (
                  <div className="font-mono text-2xl font-bold tracking-tight text-emerald-300">
                    {lead}
                  </div>
                )}
                <p className="mt-2 text-sm leading-6 text-[#d5cde8]">{renderInlineReact(body)}</p>
              </li>
            )
          })}
        </ul>
      </article>
    )
  }

  // Fallback for any custom future section added to about.md
  return (
    <article className="seo-glass rounded-2xl p-6">
      <h3 className="mb-3 text-xl font-bold tracking-tight text-[#f7f5ff]">{section.heading}</h3>
      <div className="space-y-3">
        {section.paragraphs.map((p, pIdx) => (
          <p key={pIdx} className="text-[15px] leading-7 text-[#e2ddf3]">
            {renderInlineReact(p)}
          </p>
        ))}
      </div>
      {section.listItems.length > 0 && (
        <ul className="mt-3 ml-5 list-disc space-y-2 text-[15px] leading-7 text-[#e2ddf3]">
          {section.listItems.map((li, lIdx) => (
            <li key={lIdx}>{renderInlineReact(li)}</li>
          ))}
        </ul>
      )}
    </article>
  )
}

function renderInlineReact(text: string) {
  return parseInlineTokens(text).map((token, idx) => {
    switch (token.type) {
      case "bold":
        return (
          <strong key={idx} className="seo-strong">
            {token.value}
          </strong>
        )
      case "italic":
        return (
          <em key={idx} className="italic text-[#f2edff]">
            {token.value}
          </em>
        )
      case "code":
        return (
          <code
            key={idx}
            className="rounded-md border border-violet-300/20 bg-[#151026] px-1.5 py-0.5 font-mono text-xs text-emerald-300"
          >
            {token.value}
          </code>
        )
      case "link":
        return (
          <a
            key={idx}
            href={token.href}
            className="text-violet-300 underline decoration-violet-400/50 underline-offset-4 transition hover:text-emerald-300"
            rel="noopener noreferrer"
          >
            {token.label}
          </a>
        )
      default:
        return token.value
    }
  })
}

function splitMarkdown(md: string): BioSection[] {
  if (!md) return []
  const lines = md.split(/\r?\n/)
  const sections: BioSection[] = []
  let current: BioSection = { heading: null, paragraphs: [], listItems: [] }

  const flush = () => {
    if (current.heading || current.paragraphs.length || current.listItems.length) {
      sections.push(current)
    }
    current = { heading: null, paragraphs: [], listItems: [] }
  }

  for (const raw of lines) {
    const line = raw.trimEnd()
    if (!line.trim()) continue
    if (line.startsWith("# ")) {
      flush()
      current.heading = line.slice(2).trim()
      continue
    }
    if (line.startsWith("## ")) {
      flush()
      current.heading = line.slice(3).trim()
      continue
    }
    if (line.startsWith("- ") || line.startsWith("* ")) {
      current.listItems.push(line.slice(2).trim())
      continue
    }
    if (line.startsWith("> ")) {
      current.paragraphs.push(line.slice(2).trim())
      continue
    }
    current.paragraphs.push(line)
  }
  flush()
  return sections
}
