"use client"

import { useEffect, useState, type KeyboardEvent } from "react"
import Link from "next/link"
import { ArrowRight, ArrowUpRight, Code2, Cpu, ExternalLink, Layers, Workflow } from "lucide-react"
import type { ProjectCategoryGroup, ProjectPresentation, ProjectTypeGroup } from "@/lib/portfolio/projects"
import type { ProjectSummary, ProjectType } from "@/lib/portfolio/types"

interface ProjectsExplorerTabsProps {
  typeGroups: ProjectTypeGroup[]
  softwareCategories: ProjectCategoryGroup[]
}

const VALID_TYPES: ProjectType[] = ["software", "hardware", "automation"]

function isProjectType(value: string): value is ProjectType {
  return value === "software" || value === "hardware" || value === "automation"
}

function TypeIcon({ type, className }: { type: ProjectType; className?: string }) {
  switch (type) {
    case "hardware":
      return <Cpu className={className} aria-hidden />
    case "automation":
      return <Workflow className={className} aria-hidden />
    case "software":
    default:
      return <Code2 className={className} aria-hidden />
  }
}

function ProjectCard({
  summary,
  presentation,
}: {
  summary: ProjectSummary
  presentation: ProjectPresentation
}) {
  return (
    <li className="h-full">
      <article
        className="seo-glass seo-glass-hover flex h-full flex-col overflow-hidden rounded-2xl"
        style={{ borderColor: presentation.theme.border }}
      >
        <div
          className="h-1 w-full"
          style={{
            background: `linear-gradient(90deg, ${presentation.theme.accent}, transparent 85%)`,
          }}
        />

        <div className="flex flex-1 flex-col p-6">
          <header className="mb-3 flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{
                  backgroundColor: presentation.theme.accent,
                  boxShadow: `0 0 10px ${presentation.theme.accent}`,
                }}
                aria-hidden
              />
              <h3 className="text-xl font-bold tracking-tight text-[#f7f5ff]">
                <Link
                  href={`/projects/${summary.slug}`}
                  className="transition hover:text-violet-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {summary.title}
                </Link>
              </h3>
            </div>

            {summary.badge && (
              <span className="shrink-0 rounded-full border border-violet-300/20 bg-violet-500/12 px-2.5 py-0.5 font-mono text-[11px] text-violet-200">
                {summary.badge}
              </span>
            )}
          </header>

          <p className="line-clamp-3 flex-1 text-sm leading-6 text-[#d5cde8]">
            {summary.shortDescription}
          </p>

          <div className="mt-4 flex flex-wrap gap-1.5">
            {summary.tech.slice(0, 6).map((t) => (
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
              aria-label={`Read more about ${summary.title}`}
            >
              <span>Case study</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
            <div className="flex items-center gap-3.5">
              {presentation.liveDemo && (
                <a
                  href={presentation.liveDemo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-emerald-300 transition hover:text-emerald-200"
                >
                  <span>Live</span>
                  <ExternalLink className="h-3 w-3" aria-hidden />
                </a>
              )}
              {summary.github && (
                <a
                  href={summary.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#a49bc4] transition hover:text-[#f7f5ff]"
                >
                  <span>Source</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                </a>
              )}
            </div>
          </div>
        </div>
      </article>
    </li>
  )
}

export function ProjectsExplorerTabs({
  typeGroups,
  softwareCategories,
}: ProjectsExplorerTabsProps) {
  const [activeType, setActiveType] = useState<ProjectType>("software")
  const [activeSoftwareCategory, setActiveSoftwareCategory] = useState<string>("all")

  useEffect(() => {
    const syncFromHash = () => {
      const rawHash = window.location.hash.replace(/^#/, "").trim().toLowerCase()
      if (!rawHash) return
      if (isProjectType(rawHash)) {
        setActiveType(rawHash)
        return
      }
      if (rawHash.startsWith("cat-")) {
        const catId = rawHash.slice(4)
        if (softwareCategories.some((c) => c.id === catId)) {
          setActiveType("software")
          setActiveSoftwareCategory(catId)
        }
      }
    }

    syncFromHash()
    window.addEventListener("hashchange", syncFromHash)
    return () => window.removeEventListener("hashchange", syncFromHash)
  }, [softwareCategories])

  const selectType = (nextType: ProjectType) => {
    setActiveType(nextType)
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `#${nextType}`)
    }
  }

  const handleTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, currentIdx: number) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return
    e.preventDefault()
    const delta = e.key === "ArrowRight" ? 1 : -1
    const nextIdx = (currentIdx + delta + VALID_TYPES.length) % VALID_TYPES.length
    const nextType = VALID_TYPES[nextIdx]
    selectType(nextType)
    const nextEl = document.getElementById(`project-tab-${nextType}`)
    nextEl?.focus()
  }

  const softwareTotal = typeGroups.find((g) => g.id === "software")?.projects.length ?? 0
  const visibleSoftwareCategories =
    activeSoftwareCategory === "all"
      ? softwareCategories
      : softwareCategories.filter((c) => c.id === activeSoftwareCategory)

  return (
    <div id="project-sections" className="mt-16 scroll-mt-24">
      {/* Three Project-Type Tabs directly below Featured Projects */}
      <div
        role="tablist"
        aria-label="Project sections"
        className="seo-glass mb-10 grid grid-cols-1 gap-2 rounded-2xl p-2 sm:grid-cols-3"
      >
        {typeGroups.map((group, idx) => {
          const isActive = activeType === group.id
          return (
            <button
              key={group.id}
              id={`project-tab-${group.id}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={group.id}
              tabIndex={isActive ? 0 : -1}
              onClick={() => selectType(group.id)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
              className={
                isActive
                  ? "flex items-center justify-center gap-2.5 rounded-xl border border-emerald-400/45 bg-gradient-to-r from-emerald-400/18 via-violet-500/18 to-violet-500/14 px-4 py-3 font-mono text-xs font-semibold text-[#f7f5ff] shadow-[0_6px_24px_rgba(0,0,0,0.32)] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                  : "flex items-center justify-center gap-2.5 rounded-xl border border-transparent bg-transparent px-4 py-3 font-mono text-xs font-medium text-[#b9afd4] transition hover:border-violet-300/20 hover:bg-violet-500/10 hover:text-[#f7f5ff] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
              }
            >
              <TypeIcon
                type={group.id}
                className={isActive ? "h-4 w-4 text-emerald-300" : "h-4 w-4 text-violet-300/80"}
              />
              <span>{group.label}</span>
              <span
                className={
                  isActive
                    ? "rounded-full bg-emerald-400/20 px-2 py-0.5 text-[11px] font-bold text-emerald-200"
                    : "rounded-full bg-white/[0.06] px-2 py-0.5 text-[11px] text-[#9e94be]"
                }
              >
                {group.projects.length}
              </span>
            </button>
          )
        })}
      </div>

      {/* Three Tab Panels — all SSR-rendered for crawler discoverability, only 1 visible at a time */}
      {typeGroups.map((group) => {
        const isActive = activeType === group.id
        return (
          <section
            key={group.id}
            id={group.id}
            role="tabpanel"
            aria-labelledby={`project-tab-${group.id}`}
            hidden={!isActive}
            className="scroll-mt-24"
          >
            {/* Section Header */}
            <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <div className="mb-1.5 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-violet-300/90">
                  <TypeIcon type={group.id} className="h-3.5 w-3.5 text-emerald-400" />
                  <span>
                    {group.projects.length} {group.projects.length === 1 ? "Project" : "Projects"}
                  </span>
                </div>
                <h2 className="text-2xl font-bold tracking-tight text-[#f7f5ff] sm:text-3xl">
                  {group.label}
                </h2>
                <p className="mt-1.5 max-w-2xl text-sm leading-6 text-[#c9c0e4]">
                  {group.description}
                </p>
              </div>
            </div>

            {/* Software Projects: Scoped Sub-Category Filter Pills + Categorized Grids */}
            {group.id === "software" && (
              <>
                <div
                  role="group"
                  aria-label="Filter software projects by category"
                  className="mb-8 flex flex-wrap items-center gap-2"
                >
                  <button
                    type="button"
                    onClick={() => setActiveSoftwareCategory("all")}
                    aria-pressed={activeSoftwareCategory === "all"}
                    className={
                      activeSoftwareCategory === "all"
                        ? "inline-flex items-center gap-1.5 rounded-full border border-emerald-400/45 bg-emerald-400/15 px-3.5 py-1.5 font-mono text-xs font-semibold text-emerald-200 transition"
                        : "inline-flex items-center gap-1.5 rounded-full border border-violet-300/18 bg-[#161028]/80 px-3.5 py-1.5 font-mono text-xs text-[#d5cde8] transition hover:border-violet-300/45 hover:bg-violet-500/15 hover:text-[#f7f5ff]"
                    }
                  >
                    <span>All Software</span>
                    <span className="opacity-75">({softwareTotal})</span>
                  </button>
                  {softwareCategories.map((cat) => {
                    const selected = activeSoftwareCategory === cat.id
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setActiveSoftwareCategory(cat.id)}
                        aria-pressed={selected}
                        className={
                          selected
                            ? "inline-flex items-center gap-1.5 rounded-full border border-emerald-400/45 bg-emerald-400/15 px-3.5 py-1.5 font-mono text-xs font-semibold text-emerald-200 transition"
                            : "inline-flex items-center gap-1.5 rounded-full border border-violet-300/18 bg-[#161028]/80 px-3.5 py-1.5 font-mono text-xs text-[#d5cde8] transition hover:border-violet-300/45 hover:bg-violet-500/15 hover:text-[#f7f5ff]"
                        }
                      >
                        <span>{cat.label}</span>
                        <span className="opacity-75">({cat.projects.length})</span>
                      </button>
                    )
                  })}
                </div>

                <div className="space-y-12">
                  {visibleSoftwareCategories.map((cat) => (
                    <div key={cat.id} id={`cat-${cat.id}`} className="scroll-mt-24">
                      <div className="mb-4 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <Layers className="h-4 w-4 text-violet-300" aria-hidden />
                          <h3 className="text-lg font-bold tracking-tight text-[#f7f5ff]">
                            {cat.label}
                          </h3>
                          <span className="font-mono text-xs text-[#8e84b0]">
                            ({cat.projects.length})
                          </span>
                        </div>
                        <span className="hidden text-xs text-[#a49bc4] sm:inline">
                          {cat.description}
                        </span>
                      </div>
                      <ul className="grid auto-rows-fr gap-5 sm:grid-cols-2">
                        {cat.projects.map(({ summary, presentation }) => (
                          <ProjectCard
                            key={summary.slug}
                            summary={summary}
                            presentation={presentation}
                          />
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* Hardware & Automations Panels */}
            {group.id !== "software" && (
              <>
                {group.projects.length > 0 ? (
                  <ul className="grid auto-rows-fr gap-5 sm:grid-cols-2">
                    {group.projects.map(({ summary, presentation }) => (
                      <ProjectCard
                        key={summary.slug}
                        summary={summary}
                        presentation={presentation}
                      />
                    ))}
                  </ul>
                ) : (
                  <div className="seo-glass flex flex-col items-center justify-center rounded-2xl border border-dashed border-violet-300/30 px-6 py-14 text-center">
                    <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-400/30 bg-emerald-400/10 text-emerald-300">
                      <TypeIcon type={group.id} className="h-6 w-6" />
                    </div>
                    <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                      {"// "}
                      {group.shortLabel}
                    </span>
                    <h3 className="mt-3 text-xl font-bold tracking-tight text-[#f7f5ff]">
                      {group.emptyTitle}
                    </h3>
                    <p className="mt-2 max-w-md text-sm leading-6 text-[#c9c0e4]">
                      {group.emptyDescription}
                    </p>
                  </div>
                )}
              </>
            )}
          </section>
        )
      })}
    </div>
  )
}
