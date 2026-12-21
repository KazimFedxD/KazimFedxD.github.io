/**
 * Server-only content modification date resolver for sitemap.xml, JSON-LD
 * `dateModified`, and RSS feeds.
 *
 * Derives genuine timestamps from git commit history for the underlying
 * content file(s) of each route (falling back to fs mtime for uncommitted
 * files), never stamping every URL with build-time `new Date()`.
 */

import { execFileSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"

const ROOT = process.cwd()
const cache = new Map<string, Date>()

// Map project slugs to their dedicated data bundle (when one exists)
const PROJECT_BUNDLE_FILES: Record<string, string> = {
  "ai-verified-smart-intrusion-detection-system": "portfolio_data/smart-intrusion-detection-data.js",
  teachback: "portfolio_data/teachback-data.js",
  "fedxd-data-container-fxdc": "portfolio_data/fedxd-data-container-data.js",
  fexobot: "portfolio_data/fexobot-data.js",
  fincore: "portfolio_data/fincore-data.js",
  "fullstack-template": "portfolio_data/fullstack-template-data.js",
  fxpy: "portfolio_data/fxpy-data.js",
  fxquest: "portfolio_data/fxquest-data.js",
  "portfolio-website": "portfolio_data/portfolio-website-data.js",
  voicematter: "portfolio_data/voicematter-data.js",
}

function getFileDate(relPath: string): Date | null {
  const cached = cache.get(relPath)
  if (cached) return cached

  const abs = path.join(/* turbopackIgnore: true */ ROOT, relPath)
  let resolved: Date | null = null

  try {
    const out = execFileSync("git", ["log", "-1", "--format=%cI", "--", relPath], {
      cwd: ROOT,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim()
    if (out) {
      const parsed = new Date(out)
      if (!Number.isNaN(parsed.getTime())) resolved = parsed
    }
  } catch {
    // git unavailable or file untracked — fall back to fs mtime below
  }

  if (!resolved) {
    try {
      const stat = fs.statSync(abs)
      resolved = stat.mtime
    } catch {
      return null
    }
  }

  // Never emit a future timestamp
  const now = new Date()
  if (resolved.getTime() > now.getTime()) {
    resolved = now
  }

  cache.set(relPath, resolved)
  return resolved
}

/**
 * Returns the most recent genuine modification date among the given repo-relative
 * source files, clamped to <= now.
 */
export function getLastModifiedForFiles(relPaths: string[], fallbackIso = "2026-10-17T00:00:00.000Z"): Date {
  let latest: Date | null = null
  for (const rel of relPaths) {
    const d = getFileDate(rel)
    if (d && (!latest || d.getTime() > latest.getTime())) {
      latest = d
    }
  }
  if (latest) return latest
  const fb = new Date(fallbackIso)
  return fb.getTime() > Date.now() ? new Date() : fb
}

export function getProjectLastModified(slug: string): Date {
  const bundleFile = PROJECT_BUNDLE_FILES[slug]
  if (bundleFile) {
    // Prefer the project's own data bundle so each bundled project keeps its distinct date
    return getLastModifiedForFiles([bundleFile])
  }
  return getLastModifiedForFiles(["portfolio_data/projectsData.js"])
}

export function getProjectDatePublished(slug: string): string {
  const bundleFile = PROJECT_BUNDLE_FILES[slug] ?? "portfolio_data/projectsData.js"
  try {
    const out = execFileSync("git", ["log", "--diff-filter=A", "--follow", "--format=%cI", "-1", "--", bundleFile], {
      cwd: ROOT,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim()
    if (out) {
      const parsed = new Date(out)
      if (!Number.isNaN(parsed.getTime())) return parsed.toISOString().slice(0, 10)
    }
  } catch {
    // ignore
  }
  return getProjectLastModified(slug).toISOString().slice(0, 10)
}
