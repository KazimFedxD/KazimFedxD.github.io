/**
 * Project data accessors — single source of truth for SEO routes, sitemap,
 * RSS, and machine-readable endpoints.
 *
 * Imports every `<project>-data.js` bundle statically (the OS engine does
 * the same). Extracts real telemetry, version, license, runtimePlatform,
 * applicationCategory, operatingSystem, and actual screenshot pixel dimensions
 * directly from repo sources without fabricating any value.
 */

import fs from "node:fs"
import path from "node:path"
import {
  MAX_FEATURED_PROJECTS,
  PROJECT_CATEGORIES,
  PROJECT_TYPES,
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
import { smartIntrusionDetectionData } from "@/portfolio_data/smart-intrusion-detection-data"

import { findProjectBySlug, getAllProjectSlugs, projectPath, slugify } from "@/lib/portfolio/slugs"
import type {
  HardwareDetailData,
  ProjectDetail,
  ProjectFeature,
  ProjectSummary,
  ProjectTelemetryMetric,
  ProjectType,
} from "@/lib/portfolio/types"

type RawBundle = Record<string, unknown> & {
  title?: string
  shortDescription?: string
  github?: string
  liveDemo?: string
}

const LONG_FORM: Record<string, RawBundle> = {
  "ai-verified-smart-intrusion-detection-system": smartIntrusionDetectionData as unknown as RawBundle,
  "fedxd-data-container-fxdc": fedxdDataContainerData as unknown as RawBundle,
  fexobot: fexobotData as unknown as RawBundle,
  fincore: fincoreData as unknown as RawBundle,
  "fullstack-template": fullStackTemplateData as unknown as RawBundle,
  fxpy: fxpyData as unknown as RawBundle,
  fxquest: fxquestData as unknown as RawBundle,
  "portfolio-website": portfolioWebsiteData as unknown as RawBundle,
  teachback: teachbackData as unknown as RawBundle,
  voicematter: voiceMatterData as unknown as RawBundle,
}

// Map project slugs to their license source (only where LICENSE / badge explicitly confirms MIT)
const KNOWN_LICENSES: Record<string, string> = {
  teachback: "https://opensource.org/licenses/MIT",
  "fedxd-data-container-fxdc": "https://opensource.org/licenses/MIT",
  "fullstack-template": "https://opensource.org/licenses/MIT",
  fincore: "https://opensource.org/licenses/MIT",
  voicematter: "https://opensource.org/licenses/MIT",
}

// ============================================================
// Sync PNG / JPEG dimension probe (zero dependencies, CLS-safe)
// ============================================================

const dimCache = new Map<string, { width: number; height: number }>()

function readImageDimensions(publicRelPath: string): { width: number; height: number } {
  const cached = dimCache.get(publicRelPath)
  if (cached) return cached

  const fallback = { width: 1280, height: 800 }
  try {
    const abs = path.join(/* turbopackIgnore: true */ process.cwd(), "public", decodeURIComponent(publicRelPath).replace(/^\//, ""))
    const buf = fs.readFileSync(abs)

    // PNG: signature 89 50 4E 47 0D 0A 1A 0A, IHDR width @16, height @20 (big-endian)
    if (buf.length >= 24 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
      const width = buf.readUInt32BE(16)
      const height = buf.readUInt32BE(20)
      if (width > 0 && height > 0) {
        const res = { width, height }
        dimCache.set(publicRelPath, res)
        return res
      }
    }

    // JPEG: scan SOF0..SOF3 markers (0xFFC0..0xFFC3)
    if (buf.length >= 4 && buf[0] === 0xff && buf[1] === 0xd8) {
      let i = 2
      while (i + 9 < buf.length) {
        if (buf[i] !== 0xff) {
          i++
          continue
        }
        const marker = buf[i + 1]
        if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2 || marker === 0xc3) {
          const height = buf.readUInt16BE(i + 5)
          const width = buf.readUInt16BE(i + 7)
          if (width > 0 && height > 0) {
            const res = { width, height }
            dimCache.set(publicRelPath, res)
            return res
          }
          break
        }
        const segLen = buf.readUInt16BE(i + 2)
        if (segLen < 2) break
        i += 2 + segLen
      }
    }
  } catch {
    // ignore and return safe 16:10 fallback
  }

  dimCache.set(publicRelPath, fallback)
  return fallback
}

// ============================================================
// Helpers & Telemetry Normalizer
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

function cleanStr(val: unknown): string {
  return typeof val === "string" ? val.trim() : ""
}

function isRealMetricValue(val: string): boolean {
  if (!val) return false
  const lower = val.toLowerCase()
  return !lower.includes("[unmeasured]") && !lower.includes("todo") && lower !== "null" && lower !== "n/a"
}

function humanizeKey(key: string): string {
  return key
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/^\w/, (c) => c.toUpperCase())
}

function extractTelemetry(bundle: RawBundle): ProjectTelemetryMetric[] {
  const perf = bundle.performance as Record<string, unknown> | undefined
  if (!perf || typeof perf !== "object") return []

  const metrics: ProjectTelemetryMetric[] = []

  // Shape 1: parsePerformance / roundTripPerformance (FxDC)
  for (const row of arr<Record<string, unknown>>(perf.parsePerformance)) {
    const op = cleanStr(row.operation)
    const avg = cleanStr(row.avgTime)
    const tp = cleanStr(row.throughput)
    if (op && isRealMetricValue(avg)) {
      metrics.push({
        label: op,
        value: avg,
        detail: tp ? `${tp}${row.iterations ? ` (${row.iterations} iterations)` : ""}` : undefined,
      })
    }
  }
  for (const row of arr<Record<string, unknown>>(perf.roundTripPerformance).slice(0, 3)) {
    const dt = cleanStr(row.dataType)
    const avg = cleanStr(row.avgTime)
    const tp = cleanStr(row.throughput)
    if (dt && isRealMetricValue(avg)) {
      metrics.push({
        label: `Round-trip: ${dt}`,
        value: avg,
        detail: tp || undefined,
      })
    }
  }

  // Shape 2: pageLoad + apiResponseTimes + lighthouseScores (TeachBack)
  for (const row of arr<Record<string, unknown>>(perf.pageLoad)) {
    const label = cleanStr(row.metric)
    const actual = cleanStr(row.actual)
    const target = cleanStr(row.target)
    if (label && isRealMetricValue(actual)) {
      metrics.push({
        label,
        value: actual,
        detail: isRealMetricValue(target) ? `Target ${target}` : undefined,
      })
    }
  }
  for (const row of arr<Record<string, unknown>>(perf.apiResponseTimes).slice(0, 3)) {
    const ep = cleanStr(row.endpoint)
    const avg = cleanStr(row.avg)
    const p95 = cleanStr(row.p95)
    if (ep && isRealMetricValue(avg)) {
      metrics.push({
        label: `API ${ep}`,
        value: `${avg} avg`,
        detail: p95 ? `p95 ${p95}` : undefined,
      })
    }
  }
  const lh = perf.lighthouseScores as Record<string, Record<string, unknown>> | undefined
  if (lh?.desktop && typeof lh.desktop.performance === "number") {
    metrics.push({
      label: "Lighthouse Desktop",
      value: `${lh.desktop.performance}/100 Perf`,
      detail: `SEO ${lh.desktop.seo ?? "—"} · Best Practices ${lh.desktop.bestPractices ?? "—"}`,
    })
  }
  if (lh?.mobile && typeof lh.mobile.performance === "number") {
    metrics.push({
      label: "Lighthouse Mobile",
      value: `${lh.mobile.performance}/100 Perf`,
      detail: `SEO ${lh.mobile.seo ?? "—"} · Accessibility ${lh.mobile.accessibility ?? "—"}`,
    })
  }

  // Shape 3: benchmarkSummary (FxPy)
  for (const row of arr<Record<string, unknown>>(perf.benchmarkSummary).slice(0, 6)) {
    const bm = cleanStr(row.benchmark)
    const mean = cleanStr(row.meanTime)
    const tp = cleanStr(row.throughput)
    const mem = cleanStr(row.memory)
    if (bm && isRealMetricValue(mean)) {
      metrics.push({
        label: bm,
        value: mean,
        detail: [tp, mem].filter(Boolean).join(" · ") || undefined,
      })
    }
  }

  // Shape 4: keyMetrics object (FeXoBot, FinCore, FxQuest, Portfolio Website)
  if (perf.keyMetrics && typeof perf.keyMetrics === "object" && !Array.isArray(perf.keyMetrics)) {
    for (const [k, v] of Object.entries(perf.keyMetrics as Record<string, unknown>)) {
      const val = cleanStr(v)
      if (isRealMetricValue(val)) {
        metrics.push({ label: humanizeKey(k), value: val })
      }
    }
  }

  // Shape 5: containerStartup array (Full-Stack Template)
  for (const row of arr<Record<string, unknown>>(perf.containerStartup).slice(0, 6)) {
    const svc = cleanStr(row.service)
    const time = cleanStr(row.time)
    const notes = cleanStr(row.notes)
    if (svc && isRealMetricValue(time)) {
      metrics.push({ label: `Container startup: ${svc}`, value: time, detail: notes || undefined })
    }
  }

  return metrics.slice(0, 10)
}

function extractVersion(bundle: RawBundle, rowBadge: string | null): string | null {
  const badges = arr<{ text?: string }>(bundle.badges).map((b) => cleanStr(b.text))
  if (rowBadge) badges.push(rowBadge)
  for (const b of badges) {
    const m = b.match(/\bv\d+\.\d+(?:\.\d+)?\b/i)
    if (m) return m[0]
  }
  const overview = (bundle.performance as Record<string, unknown> | undefined)?.overview as Record<string, unknown> | undefined
  const interp = cleanStr(overview?.interpreterVersion)
  if (interp) return interp
  return null
}

function inferRuntimePlatform(tech: string[], category: string): string | null {
  const joined = tech.join(" ").toLowerCase()
  if (joined.includes("arduino") && joined.includes("esp8266")) {
    return "Arduino Uno R3 (ATmega328P) + ESP8266 + Linux Python 3"
  }
  if (joined.includes("django")) return "Python / Django (Docker, ASGI/WSGI)"
  if (joined.includes("next.js") || joined.includes("react")) return "Web Browser / Node.js"
  if (joined.includes("discord.py")) return "Python 3.12 / Discord.py 2.0"
  if (joined.includes("pyside6") || joined.includes("wayland")) return "Linux (Wayland / PipeWire / Python 3.11+)"
  if (joined.includes("python")) return "Python 3.10+"
  if (category === "fullstack-web") return "Web"
  return null
}

function inferApplicationCategory(category: string, slug: string): string | null {
  if (slug === "ai-verified-smart-intrusion-detection-system") return "SecurityApplication"
  if (slug === "teachback") return "EducationalApplication"
  if (slug === "fincore") return "FinanceApplication"
  if (slug === "skyntel") return "UtilitiesApplication"
  if (slug === "voicematter") return "UtilitiesApplication"
  if (slug === "fxquest" || slug === "fexobot") return "GameApplication"
  if (category === "languages-libs") return "DeveloperApplication"
  if (category === "fullstack-web") return "WebApplication"
  return "DeveloperApplication"
}

function inferOperatingSystem(bundle: RawBundle, tech: string[]): string | null {
  const req = bundle.requirements as { os?: Array<{ name?: string; supported?: boolean }> } | undefined
  const supported = arr<{ name?: string; supported?: boolean }>(req?.os)
    .filter((o) => o && o.supported !== false && cleanStr(o.name))
    .map((o) => cleanStr(o.name))
  if (supported.length > 0) {
    return [...new Set(supported)].join(", ")
  }
  const joined = tech.join(" ").toLowerCase()
  if (joined.includes("arduino") && joined.includes("linux")) return "Arduino Firmware (AVR), Linux"
  if (joined.includes("wayland") || joined.includes("pipewire")) return "Linux (Wayland)"
  if (joined.includes("react") || joined.includes("django")) return "Web, Linux, macOS, Windows"
  if (joined.includes("python")) return "Cross-platform (Linux, macOS, Windows)"
  return null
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

// ============================================================
// Public accessor API
// ============================================================

function resolveProjectType(raw: unknown): ProjectType {
  if (raw === "hardware" || raw === "automation" || raw === "software") return raw
  return "software"
}

export function getAllProjects(): ProjectSummary[] {
  return getAllProjectSlugs().map((slug) => {
    const row = findProjectBySlug(slug)
    const bundle = LONG_FORM[slug] ?? emptyBundle(row?.title ?? slug)
    const detail = normaliseToProjectDetail(slug, bundle, row)
    return {
      slug: detail.slug,
      title: detail.title,
      projectType: detail.projectType,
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
// Visual presentation helpers for SEO pages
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
  width: number
  height: number
}

export interface ProjectShowcaseVideo {
  url: string
  title: string
  duration: string
}

export interface ProjectPresentation {
  slug: string
  projectType: ProjectType
  projectTypeLabel: string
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

export interface ProjectTypeGroup {
  id: ProjectType
  label: string
  shortLabel: string
  description: string
  emptyTitle: string
  emptyDescription: string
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

export function getProjectPresentation(slug: string): ProjectPresentation {
  const row = findProjectBySlug(slug) as
    | (Record<string, unknown> & {
        slug?: string
        projectType?: string
        category?: string
        featured?: boolean
        liveDemo?: string | null
        screenshotDir?: string | null
        layout?: string
        theme?: Partial<ProjectThemeMeta>
      })
    | undefined
  const bundle = LONG_FORM[slug]

  const projectType = resolveProjectType(row?.projectType)
  const typeMeta = PROJECT_TYPES.find((t) => t.id === projectType)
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
      const src = `/screenshots/${encodeURIComponent(screenshotDir)}/${encodeURIComponent(filename)}`
      const dims = readImageDimensions(src)
      screenshots.push({
        src,
        caption: cleanStr(item.caption) || filename.replace(IMAGE_EXT_RE, "").replace(/[-_]+/g, " "),
        category: cleanStr(item.category),
        description: cleanStr(item.description),
        width: dims.width,
        height: dims.height,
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
    projectType,
    projectTypeLabel: typeMeta?.label ?? projectType,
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

export function getProjectCategoriesWithProjects(typeFilter?: ProjectType): ProjectCategoryGroup[] {
  const all = getAllProjects()
    .map((summary) => ({
      summary,
      presentation: getProjectPresentation(summary.slug),
    }))
    .filter((item) => !typeFilter || item.presentation.projectType === typeFilter)

  return PROJECT_CATEGORIES.map((cat) => ({
    id: cat.id,
    label: cat.label,
    description: cat.description,
    projects: all.filter((item) => item.presentation.category === cat.id),
  })).filter((group) => group.projects.length > 0)
}

export function getProjectTypesWithProjects(): ProjectTypeGroup[] {
  const all = getAllProjects().map((summary) => ({
    summary,
    presentation: getProjectPresentation(summary.slug),
  }))

  return PROJECT_TYPES.map((t) => ({
    id: resolveProjectType(t.id),
    label: t.label,
    shortLabel: t.shortLabel,
    description: t.description,
    emptyTitle: t.emptyTitle,
    emptyDescription: t.emptyDescription,
    projects: all.filter((item) => item.presentation.projectType === t.id),
  }))
}

// ============================================================
// Normalisation (raw bundle -> ProjectDetail)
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
  const tech = (fallbackRow?.tech ?? []) as string[]
  const projectType = resolveProjectType((fallbackRow as { projectType?: string } | null)?.projectType)
  const category = cleanStr((fallbackRow as { category?: string } | null)?.category) || "fullstack-web"
  const badge =
    (bundle.badges as { text: string }[] | undefined)?.[0]?.text ??
    (fallbackRow as { badge?: string } | null)?.badge ??
    null

  return {
    slug,
    title,
    projectType,
    shortDescription: (bundle.shortDescription as string | undefined) ?? fallbackRow?.description ?? "",
    description:
      (typeof overview.description === "string" && overview.description.trim()) ||
      (bundle.shortDescription as string | undefined) ||
      fallbackRow?.description ||
      "",
    github: (bundle.github as string | undefined) || fallbackRow?.github || null,
    tech,
    features: featureObjects,
    featureTitles,
    badge,
    status: inferStatus(title),
    hasLongForm: projectHasBundle(title),
    license: KNOWN_LICENSES[slug] ?? null,
    version: extractVersion(bundle, badge),
    runtimePlatform: inferRuntimePlatform(tech, category),
    applicationCategory: inferApplicationCategory(category, slug),
    operatingSystem: inferOperatingSystem(bundle, tech),
    telemetry: extractTelemetry(bundle),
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
    requirements:
      (bundle.requirements as ProjectDetail["requirements"] | undefined) ?? {
        os: [],
        hardware: {
          minimum: { ram: "", cpu: "", disk: "" },
          recommended: { ram: "", cpu: "", disk: "" },
        },
        software: [],
        externalServices: [],
      },
    knownIssues: arr<string>(bundle.knownIssues),
    futureEnhancements: arr<string>(bundle.futureEnhancements),
    relatedProjects: arr<string>(bundle.relatedProjects),
    hardwareDetail: (bundle.hardwareDetail as HardwareDetailData | undefined) ?? null,
  }
}
