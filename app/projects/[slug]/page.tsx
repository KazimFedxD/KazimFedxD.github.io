import type { Metadata } from "next"
import Image from "next/image"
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
  GitBranch,
  Images,
  Layers,
  Play,
  Rocket,
  Server,
  Sparkles,
  Terminal,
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
import { SITE_URL } from "@/config/constants"

export const dynamicParams = false

export function generateStaticParams() {
  return getAllProjectSlugs().map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const project = getProject(slug)
  if (!project) return {}

  return {
    title: project.title,
    description: project.description.slice(0, 220),
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      title: `${project.title} — ${project.shortDescription.split(".")[0]}`,
      description: project.description.slice(0, 220),
      url: `${SITE_URL}/projects/${project.slug}`,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.title} — Kazim Abbas (FedxD)`,
      description: project.description.slice(0, 220),
    },
  }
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

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const project = getProject(slug)
  if (!project) notFound()

  const presentation = getProjectPresentation(slug)
  const { theme } = presentation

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

  // Resolve related projects to internal slug links where possible
  const allProjects = getAllProjects()
  const relatedResolved = (project.relatedProjects ?? [])
    .map((ref) => {
      const needle = ref.toLowerCase().trim()
      return allProjects.find(
        (p) =>
          p.slug !== project.slug &&
          (p.slug.toLowerCase() === needle || p.title.toLowerCase() === needle || p.title.toLowerCase().includes(needle))
      )
    })
    .filter((p): p is NonNullable<typeof p> => Boolean(p))

  const hasRequirements =
    (safe.requirements.os?.length ?? 0) > 0 ||
    (safe.requirements.software?.length ?? 0) > 0 ||
    (safe.requirements.externalServices?.length ?? 0) > 0

  const schema = projectSchema(project)
  const breadcrumbs = breadcrumbsSchema([
    { name: "Home", path: "/" },
    { name: "Projects", path: "/projects" },
    { name: project.title, path: `/projects/${project.slug}` },
  ])

  const statusLabel =
    project.status === "shipped" ? "Live / Open Source" : project.status.replace("-", " ")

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
            </div>

            <h1 className="seo-title-gradient mt-4 text-balance text-4xl font-bold tracking-tight sm:text-5xl">
              {project.title}
            </h1>

            <p className="mt-4 max-w-3xl text-lg leading-relaxed text-[#d5cde8]">
              {project.shortDescription}
            </p>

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
                  <span>Source on GitHub</span>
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
                  <span>Live Demo / Package</span>
                </a>
              )}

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

        {/* Tech Stack */}
        {(safe.tech.length > 0 || safe.techStack.length > 0) && (
          <section aria-labelledby="tech-heading" className="mt-10">
            <SectionHeading
              id="tech-heading"
              eyebrow="Stack"
              icon={<Cpu className="h-3.5 w-3.5" style={{ color: theme.accentSecondary }} aria-hidden />}
              title="Technology Stack"
            />
            {safe.techStack.length > 0 ? (
              <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {safe.techStack.map((item) => (
                  <li
                    key={`${item.name}-${item.category}`}
                    className="seo-glass flex items-center justify-between gap-2 rounded-xl px-4 py-3"
                  >
                    <div>
                      <div className="font-mono text-sm font-semibold text-[#f7f5ff]">{item.name}</div>
                      {item.category && (
                        <div className="font-mono text-[11px] text-[#9e94be]">{item.category}</div>
                      )}
                    </div>
                    {item.version && (
                      <span
                        className="rounded-md px-2 py-0.5 font-mono text-[11px]"
                        style={{
                          backgroundColor: `color-mix(in srgb, ${theme.accent} 14%, transparent)`,
                          color: theme.accentSecondary,
                        }}
                      >
                        {item.version}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <ul className="flex flex-wrap gap-2">
                {safe.tech.map((t) => (
                  <li
                    key={t}
                    className="rounded-lg border px-3 py-1.5 font-mono text-xs font-medium text-[#f7f5ff]"
                    style={{
                      borderColor: theme.border,
                      backgroundColor: `color-mix(in srgb, ${theme.accent} 12%, rgba(18,13,34,0.8))`,
                    }}
                  >
                    {t}
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {/* Screenshots Gallery */}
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
                  <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-violet-300/12 bg-[#090612]">
                    <Image
                      src={shot.src}
                      alt={`${project.title} — ${shot.caption}`}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover object-top"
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

        {/* Problem Statement */}
        {safe.overview.problemStatement.length > 0 && (
          <section aria-labelledby="problem-heading" className="mt-12">
            <SectionHeading
              id="problem-heading"
              eyebrow="Context"
              icon={<AlertTriangle className="h-3.5 w-3.5 text-amber-300" aria-hidden />}
              title="Problem It Solves"
              subtitle={safe.overview.problemIntro || undefined}
            />
            <ul className="seo-glass space-y-2.5 rounded-2xl p-6 text-[15px] leading-7 text-[#e2ddf3]">
              {safe.overview.problemStatement.map((p, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: theme.accent }}
                    aria-hidden
                  />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* How We Solve It */}
        {safe.overview.howWeSolve.length > 0 && (
          <section aria-labelledby="solution-heading" className="mt-12">
            <SectionHeading
              id="solution-heading"
              eyebrow="Engineering Approach"
              icon={<Sparkles className="h-3.5 w-3.5" style={{ color: theme.accentSecondary }} aria-hidden />}
              title="How It Solves the Problem"
            />
            <dl className="grid gap-4 sm:grid-cols-2">
              {safe.overview.howWeSolve.map((s, i) => (
                <div key={i} className="seo-glass rounded-2xl p-5">
                  <dt className="font-mono text-[11px] font-semibold uppercase tracking-wider text-rose-300">
                    Problem
                  </dt>
                  <dd className="mt-1 text-sm leading-6 text-[#d5cde8]">{s.problem}</dd>

                  <dt
                    className="mt-4 font-mono text-[11px] font-semibold uppercase tracking-wider"
                    style={{ color: theme.accentSecondary }}
                  >
                    Solution
                  </dt>
                  <dd className="mt-1 text-sm leading-6 text-[#f2edff]">{s.solution}</dd>

                  {s.benefit && (
                    <>
                      <dt className="mt-4 font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                        Benefit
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
                            {[phase.version ? `v${phase.version}` : "", phase.timeline].filter(Boolean).join(" · ")}
                          </span>
                        )}
                      </div>
                      {phase.items.length > 0 && (
                        <ul className="mt-2 space-y-1 text-xs leading-5 text-[#c9c0e4]">
                          {phase.items.slice(0, 4).map((feat, j) => (
                            <li key={j} className="flex items-start gap-2">
                              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-emerald-400" aria-hidden />
                              <span>
                                <strong className="font-medium text-[#f2edff]">{feat.name}</strong>
                                {feat.description ? ` — ${feat.description}` : ""}
                              </span>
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

        {(project.status === "alpha" || project.hasLongForm === false) && (
          <aside className="mt-10 rounded-xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm leading-6 text-amber-100/90">
            <strong className="font-mono text-amber-300">Note</strong> · This project page is rendered directly
            from fields populated in its project data source. Unauthored sections are omitted rather than fabricated.
          </aside>
        )}

        {/* Related Projects Cross-Navigation */}
        {relatedResolved.length > 0 && (
          <section aria-labelledby="related-heading" className="mt-12">
            <SectionHeading
              id="related-heading"
              eyebrow="Keep Exploring"
              title="Related Projects"
            />
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {relatedResolved.map((rel) => {
                const relPres = getProjectPresentation(rel.slug)
                return (
                  <li key={rel.slug}>
                    <Link
                      href={`/projects/${rel.slug}`}
                      className="seo-glass seo-glass-hover flex h-full flex-col rounded-xl p-4"
                      style={{ borderColor: relPres.theme.border }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#f7f5ff]">{rel.title}</span>
                        <ArrowRight className="h-3.5 w-3.5 text-[#a49bc4]" aria-hidden />
                      </div>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-[#a49bc4]">
                        {rel.shortDescription}
                      </p>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>
        )}

        <OsPromoBanner
          hintCommand={`open ${project.slug}`}
          description="Explore this project inside the interactive FX-01 Desktop Projects app — complete with themed tabs, searchable commands, and a full-screen screenshot lightbox."
        />
      </article>
    </PageShell>
  )
}
