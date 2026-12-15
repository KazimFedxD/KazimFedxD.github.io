/**
 * Project data accessors — single source of truth for SEO routes, sitemap,
 * and machine-readable endpoints.
 *
 * Imports every `<project>-data.js` bundle statically (the OS engine does
 * the same — webpack picks them up at build time and tree-shakes unused
 * fields). Projects that don't have a bundle (FxChange, Webstore, FedxD-PiPy,
 * Skyntel) are resolved from `projectsData.js` + `links.json` only.
 */

import {
  MAX_FEATURED_PROJECTS,
  PROJECT_CATEGORIES,
  projectsData,
  projectsWithDetails,
} from "@/portfolio_data/projectsData"
import links from "@/portfolio_data/links.json"

import { fedxdDataContainerData } from "@/portfolio_data/fedxd-data-container-data"
import { fexobotData } from "@/portfolio_data/fexobot-data"
import { fincoreData } from "@/portfolio_data/fincore-data"
import { fullStackTemplateData } from "@/portfolio_data/fullstack-template-data"
import { fxpyData } from "@/portfolio_data/fxpy-data"
import { fxquestData } from "@/portfolio_data/fxquest-data"
import { portfolioWebsiteData } from "@/portfolio_data/portfolio-website-data"
import { teachbackData } from "@/portfolio_data/teachback-data"
import { voiceMatterData } from "@/portfolio_data/voicematter-data"

import { findProjectBySlug, getAllProjectSlugs, projectPath, slugify } from "@/lib/portfolio/slugs"
import type { ProjectDetail, ProjectFeature, ProjectSummary } from "@/lib/portfolio/types"

// ============================================================
// Long-form bundles keyed by URL slug. Static imports — typed loosely
// because real-world project bundles each have distinct shapes
// (VoiceMatter has TODO stubs, Full-Stack Template has `showcaseVideo`, etc.).
// We normalise to ProjectDetail below.
// ============================================================

type RawBundle = Record<string, unknown> & {
  title?: string
  shortDescription?: string
  github?: string
  liveDemo?: string
}

const LONG_FORM: Record<string, RawBundle> = {
  "fedxd-data-container-fxdc": fedxdDataContainerData as unknown as RawBundle,
  "fexobot": fexobotData as unknown as RawBundle,
  "fincore": fincoreData as unknown as RawBundle,
  "fullstack-template": fullStackTemplateData as unknown as RawBundle,
  "fxpy": fxpyData as unknown as RawBundle,
  "fxquest": fxquestData as unknown as RawBundle,
  "portfolio-website": portfolioWebsiteData as unknown as RawBundle,
  "teachback": teachbackData as unknown as RawBundle,
  "voicematter": voiceMatterData as unknown as RawBundle,
}

// ============================================================
// Public accessor API
// ============================================================

function inferStatus(title: string): ProjectSummary["status"] {
  const lower = title.toLowerCase()
  if (lower.includes("alpha") || lower.includes("v0.1") || lower.includes("v0.2")) return "alpha"
  if (lower === "voicematter") return "alpha"
  if (lower.includes("fincore") || lower.includes("webstore") || lower.includes("fxchange")) return "in-development"
  return "shipped"
}

function getRowFeatureTitles(title: string): string[] {
  return projectsData.find((p) => p.title === title)?.features ?? []
}

function projectHasBundle(title: string): boolean {
  return projectsWithDetails.includes(title)
}

function arr<T>(v: unknown): T[] {
  return Array.isArray(v) ? (v as T[]) : []
}

function emptyBundle(title: string): RawBundle {
  const row = projectsData.find((p) => p.title === title)
  return {
    title,
    shortDescription: row?.description ?? "",
    github: row?.github ?? "",
    overview: { description: row?.description ?? "" },
  }
}

function pickFeatures(bundle: RawBundle): ProjectFeature[] {
  const raw = bundle.features as Array<{ id?: number; title?: string; icon?: string; description?: string }> | undefined
  if (!Array.isArray(raw)) return []
  return raw
    .filter((f) => f.title && f.description)
    .map((f) => ({
      id: typeof f.id === "number" ? f.id : 0,
      title: String(f.title),
      icon: String(f.icon ?? "Sparkles"),
      description: String(f.description),
    }))
}

function normaliseFeatureTitles(bundle: RawBundle, fallback: string[]): string[] {
  const fromBundle = pickFeatures(bundle).map((f) => f.title)
  if (fromBundle.length > 0) return fromBundle
  return fallback
}

export function getAllProjects(): ProjectSummary[] {
  return getAllProjectSlugs().map((slug) => {
    const row = findProjectBySlug(slug)
    const bundle = LONG_FORM[slug] ?? emptyBundle(row?.title ?? slug)
    const title = bundle.title ?? row?.title ?? slug
    const detail = normaliseToProjectDetail(slug, bundle, row)
    return {
      slug: detail.slug,
      title: detail.title,
      shortDescription: detail.shortDescription,
      description: detail.description,
      github: detail.github,
      tech: detail.tech,
      features: detail.featureTitles,
      badge: detail.badge,
      status: detail.status,
      hasLongForm: detail.hasLongForm,
    }
  })
}

export function getProject(slug: string): ProjectDetail | null {
  const row = findProjectBySlug(slug)
  if (!row) return null
  const bundle = LONG_FORM[slug] ?? emptyBundle(row.title)
  return normaliseToProjectDetail(slug, bundle, row)
}

export function getAllProjectDetails(): ProjectDetail[] {
  return getAllProjectSlugs().flatMap((slug) => {
    const detail = getProject(slug)
    return detail ? [detail] : []
  })
}

export function getRepoUrl(titleOrSlug: string): string | null {
  const slugMatch = projectsData.find((p) => slugify(p.title) === titleOrSlug)
  const fromRow = slugMatch?.github ?? null
  if (fromRow) return fromRow
  const byLinks = links as Record<string, string>
  return byLinks[titleOrSlug] ?? byLinks[slugMatch?.title ?? ""] ?? null
}

export { getAllProjectSlugs, projectPath }

// ============================================================
// Visual presentation helpers for SEO pages (kept separate from
// ProjectSummary so /content.json stays lean & semantic).
// ============================================================

export interface ProjectThemeMeta {
  accent: string
  accentSecondary: string
  bg: string
  surface: string
  border: string
  buttonStyle: string
}

export interface ProjectScreenshot {
  src: string
  caption: string
  category: string
  description: string
}

export interface ProjectShowcaseVideo {
  url: string
  title: string
  duration: string
}

export interface ProjectPresentation {
  slug: string
  category: string
  categoryLabel: string
  featured: boolean
  liveDemo: string | null
  layout: string
  theme: ProjectThemeMeta
  screenshots: ProjectScreenshot[]
  showcaseVideo: ProjectShowcaseVideo | null
}

export interface ProjectCategoryGroup {
  id: string
  label: string
  description: string
  projects: Array<{ summary: ProjectSummary; presentation: ProjectPresentation }>
}

const IMAGE_EXT_RE = /\.(png|jpe?g|webp|gif|svg)$/i

const DEFAULT_THEME: ProjectThemeMeta = {
  accent: "#a78bfa",
  accentSecondary: "#3cf28a",
  bg: "#0b0716",
  surface: "rgba(25, 19, 44, 0.72)",
  border: "rgba(167, 139, 250, 0.24)",
  buttonStyle: "rounded",
}

function cleanStr(val: unknown): string {
  return typeof val === "string" ? val.trim() : ""
}

export function getProjectPresentation(slug: string): ProjectPresentation {
  const row = findProjectBySlug(slug) as (Record<string, unknown> & {
    slug?: string
    category?: string
    featured?: boolean
    liveDemo?: string | null
    screenshotDir?: string | null
    layout?: string
    theme?: Partial<ProjectThemeMeta>
  }) | undefined
  const bundle = LONG_FORM[slug]

  const category = cleanStr(row?.category) || "fullstack-web"
  const catMeta = PROJECT_CATEGORIES.find((c) => c.id === category)

  const rawLive = cleanStr(row?.liveDemo) || cleanStr(bundle?.liveDemo)
  const liveDemo = rawLive && /^https?:\/\//i.test(rawLive) ? rawLive : null

  const screenshotDir = cleanStr(row?.screenshotDir)
  const rawShots = arr<Record<string, unknown>>(bundle?.screenshots)
  const screenshots: ProjectScreenshot[] = []
  if (screenshotDir) {
    for (const item of rawShots) {
      const filename = cleanStr(item?.filename)
      if (!filename || !IMAGE_EXT_RE.test(filename)) continue
      screenshots.push({
        src: `/screenshots/${encodeURIComponent(screenshotDir)}/${encodeURIComponent(filename)}`,
        caption: cleanStr(item.caption) || filename.replace(IMAGE_EXT_RE, "").replace(/[-_]+/g, " "),
        category: cleanStr(item.category),
        description: cleanStr(item.description),
      })
    }
  }

  const rawVid = bundle?.showcaseVideo as Record<string, unknown> | undefined
  const vidUrl = cleanStr(rawVid?.url)
  const showcaseVideo: ProjectShowcaseVideo | null =
    vidUrl && /^https?:\/\//i.test(vidUrl)
      ? {
          url: vidUrl,
          title: cleanStr(rawVid?.title) || "Watch Demo",
          duration: cleanStr(rawVid?.duration),
        }
      : null

  const rowTheme = row?.theme
  const theme: ProjectThemeMeta = {
    accent: cleanStr(rowTheme?.accent) || DEFAULT_THEME.accent,
    accentSecondary: cleanStr(rowTheme?.accentSecondary) || DEFAULT_THEME.accentSecondary,
    bg: cleanStr(rowTheme?.bg) || DEFAULT_THEME.bg,
    surface: cleanStr(rowTheme?.surface) || DEFAULT_THEME.surface,
    border: cleanStr(rowTheme?.border) || DEFAULT_THEME.border,
    buttonStyle: cleanStr(rowTheme?.buttonStyle) || DEFAULT_THEME.buttonStyle,
  }

  return {
    slug,
    category,
    categoryLabel: catMeta?.label ?? category,
    featured: Boolean(row?.featured),
    liveDemo,
    layout: cleanStr(row?.layout) || "showcase",
    theme,
    screenshots,
    showcaseVideo,
  }
}

export function getFeaturedProjectsWithPresentation(): Array<{
  summary: ProjectSummary
  presentation: ProjectPresentation
}> {
  const all = getAllProjects()
  const out: Array<{ summary: ProjectSummary; presentation: ProjectPresentation }> = []
  for (const summary of all) {
    const presentation = getProjectPresentation(summary.slug)
    if (presentation.featured) {
      out.push({ summary, presentation })
      if (out.length >= MAX_FEATURED_PROJECTS) break
    }
  }
  return out
}

export function getProjectCategoriesWithProjects(): ProjectCategoryGroup[] {
  const all = getAllProjects().map((summary) => ({
    summary,
    presentation: getProjectPresentation(summary.slug),
  }))

  return PROJECT_CATEGORIES.map((cat) => ({
    id: cat.id,
    label: cat.label,
    description: cat.description,
    projects: all.filter((item) => item.presentation.category === cat.id),
  })).filter((group) => group.projects.length > 0)
}

// ============================================================
// Normalisation (raw bundle → ProjectDetail)
// ============================================================

function normaliseToProjectDetail(
  slug: string,
  bundle: RawBundle,
  fallbackRow: ReturnType<typeof findProjectBySlug>
): ProjectDetail {
  const title = bundle.title ?? fallbackRow?.title ?? slug
  const overview = (bundle.overview as Record<string, unknown> | undefined) ?? {}
  const architecture = (bundle.architecture as Record<string, unknown> | undefined) ?? {}
  const diagram = (architecture.diagram as Record<string, unknown> | undefined) ?? {}
  const howWeSolveRaw = arr<{ problem: string; solution: string; benefit: string }>(overview.howWeSolve)
  const uniqueFeaturesRaw = arr<{ icon: string; title: string; points: string[] }>(overview.uniqueFeatures)

  const featureObjects = pickFeatures(bundle)
  const fallbackFeatures = getRowFeatureTitles(title)
  const featureTitles = normaliseFeatureTitles(bundle, fallbackFeatures)

  return {
    slug,
    title,
    shortDescription: (bundle.shortDescription as string | undefined) ?? fallbackRow?.description ?? "",
    description:
      (typeof overview.description === "string" && overview.description.trim()) ||
      (bundle.shortDescription as string | undefined) ||
      fallbackRow?.description ||
      "",
    github: (bundle.github as string | undefined) || fallbackRow?.github || null,
    tech: (fallbackRow?.tech ?? []) as string[],
    features: featureObjects,
    featureTitles,
    badge: ((bundle.badges as { text: string }[] | undefined)?.[0]?.text ??
      (fallbackRow as { badge?: string } | null)?.badge ??
      null),
    status: inferStatus(title),
    hasLongForm: projectHasBundle(title),
    techStack: (bundle.techStack as { name: string; version: string; category: string }[] | undefined) ?? [],
    overview: {
      description:
        (typeof overview.description === "string" && overview.description.trim()) ||
        (fallbackRow?.description ?? ""),
      problemIntro: (overview.problemIntro as string | undefined) ?? "",
      problemStatement: arr<string>(overview.problemStatement),
      howWeSolve: howWeSolveRaw.filter((s) => s.problem && s.solution),
      targetAudience: arr<string>(overview.targetAudience),
      uniqueFeatures: uniqueFeaturesRaw.filter((u) => u.title),
      useCases: arr<string>(overview.useCases),
    },
    mainFlow: (() => {
      const mf = (bundle.mainFlow as Record<string, unknown> | undefined) ?? {}
      return {
        title: (mf.title as string | undefined) ?? "",
        subtitle: (mf.subtitle as string | undefined) ?? "",
        description: (mf.description as string | undefined) ?? "",
        oneLiner: (mf.oneLiner as string | undefined) ?? "",
        steps: arr<{ step: number; action: string; icon: string; description: string }>(mf.steps),
        corePrinciples: arr<string>(mf.corePrinciples),
      }
    })(),
    architecture: {
      description: (architecture.description as string | undefined) ?? "",
      servicesTitle: (architecture.servicesTitle as string | undefined) ?? "Services",
      servicesIntro: (architecture.servicesIntro as string | undefined) ?? "",
      diagram: {
        title: (diagram.title as string | undefined) ?? "",
        description: (diagram.description as string | undefined) ?? "",
        layers: (diagram.layers as unknown) ?? [],
      },
      services: arr<{ name: string; description: string; tech: string[] }>(architecture.services),
    },
    apiEndpoints: (bundle.apiEndpoints as ProjectDetail["apiEndpoints"] | undefined) ?? [],
    setupSteps: (bundle.setupSteps as ProjectDetail["setupSteps"] | undefined) ?? [],
    requirements: ((bundle.requirements as ProjectDetail["requirements"] | undefined) ?? {
      os: [],
      hardware: {
        minimum: { ram: "", cpu: "", disk: "" },
        recommended: { ram: "", cpu: "", disk: "" },
      },
      software: [],
      externalServices: [],
    }),
    knownIssues: arr<string>(bundle.knownIssues),
    futureEnhancements: arr<string>(bundle.futureEnhancements),
    relatedProjects: arr<string>(bundle.relatedProjects),
  }
}

// mainFlow typing quirk: every project has different fields; thin to a partial
// of the expected shape at call sites.
type _Guard = ProjectDetail["mainFlow"]
const _guard: _Guard = {} as _Guard
void _guard
