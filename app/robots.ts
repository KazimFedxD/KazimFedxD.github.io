import type { MetadataRoute } from "next"
import { SITE_URL } from "@/config/constants"

// Static export: snapshot robots at build time.
export const dynamic = "force-static"

// User-confirmed policy (decisions.md 2026-10-11, re-confirmed 2026-12-15):
//   - Conventional search crawlers and AI search / on-demand user fetchers are
//     explicitly allowed, with DISALLOWED_PATHS repeated inside EVERY named group
//     (named User-agent groups ignore `User-agent: *`).
//   - Bulk LLM training crawlers remain explicitly disallowed.
//   - /api/, /admin/, /500-test/ stay blocked for surface-area reasons.

const DISALLOWED_PATHS = ["/api/", "/admin/", "/500-test/"]

const SEARCH_FRIENDLY_CRAWLERS = [
  "Googlebot",
  "Google-InspectionTool",
  "Bingbot",
  "Applebot",
  "Slurp",
  "DuckDuckBot",
  "Baiduspider",
  "YandexBot",
  // AI search / citation indexers and on-demand user fetchers
  "OAI-SearchBot",
  "ChatGPT-User",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  "Perplexity",
  "DuckAssistBot",
  "YouBot",
  "Meta-ExternalAgent",
] as const

const TRAINING_CRAWLERS = [
  "GPTBot",
  "ClaudeBot",
  "Claude-Web",
  "anthropic-ai",
  "Applebot-Extended",
  "Google-Extended",
  "CCBot",
  "cohere-ai",
  "cohere-training-data-crawler",
  "ImagesiftBot",
  "Diffbot",
] as const

export default function robots(): MetadataRoute.Robots {
  const allowRules = SEARCH_FRIENDLY_CRAWLERS.map((userAgent) => ({
    userAgent,
    allow: "/",
    disallow: DISALLOWED_PATHS,
  }))

  const disallowRules = TRAINING_CRAWLERS.map((userAgent) => ({
    userAgent,
    disallow: ["/"],
    allow: "",
  }))

  return {
    rules: [
      // Default: allow everything except the sensitive prefixes.
      {
        userAgent: "*",
        allow: "/",
        disallow: DISALLOWED_PATHS,
      },
      ...allowRules,
      ...disallowRules,
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
