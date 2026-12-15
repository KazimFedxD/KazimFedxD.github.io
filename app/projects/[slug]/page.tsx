import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Cpu,
  ExternalLink,
  Gauge,
  GitBranch,
  HelpCircle,
  Images,
  Layers,
  Monitor,
  Play,
  Rocket,
  Scale,
  Server,
  Sparkles,
  Terminal,
  User,
  Users,
  Wrench,
} from "lucide-react"
import { PageShell, Breadcrumbs } from "@/components/seo/page-shell"
import { OsPromoBanner, SectionHeading } from "@/components/seo/seo-ui"
import { JsonLd, breadcrumbsSchema, projectSchema } from "@/lib/portfolio/json-ld"
import {
  getAllProjectSlugs,
  getAllProjects,
  getProject,
  getProjectPresentation,
} from "@/lib/portfolio/projects"
import { getProjectDatePublished, getProjectLastModified } from "@/lib/portfolio/dates"
import { buildPageMetadata, getProjectSeoMeta } from "@/lib/portfolio/metadata"
import type { ProjectDetail } from "@/lib/portfolio/types"

export const dynamicParams = false

export function generateStaticParams() {
  return getAllProjectSlugs().map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const project = getProject(slug)
  if (!project) return {}

  const seo = getProjectSeoMeta(project.slug, project.title, project.shortDescription || project.description)
  const datePublished = getProjectDatePublished(project.slug)
  const dateModified = getProjectLastModified(project.slug).toISOString().slice(0, 10)

  return buildPageMetadata({
    title: seo.title,
    description: seo.description,
    canonicalPath: `/projects/${project.slug}`,
    ogType: "article",
    ogImage: `/og/projects/${project.slug}.png`,
    ogImageAlt: `${project.title} — Engineering case study by Kazim Abbas (FedxD)`,
    publishedTime: datePublished,
    modifiedTime: dateModified,
    keywords: [project.title, "Kazim Abbas", "FedxD", ...project.tech],
  })
}

interface RawSetupStep {
  number?: number
  step?: number
  title?: string
  description?: string
  command?: string
  code?: string
  commands?: Array<{ code?: string; description?: string }>
}

interface RawService {
  name?: string
  port?: string | number
  description?: string
  purpose?: string
  tech?: string[]
  technologies?: string[]
}

interface NormalizedIssue {
  title: string
  description: string
  severity?: string
  workaround?: string
}

interface NormalizedRoadmap {
  version: string
  timeline: string
  theme: string
  items: Array<{ name: string; description: string }>
}

interface TradeoffItem {
  decision: string
  rationale: string
  citationLabel: string
  citationUrl: string
}

function normalizeIssues(raw: unknown[]): NormalizedIssue[] {
  const out: NormalizedIssue[] = []
  for (const item of raw) {
    if (typeof item === "string" && item.trim()) {
      out.push({ title: item.trim(), description: "" })
    } else if (item && typeof item === "object") {
      const r = item as Record<string, unknown>
      const title = typeof r.title === "string" ? r.title.trim() : ""
      const description = typeof r.description === "string" ? r.description.trim() : ""
      if (!title && !description) continue
      out.push({
        title: title || description,
        description: title ? description : "",
        severity: typeof r.severity === "string" ? r.severity.trim() : undefined,
        workaround: typeof r.workaround === "string" ? r.workaround.trim() : undefined,
      })
    }
  }
  return out
}

function normalizeRoadmap(raw: unknown[]): NormalizedRoadmap[] {
  const out: NormalizedRoadmap[] = []
  for (const item of raw) {
    if (typeof item === "string" && item.trim()) {
      out.push({ version: "", timeline: "", theme: item.trim(), items: [] })
    } else if (item && typeof item === "object") {
      const r = item as Record<string, unknown>
      const version = typeof r.version === "string" ? r.version.trim() : ""
      const timeline = typeof r.timeline === "string" ? r.timeline.trim() : ""
      const theme = typeof r.theme === "string" ? r.theme.trim() : ""
      const featsRaw = Array.isArray(r.features) ? r.features : []
      const items: Array<{ name: string; description: string }> = []
      for (const f of featsRaw) {
        if (typeof f === "string" && f.trim()) {
          items.push({ name: f.trim(), description: "" })
        } else if (f && typeof f === "object") {
          const fr = f as Record<string, unknown>
          const name = typeof fr.name === "string" ? fr.name.trim() : typeof fr.title === "string" ? fr.title.trim() : ""
          const description = typeof fr.description === "string" ? fr.description.trim() : ""
          if (name || description) items.push({ name: name || description, description: name ? description : "" })
        }
      }
      if (version || theme || items.length > 0) {
        out.push({ version, timeline, theme: theme || (version ? `Release ${version}` : "Planned"), items })
      }
    }
  }
  return out
}

/**
 * Primary-source architectural trade-offs grounded strictly in each project's
 * real technology stack — citing official RFCs / specs rather than summaries.
 */
function buildTradeoffs(project: ProjectDetail): TradeoffItem[] {
  const techLower = project.tech.join(" ").toLowerCase()
  const items: TradeoffItem[] = []

  if (techLower.includes("channels") || techLower.includes("websocket")) {
    items.push({
      decision: "Full-duplex WebSockets (Django Channels / ASGI) over HTTP polling or SSE",
      rationale:
        "Voice dialogue requires simultaneous audio uplink and mid-turn AI interruption downlink over one authenticated connection. RFC 6455 WebSockets eliminate repeated HTTP handshake latency and avoid splitting media upload from server push.",
      citationLabel: "IETF RFC 6455 — The WebSocket Protocol",
      citationUrl: "https://datatracker.ietf.org/doc/html/rfc6455",
    })
  }
  if (techLower.includes("celery") || techLower.includes("redis")) {
    items.push({
      decision: "Decoupled Celery + Redis worker queues over synchronous request-path execution",
      rationale:
        "Offloading emails, scheduled alerts, and AI rubric evaluations to Redis-backed Celery workers keeps HTTP/ASGI response times predictable and prevents external API latency spikes from exhausting web worker threads.",
      citationLabel: "Django 5.2 Docs — Asynchronous & Task Architecture",
      citationUrl: "https://docs.djangoproject.com/en/5.2/topics/async/",
    })
  }
  if (techLower.includes("lexer") || techLower.includes("parser")) {
    items.push({
      decision: "Hand-built lexer & recursive-descent parser over parser generators or pickle",
      rationale:
        "Writing tokenization and LL(1) recursive descent in pure Python eliminates runtime dependencies, gives exact line/column syntax diagnostics, and avoids the arbitrary-code-execution vulnerability documented in Python's pickle module.",
      citationLabel: "Python Official Docs — pickle Security Warning & Lexical Analysis",
      citationUrl: "https://docs.python.org/3/library/pickle.html",
    })
  }
  if (techLower.includes("discord.py")) {
    items.push({
      decision: "Modular Discord.py 2.0 Cogs + async SQLite over monolithic event listeners",
      rationale:
        "Splitting moderation, economy, games, and ticket workflows into reloadable Cogs isolates command state and keeps gateway heartbeats non-blocking across multiple concurrent Discord guilds.",
      citationLabel: "discord.py 2.x Official Documentation — Cogs",
      citationUrl: "https://discordpy.readthedocs.io/en/stable/ext/commands/cogs.html",
    })
  }
  if (techLower.includes("wayland") || techLower.includes("pipewire")) {
    items.push({
      decision: "Local AF_UNIX daemon + PipeWire capture over browser-bound dictation",
      rationale:
        "Running a native Python/PySide6 daemon bound to KDE Plasma global hotkeys captures raw PCM via PortAudio/PipeWire and injects cleaned text via wl-copy and ydotool into any focused Wayland window without browser tab overhead.",
      citationLabel: "PipeWire Official Documentation",
      citationUrl: "https://docs.pipewire.org/",
    })
  }
  if (project.slug === "portfolio-website") {
    items.push({
      decision: "Next.js 16 Static Export + Boot-Boundary Lazy Loading over pure client SPA",
      rationale:
        "Pre-rendering zero-JS semantic routes alongside a lazy-loaded CRT OS on `/` guarantees non-JS AI crawlers and search engines read full HTML while human visitors keep the interactive FX-01 desktop experience.",
      citationLabel: "Next.js Documentation — Static Exports",
      citationUrl: "https://nextjs.org/docs/app/guides/static-exports",
    })
  }
  if (items.length === 0 && techLower.includes("django")) {
    items.push({
      decision: "Relational Django ORM & server-validated workflows over ad-hoc scripts",
      rationale:
        "Using Django's ORM migrations, built-in CSRF/auth primitives, and structured admin panels ensures transactional integrity and clean maintainability as features grow.",
      citationLabel: "Django Official Documentation",
      citationUrl: "https://docs.djangoproject.com/en/stable/",
    })
  }
  if (items.length === 0 && techLower.includes("python")) {
    items.push({
      decision: "Pure-Python stdlib-first architecture with optional third-party integrations",
      rationale:
        "Keeping core utilities free of heavy mandatory dependencies minimizes installation friction and keeps import overhead low across Python environments.",
      citationLabel: "Python Packaging User Guide",
      citationUrl: "https://packaging.python.org/en/latest/",
    })
  }

  return items.slice(0, 3)
}

/**
 * Derive 4-6 real Q&As strictly from the project's verified repository data.
 */
function buildProjectFaqs(
  project: ProjectDetail,
  presentation: ReturnType<typeof getProjectPresentation>,
  safeSetupCount: number
): { question: string; answer: string }[] {
  const stackStr = project.tech.slice(0, 8).join(", ")
  const faqs: { question: string; answer: string }[] = [
    {
      question: `What problem does ${project.title} solve?`,
      answer:
        project.overview.problemStatement.length > 0
          ? `${project.title} addresses key engineering gaps: ${project.overview.problemStatement.slice(0, 2).join(" ")}`
          : project.description,
    },
    {
      question: `What technology stack powers ${project.title}?`,
      answer: `${project.title} is built with ${stackStr}${project.runtimePlatform ? `, running on ${project.runtimePlatform}` : ""}.`,
    },
    {
      question: `How can I run or self-host ${project.title}?`,
      answer:
        safeSetupCount > 0
          ? `Follow the ${safeSetupCount}-step Quickstart section above${project.github ? ` or clone the source repository at ${project.github}` : ""}.${project.requirements.software.length > 0 ? ` Primary software prerequisites include ${project.requirements.software.slice(0, 4).map((s) => `${s.name}${s.version ? ` (${s.version})` : ""}`).join(", ")}.` : ""}`
          : `${project.github ? `Source code is hosted at ${project.github}.` : "Source code is maintained by Kazim Abbas (FedxD)."} ${presentation.liveDemo ? `A live package or deployment is available at ${presentation.liveDemo}.` : "Check the repository README for current local setup instructions."}`,
    },
    {
      question: `What is the current development status of ${project.title}?`,
      answer:
        project.status === "shipped"
          ? `${project.title} is an active open-source project built by Kazim Abbas (FedxD)${project.version ? ` (current tracked version: ${project.version})` : ""}${project.badge ? ` — highlighted with: ${project.badge}` : ""}.`
          : `${project.title} is currently marked as ${project.status.replace("-", " ")}${project.version ? ` (${project.version})` : ""}${!project.hasLongForm ? " and is documented from its primary project summary while a full case-study bundle is pending" : ""}.`,
    },
  ]

  if (project.telemetry.length > 0) {
    const topMetrics = project.telemetry
      .slice(0, 3)
      .map((m) => `${m.label}: ${m.value}`)
      .join("; ")
    faqs.push({
      question: `What measured performance benchmarks are recorded for ${project.title}?`,
      answer: `Recorded metrics from the repository bundle include ${topMetrics}.`,
    })
  } else {
    faqs.push({
      question: `Are formal performance benchmarks published for ${project.title}?`,
      answer: `Not yet. No automated benchmark suite has been recorded in this repository for ${project.title} yet; reproducible measurements can be gathered locally using pytest/timeit or Lighthouse depending on the runtime.`,
    })
  }

  return faqs
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const project = getProject(slug)
  if (!project) notFound()

  const presentation = getProjectPresentation(slug)
  const { theme } = presentation
  const datePublished = getProjectDatePublished(slug)
  const dateModified = getProjectLastModified(slug).toISOString().slice(0, 10)

  const safe = {
    tech: project.tech ?? [],
    techStack: project.techStack ?? [],
    features: project.features ?? [],
    overview: project.overview ?? {
      description: project.description,
      problemIntro: "",
      problemStatement: [] as string[],
      howWeSolve: [] as { problem: string; solution: string; benefit: string }[],
      targetAudience: [] as string[],
      uniqueFeatures: [] as { icon: string; title: string; points: string[] }[],
      useCases: [] as string[],
    },
    mainFlow: project.mainFlow ?? {
      title: "",
      subtitle: "",
      description: "",
      oneLiner: "",
      steps: [],
      corePrinciples: [],
    },
    requirements: project.requirements ?? {
      os: [],
      hardware: {
        minimum: { ram: "", cpu: "", disk: "" },
        recommended: { ram: "", cpu: "", disk: "" },
      },
      software: [],
      externalServices: [],
    },
    setupSteps: (project.setupSteps ?? []) as unknown as RawSetupStep[],
    services: (project.architecture.services ?? []) as unknown as RawService[],
    knownIssues: normalizeIssues((project.knownIssues ?? []) as unknown[]),
    futureEnhancements: normalizeRoadmap((project.futureEnhancements ?? []) as unknown[]),
  }

  // Resolve 2-3 sibling projects (prefer explicit relatedProjects, backfill from same category)
  const allProjects = getAllProjects()
  const explicitRelated = (project.relatedProjects ?? [])
    .map((ref) => {
      const needle = ref.toLowerCase().trim()
      return allProjects.find(
        (p) =>
          p.slug !== project.slug &&
          (p.slug.toLowerCase() === needle || p.title.toLowerCase() === needle || p.title.toLowerCase().includes(needle))
      )
    })
    .filter((p): p is NonNullable<typeof p> => Boolean(p))

  const siblingPool = [...explicitRelated]
  const seenSlugs = new Set([project.slug, ...siblingPool.map((p) => p.slug)])
  for (const candidate of allProjects) {
    if (siblingPool.length >= 3) break
    if (seenSlugs.has(candidate.slug)) continue
    if (getProjectPresentation(candidate.slug).category === presentation.category) {
      siblingPool.push(candidate)
      seenSlugs.add(candidate.slug)
    }
  }
  for (const candidate of allProjects) {
    if (siblingPool.length >= 3) break
    if (seenSlugs.has(candidate.slug)) continue
    siblingPool.push(candidate)
    seenSlugs.add(candidate.slug)
  }

  const hasRequirements =
    (safe.requirements.os?.length ?? 0) > 0 ||
    (safe.requirements.software?.length ?? 0) > 0 ||
    (safe.requirements.externalServices?.length ?? 0) > 0

  const tradeoffs = buildTradeoffs(project)
  const faqs = buildProjectFaqs(project, presentation, safe.setupSteps.length)

  const schema = projectSchema(project, {
    liveDemo: presentation.liveDemo,
    datePublished,
    dateModified,
  })
  const breadcrumbs = breadcrumbsSchema([
    { name: "Home", path: "/" },
    { name: "Projects", path: "/projects" },
    { name: project.title, path: `/projects/${project.slug}` },
  ])

  const statusLabel =
    project.status === "shipped" ? "Live / Open Source" : project.status.replace("-", " ")

  const stackRows =
    safe.techStack.length > 0
      ? safe.techStack
      : safe.tech.map((t) => ({ name: t, category: presentation.categoryLabel, version: "—" }))

  return (
    <PageShell
      activePath="/projects"
      accentColor={theme.accent}
      accentSecondary={theme.accentSecondary}
    >
      <JsonLd schema={schema} />
      <JsonLd schema={breadcrumbs} />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Projects", href: "/projects" },
            { label: project.title },
          ]}
        />
        <Link
          href="/projects"
          className="mb-7 inline-flex items-center gap-1.5 font-mono text-xs text-[#a49bc4] transition hover:text-[#f7f5ff]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          <span>All projects</span>
        </Link>
      </div>

      <article>
        {/* Per-Project Themed Hero Banner */}
        <header
          className="seo-glass seo-fade-up relative mb-10 overflow-hidden rounded-2xl p-6 sm:p-8"
          style={{ borderColor: theme.border }}
        >
          <div
            className="absolute inset-x-0 top-0 h-1.5"
            style={{ background: `linear-gradient(90deg, ${theme.accent}, ${theme.accentSecondary})` }}
            aria-hidden
          />
          <div
            className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full blur-3xl"
            style={{ background: `radial-gradient(circle, color-mix(in srgb, ${theme.accent} 28%, transparent) 0%, transparent 70%)` }}
            aria-hidden
          />

          <div className="relative">
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
              <span
                className="rounded-full px-3 py-1 font-semibold"
                style={{
                  backgroundColor: `color-mix(in srgb, ${theme.accent} 18%, transparent)`,
                  color: theme.accentSecondary,
                  border: `1px solid color-mix(in srgb, ${theme.accent} 40%, transparent)`,
                }}
              >
                {presentation.categoryLabel}
              </span>
              {project.badge && (
                <span className="rounded-full border border-amber-400/35 bg-amber-400/12 px-3 py-1 text-amber-200">
                  {project.badge}
                </span>
              )}
              <span className="rounded-full border border-violet-300/18 bg-[#120d22]/80 px-3 py-1 capitalize text-[#c9c0e4]">
                {statusLabel}
              </span>
              {project.version && (
                <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-emerald-200">
                  {project.version}
                </span>
              )}
            </div>

            <h1 className="seo-title-gradient mt-4 text-balance text-4xl font-bold tracking-tight sm:text-5xl">
              {project.title}
            </h1>

            {/* 2-sentence summary + direct answer in the top-30% zone */}
            <p className="mt-4 max-w-3xl text-lg leading-relaxed text-[#f2edff]">
              {project.shortDescription}
            </p>
            <p className="mt-3 max-w-3xl text-[15px] leading-7 text-[#d5cde8]">
              Built by{" "}
              <Link
                href="/about"
                className="font-semibold text-[#f7f5ff] underline decoration-violet-400/50 underline-offset-4 hover:text-emerald-300"
              >
                Kazim Abbas (FedxD)
              </Link>{" "}
              using {safe.tech.slice(0, 6).join(", ")}
              {project.runtimePlatform ? ` (${project.runtimePlatform})` : ""}. Last updated{" "}
              <time dateTime={dateModified}>{dateModified}</time>.
            </p>

            {!project.hasLongForm && (
              <p className="mt-4 rounded-xl border border-amber-400/30 bg-amber-400/[0.08] px-4 py-3 text-xs leading-6 text-amber-100">
                <strong>Summary-only entry:</strong> {project.title} does not yet have a full multi-tab case-study bundle in this repository. Every fact on this page is sourced directly from its live registry entry and repository links without invented detail.
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-3">
              {project.github && (
                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 font-mono text-xs font-semibold text-[#0b0716] shadow-lg transition hover:brightness-110"
                  style={{
                    background: `linear-gradient(135deg, ${theme.accent}, ${theme.accentSecondary})`,
                  }}
                >
                  <GitBranch className="h-4 w-4" aria-hidden />
                  <span>{project.title} Source on GitHub</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                </a>
              )}

              {presentation.liveDemo && (
                <a
                  href={presentation.liveDemo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 font-mono text-xs font-semibold text-[#f7f5ff] transition hover:brightness-125"
                  style={{
                    borderColor: theme.border,
                    backgroundColor: `color-mix(in srgb, ${theme.accent} 14%, transparent)`,
                  }}
                >
                  <ExternalLink className="h-4 w-4" style={{ color: theme.accentSecondary }} aria-hidden />
                  <span>Open Live Demo / Package</span>
                </a>
              )}

              <Link
                href={`/?app=projects&project=${encodeURIComponent(project.slug)}`}
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-400/10 px-4 py-2.5 font-mono text-xs font-semibold text-emerald-200 transition hover:border-emerald-300/65 hover:bg-emerald-400/20"
              >
                <Monitor className="h-4 w-4" aria-hidden />
                <span>Launch inside FX-01 OS</span>
              </Link>

              {presentation.showcaseVideo && (
                <a
                  href={presentation.showcaseVideo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-violet-300/20 bg-[#151026]/85 px-4 py-2.5 font-mono text-xs font-semibold text-[#e2ddf3] transition hover:border-violet-300/45"
                >
                  <Play className="h-3.5 w-3.5 text-emerald-400" aria-hidden />
                  <span>{presentation.showcaseVideo.title}</span>
                  {presentation.showcaseVideo.duration && (
                    <span className="text-[#9e94be]">({presentation.showcaseVideo.duration})</span>
                  )}
                </a>
              )}
            </div>
          </div>
        </header>

        {/* Overview Card */}
        <section
          aria-labelledby="overview-heading"
          className="seo-glass seo-fade-up seo-delay-1 rounded-2xl border-l-2 p-6 sm:p-7"
          style={{ borderLeftColor: theme.accent }}
        >
          <h2 id="overview-heading" className="text-xl font-bold tracking-tight text-[#f7f5ff]">
            Overview
          </h2>
          <p className="mt-3 text-[15.5px] leading-7 text-[#e6e1f6]">{project.description}</p>
        </section>

        {/* Problem Statement (Semantic Definition Block) */}
        {safe.overview.problemStatement.length > 0 && (
          <section aria-labelledby="problem-heading" className="mt-12">
            <SectionHeading
              id="problem-heading"
              eyebrow="Context"
              icon={<AlertTriangle className="h-3.5 w-3.5 text-amber-300" aria-hidden />}
              title="Problem Statement"
              subtitle={safe.overview.problemIntro || undefined}
            />
            <dl className="seo-glass divide-y divide-violet-300/12 rounded-2xl p-6">
              {safe.overview.problemStatement.map((p, i) => (
                <div key={i} className="py-3 first:pt-0 last:pb-0">
                  <dt className="font-mono text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                    Constraint {String(i + 1).padStart(2, "0")}
                  </dt>
                  <dd className="mt-1 text-[15px] leading-7 text-[#e2ddf3]">{p}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        {/* Tech Stack as a Real Semantic Table */}
        {stackRows.length > 0 && (
          <section aria-labelledby="tech-heading" className="mt-12">
            <SectionHeading
              id="tech-heading"
              eyebrow="Stack"
              icon={<Cpu className="h-3.5 w-3.5" style={{ color: theme.accentSecondary }} aria-hidden />}
              title="Technology Stack"
            />
            <div className="seo-glass overflow-x-auto rounded-2xl p-5">
              <table className="w-full min-w-[420px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-violet-300/20 font-mono text-xs uppercase tracking-wider text-violet-300">
                    <th className="px-3 py-2.5 font-semibold">Technology</th>
                    <th className="px-3 py-2.5 font-semibold">Category</th>
                    <th className="px-3 py-2.5 font-semibold">Version / Target</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-violet-300/10">
                  {stackRows.map((item) => (
                    <tr key={`${item.name}-${item.category}`} className="hover:bg-violet-500/[0.05]">
                      <td className="px-3 py-2.5 font-mono font-semibold text-[#f7f5ff]">{item.name}</td>
                      <td className="px-3 py-2.5 text-[#c9c0e4]">{item.category || "Core"}</td>
                      <td className="px-3 py-2.5 font-mono text-xs text-emerald-300">{item.version || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Measured Performance & Telemetry (No Fabricated Numbers) */}
        <section aria-labelledby="telemetry-heading" className="mt-12">
          <SectionHeading
            id="telemetry-heading"
            eyebrow="Benchmarks & Telemetry"
            icon={<Gauge className="h-3.5 w-3.5 text-emerald-400" aria-hidden />}
            title="Measured Engineering Telemetry"
            subtitle="Concrete figures sourced directly from repository benchmarks — never replaced with vague adjectives."
          />

          {project.telemetry.length > 0 ? (
            <dl className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {project.telemetry.map((m) => (
                <div key={m.label} className="seo-glass rounded-xl p-4">
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-[#a49bc4]">{m.label}</dt>
                  <dd className="mt-1.5 font-mono text-xl font-bold text-emerald-300">{m.value}</dd>
                  {m.detail && <dd className="mt-1 text-xs text-[#c9c0e4]">{m.detail}</dd>}
                </div>
              ))}
            </dl>
          ) : (
            <div className="seo-glass rounded-2xl border-violet-300/20 p-5 text-sm leading-7 text-[#d5cde8]">
              <p>
                <strong className="text-[#f7f5ff]">Not yet formally benchmarked in this repository.</strong>{" "}
                No automated performance measurements are stored for {project.title} yet. To obtain reproducible
                numbers locally, run the project from source and profile{" "}
                {project.tech.join(" ").toLowerCase().includes("django")
                  ? "endpoint p50/p95 latency with wrk/locust alongside Django query counts and Chrome Lighthouse."
                  : project.tech.join(" ").toLowerCase().includes("python")
                    ? "cold-start time, memory RSS (`tracemalloc`), and core throughput with `pytest-benchmark` or `timeit`."
                    : "Core Web Vitals (LCP, INP, CLS) via Chrome DevTools Lighthouse and transfer byte budgets."}
              </p>
            </div>
          )}
        </section>

        {/* Screenshots Gallery with explicit width & height to prevent CLS */}
        {presentation.screenshots.length > 0 && (
          <section aria-labelledby="screenshots-heading" className="mt-12">
            <SectionHeading
              id="screenshots-heading"
              eyebrow="Visual Preview"
              icon={<Images className="h-3.5 w-3.5" style={{ color: theme.accentSecondary }} aria-hidden />}
              title={`Screenshots (${presentation.screenshots.length})`}
            />

            <div className="grid gap-5 sm:grid-cols-2">
              {presentation.screenshots.map((shot) => (
                <figure
                  key={shot.src}
                  className="seo-glass seo-glass-hover overflow-hidden rounded-2xl"
                  style={{ borderColor: theme.border }}
                >
                  <div className="overflow-hidden border-b border-violet-300/12 bg-[#090612]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={shot.src}
                      alt={`${project.title} screenshot showing ${shot.caption}`}
                      width={shot.width}
                      height={shot.height}
                      loading="lazy"
                      decoding="async"
                      className="aspect-[16/10] w-full object-cover object-top"
                    />
                  </div>
                  <figcaption className="p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#f7f5ff]">{shot.caption}</span>
                      {shot.category && (
                        <span
                          className="rounded-full px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider"
                          style={{
                            backgroundColor: `color-mix(in srgb, ${theme.accent} 16%, transparent)`,
                            color: theme.accentSecondary,
                          }}
                        >
                          {shot.category}
                        </span>
                      )}
                    </div>
                    {shot.description && (
                      <p className="mt-1.5 text-xs leading-5 text-[#a49bc4]">{shot.description}</p>
                    )}
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        {/* How We Solve It */}
        {safe.overview.howWeSolve.length > 0 && (
          <section aria-labelledby="solution-heading" className="mt-12">
            <SectionHeading
              id="solution-heading"
              eyebrow="Engineering Challenges"
              icon={<Sparkles className="h-3.5 w-3.5" style={{ color: theme.accentSecondary }} aria-hidden />}
              title="Engineering Challenges & Solutions"
            />
            <dl className="grid gap-4 sm:grid-cols-2">
              {safe.overview.howWeSolve.map((s, i) => (
                <div key={i} className="seo-glass rounded-2xl p-5">
                  <dt className="font-mono text-[11px] font-semibold uppercase tracking-wider text-rose-300">
                    Constraint
                  </dt>
                  <dd className="mt-1 text-sm leading-6 text-[#d5cde8]">{s.problem}</dd>

                  <dt
                    className="mt-4 font-mono text-[11px] font-semibold uppercase tracking-wider"
                    style={{ color: theme.accentSecondary }}
                  >
                    Fix
                  </dt>
                  <dd className="mt-1 text-sm leading-6 text-[#f2edff]">{s.solution}</dd>

                  {s.benefit && (
                    <>
                      <dt className="mt-4 font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                        Outcome
                      </dt>
                      <dd className="mt-1 text-sm leading-6 text-[#d5cde8]">{s.benefit}</dd>
                    </>
                  )}
                </div>
              ))}
            </dl>
          </section>
        )}

        {/* Key Features */}
        {safe.features.length > 0 && (
          <section aria-labelledby="features-heading" className="mt-12">
            <SectionHeading
              id="features-heading"
              eyebrow="Capabilities"
              icon={<Layers className="h-3.5 w-3.5" style={{ color: theme.accentSecondary }} aria-hidden />}
              title="Key Features"
            />
            <ul className="grid gap-4 sm:grid-cols-2">
              {safe.features.slice(0, 10).map((f) => (
                <li
                  key={f.id || f.title}
                  className="seo-glass seo-glass-hover rounded-2xl p-5"
                  style={{ borderColor: theme.border }}
                >
                  <h3 className="text-base font-bold text-[#f7f5ff]">{f.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#d5cde8]">{f.description}</p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Architecture & Services */}
        {(project.architecture.description || safe.services.length > 0) && (
          <section aria-labelledby="architecture-heading" className="mt-12">
            <SectionHeading
              id="architecture-heading"
              eyebrow="System Design"
              icon={<Server className="h-3.5 w-3.5" style={{ color: theme.accentSecondary }} aria-hidden />}
              title="Technical Architecture"
            />
            {project.architecture.description && (
              <div className="seo-glass rounded-2xl p-6">
                <p className="text-[15px] leading-7 text-[#e2ddf3]">{project.architecture.description}</p>
              </div>
            )}
            {safe.services.length > 0 && (
              <ul className="mt-4 grid gap-4 sm:grid-cols-2">
                {safe.services.map((svc, idx) => {
                  const techs = Array.isArray(svc.technologies)
                    ? svc.technologies
                    : Array.isArray(svc.tech)
                      ? svc.tech
                      : []
                  const body = svc.description || svc.purpose || ""
                  return (
                    <li key={`${svc.name ?? idx}-${idx}`} className="seo-glass rounded-xl p-5">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-mono text-sm font-bold text-[#f7f5ff]">{svc.name}</h3>
                        {svc.port && (
                          <span className="rounded-md border border-violet-300/18 bg-[#120d22] px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                            :{svc.port}
                          </span>
                        )}
                      </div>
                      {body && <p className="mt-1.5 text-sm leading-6 text-[#d5cde8]">{body}</p>}
                      {techs.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {techs.map((t) => (
                            <span
                              key={t}
                              className="rounded-md border border-violet-300/15 bg-[#120d22]/90 px-2 py-0.5 font-mono text-[11px] text-[#b9afd4]"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        )}

        {/* Architectural Trade-offs with Inline Primary-Source Citations */}
        {tradeoffs.length > 0 && (
          <section aria-labelledby="tradeoffs-heading" className="mt-12">
            <SectionHeading
              id="tradeoffs-heading"
              eyebrow="Design Rationale"
              icon={<Scale className="h-3.5 w-3.5 text-violet-300" aria-hidden />}
              title="Architectural Trade-offs & Primary References"
            />
            <ul className="space-y-4">
              {tradeoffs.map((t) => (
                <li key={t.decision} className="seo-glass rounded-2xl p-5 sm:p-6">
                  <h3 className="text-base font-bold text-[#f7f5ff]">{t.decision}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#d5cde8]">{t.rationale}</p>
                  <p className="mt-3 font-mono text-xs">
                    <span className="text-[#9e94be]">Reference: </span>
                    <a
                      href={t.citationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-emerald-300 underline decoration-emerald-400/40 underline-offset-4 hover:text-emerald-200"
                    >
                      <span>{t.citationLabel}</span>
                      <ExternalLink className="h-3 w-3" aria-hidden />
                    </a>
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Main Flow Stepper */}
        {safe.mainFlow.steps.length > 0 && (
          <section aria-labelledby="flow-heading" className="mt-12">
            <SectionHeading
              id="flow-heading"
              eyebrow="Execution Flow"
              icon={<Rocket className="h-3.5 w-3.5" style={{ color: theme.accentSecondary }} aria-hidden />}
              title={safe.mainFlow.title || "How It Works"}
              subtitle={safe.mainFlow.description || undefined}
            />

            {safe.mainFlow.oneLiner && (
              <p
                className="mb-5 rounded-xl border px-4 py-3 font-mono text-xs leading-6 text-[#f7f5ff] sm:text-sm"
                style={{
                  borderColor: theme.border,
                  backgroundColor: `color-mix(in srgb, ${theme.accent} 10%, rgba(12,8,24,0.88))`,
                }}
              >
                {safe.mainFlow.oneLiner}
              </p>
            )}

            <ol className="relative space-y-3 pl-7">
              <div
                className="seo-timeline-line absolute bottom-3 left-[5px] top-3 w-[2px] rounded-full"
                aria-hidden
              />
              {safe.mainFlow.steps.map((s) => (
                <li key={s.step} className="relative">
                  <span
                    className="absolute -left-[27px] top-5 h-3 w-3 rounded-full border-2 border-[#090612]"
                    style={{ backgroundColor: theme.accent, boxShadow: `0 0 10px ${theme.accent}` }}
                    aria-hidden
                  />
                  <div className="seo-glass rounded-xl p-4">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span
                        className="font-mono text-xs font-bold uppercase tracking-wider"
                        style={{ color: theme.accentSecondary }}
                      >
                        Step {String(s.step).padStart(2, "0")}
                      </span>
                      <span className="font-semibold text-[#f7f5ff]">{s.action}</span>
                    </div>
                    {s.description && (
                      <p className="mt-1 text-sm leading-6 text-[#c9c0e4]">{s.description}</p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}

        {/* Setup Steps / Quickstart */}
        {safe.setupSteps.length > 0 && (
          <section aria-labelledby="setup-heading" className="mt-12">
            <SectionHeading
              id="setup-heading"
              eyebrow="Quickstart"
              icon={<Terminal className="h-3.5 w-3.5 text-emerald-400" aria-hidden />}
              title="Setup & Installation"
            />
            <ol className="space-y-3">
              {safe.setupSteps.slice(0, 6).map((st, idx) => {
                const codeSnippets: string[] = []
                if (typeof st.command === "string" && st.command.trim()) codeSnippets.push(st.command.trim())
                if (typeof st.code === "string" && st.code.trim()) codeSnippets.push(st.code.trim())
                if (Array.isArray(st.commands)) {
                  for (const cmd of st.commands) {
                    if (typeof cmd?.code === "string" && cmd.code.trim()) codeSnippets.push(cmd.code.trim())
                  }
                }
                return (
                  <li key={`${st.title ?? idx}-${idx}`} className="seo-glass rounded-xl p-5">
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-mono text-xs font-bold text-emerald-300">
                        {String(st.number ?? st.step ?? idx + 1).padStart(2, "0")}.
                      </span>
                      <h3 className="font-semibold text-[#f7f5ff]">{st.title || `Step ${idx + 1}`}</h3>
                    </div>
                    {st.description && (
                      <p className="mt-1.5 text-sm leading-6 text-[#c9c0e4]">{st.description}</p>
                    )}
                    {codeSnippets.length > 0 && (
                      <pre className="mt-3 overflow-x-auto rounded-lg border border-violet-300/15 bg-[#090612] p-3.5 font-mono text-xs leading-6 text-emerald-300">
                        <code>{codeSnippets.join("\n")}</code>
                      </pre>
                    )}
                  </li>
                )
              })}
            </ol>
          </section>
        )}

        {/* Target Audience & Requirements */}
        {(safe.overview.targetAudience.length > 0 || hasRequirements) && (
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {safe.overview.targetAudience.length > 0 && (
              <section aria-labelledby="audience-heading" className="seo-glass rounded-2xl p-6">
                <div className="mb-2 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-violet-300">
                  <Users className="h-3.5 w-3.5" aria-hidden />
                  <span>Audience</span>
                </div>
                <h2 id="audience-heading" className="text-xl font-bold text-[#f7f5ff]">
                  Who It&apos;s For
                </h2>
                <ul className="mt-4 space-y-2 text-sm leading-6 text-[#e2ddf3]">
                  {safe.overview.targetAudience.map((t, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-400" aria-hidden />
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {hasRequirements && (
              <section aria-labelledby="requirements-heading" className="seo-glass rounded-2xl p-6">
                <div className="mb-2 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-violet-300">
                  <Wrench className="h-3.5 w-3.5" aria-hidden />
                  <span>Environment</span>
                </div>
                <h2 id="requirements-heading" className="text-xl font-bold text-[#f7f5ff]">
                  Requirements
                </h2>
                <ul className="mt-4 space-y-2 text-sm leading-6 text-[#e2ddf3]">
                  {(safe.requirements.os ?? []).map((o, i) => (
                    <li key={`os-${i}`}>
                      <span className="font-semibold text-[#f7f5ff]">{o.name}</span>
                      {o.notes && <span className="text-[#a49bc4]"> — {o.notes}</span>}
                    </li>
                  ))}
                  {(safe.requirements.software ?? []).map((s, i) => (
                    <li key={`sw-${i}`}>
                      <span className="font-semibold text-[#f7f5ff]">{s.name}</span>
                      {s.version && <span className="font-mono text-xs text-emerald-300"> {s.version}</span>}
                    </li>
                  ))}
                  {(safe.requirements.externalServices ?? []).map((s, i) => (
                    <li key={`es-${i}`}>
                      <span className="font-semibold text-[#f7f5ff]">{s.name}</span>
                      {s.purpose && <span className="text-[#a49bc4]"> — {s.purpose}</span>}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}

        {/* Known Issues / Roadmap */}
        {(safe.knownIssues.length > 0 || safe.futureEnhancements.length > 0) && (
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {safe.knownIssues.length > 0 && (
              <section className="seo-glass rounded-2xl border-amber-400/20 p-6">
                <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-amber-300">
                  Known Limitations
                </h2>
                <ul className="mt-4 space-y-3.5 text-sm leading-6 text-[#d5cde8]">
                  {safe.knownIssues.slice(0, 6).map((issue, i) => (
                    <li key={i} className="rounded-xl border border-amber-400/15 bg-amber-400/[0.04] p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-[#f7f5ff]">{issue.title}</span>
                        {issue.severity && (
                          <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 font-mono text-[10px] uppercase text-amber-200">
                            {issue.severity}
                          </span>
                        )}
                      </div>
                      {issue.description && (
                        <p className="mt-1 text-xs leading-5 text-[#c9c0e4]">{issue.description}</p>
                      )}
                      {issue.workaround && (
                        <p className="mt-1.5 font-mono text-[11px] text-emerald-300/90">
                          Workaround: {issue.workaround}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            )}
            {safe.futureEnhancements.length > 0 && (
              <section className="seo-glass rounded-2xl border-emerald-400/20 p-6">
                <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-emerald-300">
                  Planned Roadmap
                </h2>
                <ul className="mt-4 space-y-3.5 text-sm leading-6 text-[#d5cde8]">
                  {safe.futureEnhancements.slice(0, 4).map((phase, i) => (
                    <li key={i} className="rounded-xl border border-emerald-400/15 bg-emerald-400/[0.04] p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-[#f7f5ff]">{phase.theme}</span>
                        {(phase.version || phase.timeline) && (
                          <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2 py-0.5 font-mono text-[10px] text-emerald-200">
                            {[phase.version, phase.timeline].filter(Boolean).join(" · ")}
                          </span>
                        )}
                      </div>
                      {phase.items.length > 0 && (
                        <ul className="mt-2 space-y-1 text-xs leading-5 text-[#c9c0e4]">
                          {phase.items.slice(0, 4).map((it, j) => (
                            <li key={j}>
                              • <span className="text-[#e2ddf3]">{it.name}</span>
                              {it.description ? ` — ${it.description}` : ""}
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}

        {/* Explicit Q&A Section */}
        <section aria-labelledby="questions-heading" className="mt-12">
          <SectionHeading
            id="questions-heading"
            eyebrow="Questions"
            icon={<HelpCircle className="h-3.5 w-3.5 text-emerald-400" aria-hidden />}
            title={`Questions About ${project.title}`}
          />
          <dl className="space-y-3.5">
            {faqs.map((faq) => (
              <div key={faq.question} className="seo-glass rounded-2xl p-5">
                <dt className="font-semibold text-[#f7f5ff]">{faq.question}</dt>
                <dd className="mt-1.5 text-sm leading-6 text-[#d5cde8]">{faq.answer}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Sibling Projects + Hire CTA (Internal Link Graph) */}
        {siblingPool.length > 0 && (
          <section aria-labelledby="related-heading" className="mt-12">
            <SectionHeading
              id="related-heading"
              eyebrow="Explore More"
              title="Related Projects"
              action={{ href: "/projects", label: "All 13 projects" }}
            />
            <ul className="grid gap-4 sm:grid-cols-3">
              {siblingPool.slice(0, 3).map((rp) => (
                <li key={rp.slug}>
                  <Link
                    href={`/projects/${rp.slug}`}
                    className="seo-glass seo-glass-hover flex h-full flex-col justify-between rounded-2xl p-5"
                  >
                    <div>
                      <h3 className="font-semibold text-[#f7f5ff]">{rp.title}</h3>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-[#c9c0e4]">{rp.shortDescription}</p>
                    </div>
                    <span className="mt-3 inline-flex items-center gap-1 font-mono text-xs font-semibold text-emerald-300">
                      <span>Read {rp.title} case study</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Author Attribution & Hire Strip */}
        <section
          aria-labelledby="author-hire-heading"
          className="seo-glass mt-12 flex flex-col justify-between gap-4 rounded-2xl border-emerald-400/25 p-6 sm:flex-row sm:items-center"
        >
          <div>
            <div className="mb-1 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-emerald-300">
              <User className="h-3.5 w-3.5" aria-hidden />
              <span>Built by Kazim Abbas (FedxD)</span>
            </div>
            <h2 id="author-hire-heading" className="text-lg font-bold text-[#f7f5ff]">
              Need a similar backend, AI pipeline, or Python system?
            </h2>
            <p className="mt-1 text-sm leading-6 text-[#d5cde8]">
              Open to remote backend engineering roles and freelance work from Karachi, Pakistan (PKT UTC+5).
            </p>
          </div>
          <Link
            href="/hire"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-emerald-400/45 bg-emerald-400/15 px-4 py-2.5 font-mono text-xs font-semibold text-emerald-200 transition hover:border-emerald-300/70 hover:bg-emerald-400/25"
          >
            <span>Hire Kazim Abbas</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        </section>
      </article>

      <OsPromoBanner
        title={`Explore ${project.title} inside the FX-01 Desktop`}
        hintCommand="projects"
        description={`Launch the interactive FX-01 Workstation to inspect ${project.title} with dynamic section tabs and a keyboard-navigable screenshot lightbox.`}
      />
    </PageShell>
  )
}
