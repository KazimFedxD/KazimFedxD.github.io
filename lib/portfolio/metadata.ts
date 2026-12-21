/**
 * Shared metadata builder for all fedxd.net routes.
 *
 * Why this exists (D2 / D4 / D13 / D14 / D23):
 *   Next.js does NOT deep-merge `openGraph` or `twitter` objects — when a sub-page
 *   declares its own `openGraph`, it replaces the root layout's `images` array.
 *   Routing every page through `buildPageMetadata()` makes it structurally
 *   impossible to drop `og:image`, `twitter:image`, or `alternates.canonical`,
 *   and keeps `<title>` and `og:title` aligned.
 */

import type { Metadata } from "next"
import { SITE_NAME, SITE_URL } from "@/config/constants"

export const TITLE_SUFFIX = ` | ${SITE_NAME} (FedxD)`
export const DEFAULT_OG_IMAGE = "/og-image.png"

export interface PageMetadataInput {
  /** Short title segment BEFORE ` | Kazim Abbas (FedxD)`. Full rendered title should be 50–60 chars. */
  title: string
  /** 140–160 char self-contained meta description (avoid raw apostrophes that become &#x27;). */
  description: string
  /** Canonical path starting with `/` (e.g. `/about`, `/projects/teachback`). */
  canonicalPath: string
  /** OpenGraph type: use "profile" ONLY for /about. */
  ogType?: "website" | "article" | "profile"
  /** Path under /public (defaults to /og-image.png). */
  ogImage?: string
  /** Descriptive alt text for the OG image. */
  ogImageAlt?: string
  /** Optional RSS / alternate link types (e.g. on /blog). */
  alternateTypes?: Record<string, string>
  /** Optional article publish/modify timestamps (ISO 8601). */
  publishedTime?: string
  modifiedTime?: string
  /** Optional keywords for article/blog pages. */
  keywords?: string[]
}

export function buildPageMetadata(input: PageMetadataInput): Metadata {
  const fullTitle = `${input.title}${TITLE_SUFFIX}`
  const imagePath = input.ogImage ?? DEFAULT_OG_IMAGE
  const absoluteImageUrl = imagePath.startsWith("http") ? imagePath : `${SITE_URL}${imagePath}`
  const absolutePageUrl = input.canonicalPath === "/" ? SITE_URL : `${SITE_URL}${input.canonicalPath}`
  const imageAlt = input.ogImageAlt ?? `${fullTitle} — ${SITE_URL}`
  const ogType = input.ogType ?? "website"

  const openGraph: Metadata["openGraph"] = {
    title: fullTitle,
    description: input.description,
    url: absolutePageUrl,
    siteName: `${SITE_NAME} (FedxD)`,
    type: ogType,
    images: [
      {
        url: absoluteImageUrl,
        width: 1200,
        height: 630,
        alt: imageAlt,
      },
    ],
    ...(ogType === "article" && input.publishedTime ? { publishedTime: input.publishedTime } : {}),
    ...(ogType === "article" && input.modifiedTime ? { modifiedTime: input.modifiedTime } : {}),
  }

  return {
    title: input.title,
    description: input.description,
    ...(input.keywords ? { keywords: input.keywords } : {}),
    alternates: {
      canonical: input.canonicalPath,
      ...(input.alternateTypes ? { types: input.alternateTypes } : {}),
    },
    openGraph,
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: input.description,
      images: [absoluteImageUrl],
    },
  }
}

/**
 * Curated per-project title segments (28–38 chars so `<segment> | Kazim Abbas (FedxD)`
 * lands strictly within 50–60 chars) and 140–160 char descriptions (no raw apostrophes).
 */
export const PROJECT_SEO_COPY: Record<string, { title: string; description: string }> = {
  "ai-verified-smart-intrusion-detection-system": {
    title: "Smart Intrusion Detection — Edge IoT",
    description:
      "AI-Verified Smart Intrusion Detection System by Kazim Abbas (FedxD): Arduino Uno, ESP8266, PIR sensor, and offline CPU YOLOv8n plus DeepFace SFace AI.",
  },
  teachback: {
    title: "TeachBack — Voice-First AI Learning",
    description:
      "TeachBack by Kazim Abbas (FedxD): voice-first AI learning app built with Django Channels, Deepgram, Groq, and ElevenLabs. Best Use of AI at AI Preneur 2026.",
  },
  skyntel: {
    title: "Skyntel — AI Weather & Alert Platform",
    description:
      "Skyntel by Kazim Abbas (FedxD): 2nd Place at NASA Space Apps Karachi 2025. AI weather queries, alerts, and Celery automation on Django REST and Docker.",
  },
  "fedxd-data-container-fxdc": {
    title: "FxDC — Python Data Container Library",
    description:
      "FedxD Data Container (FxDC) by Kazim Abbas (FedxD): live PyPI Python library with custom lexer, parser, and class serialization at 0.043ms average parse time.",
  },
  fxpy: {
    title: "FxPy — Custom Interpreted Language",
    description:
      "FxPy by Kazim Abbas (FedxD): dynamically-typed interpreted programming language in Python with custom lexer, recursive-descent AST parser, functions, and REPL.",
  },
  "fullstack-template": {
    title: "Full-Stack Template — Django & React",
    description:
      "Full-Stack Template by Kazim Abbas (FedxD): production Django 5.2, React 19, PostgreSQL, Redis, Celery, Nginx, and Docker Compose starter with JWT auth.",
  },
  fincore: {
    title: "FinCore — Personal & Islamic Finance",
    description:
      "FinCore by Kazim Abbas (FedxD): Django 5.2 and React 19 wealth management platform with income tracking, expense analytics, and automated Khums and Zakat math.",
  },
  fexobot: {
    title: "FeXoBot — Modular Discord Utility Bot",
    description:
      "FeXoBot by Kazim Abbas (FedxD): Python 3.12 and Discord.py 2.0 cog-based bot with moderation, games, leveling, support tickets, Celery tasks, and API tooling.",
  },
  fxquest: {
    title: "FxQuest — Discord Game & Economy Bot",
    description:
      "FxQuest by Kazim Abbas (FedxD): Python 3.12 Discord gaming bot with 8+ games (Poker, Blackjack, UNO), virtual economy, Minecraft-style mining, and XP leveling.",
  },
  fxchange: {
    title: "FxChange — Demo Stock & Crypto App",
    description:
      "FxChange by Kazim Abbas (FedxD): Django demo trading platform for virtual stock and crypto portfolios, live market charts, email verification, and admin panels.",
  },
  webstore: {
    title: "Webstore — Django E-Commerce System",
    description:
      "Webstore by Kazim Abbas (FedxD): Django e-commerce backend with inventory management, discount codes, shopping carts, checkout math, and custom admin.",
  },
  voicematter: {
    title: "VoiceMatter — Linux Voice Dictation",
    description:
      "VoiceMatter by Kazim Abbas (FedxD): press-to-record Linux dictation daemon using Deepgram Nova-3, LLM editing, PySide6 overlay, PipeWire, Wayland, and ydotool.",
  },
  "portfolio-website": {
    title: "Portfolio Website — FX-01 & Next.js",
    description:
      "Portfolio Website by Kazim Abbas (FedxD): dual-surface fedxd.net architecture combining an interactive retro FX-01 desktop with static zero-JS semantic HTML.",
  },
  "fedxd-pipy": {
    title: "FedxD-PiPy — Python Utility Package",
    description:
      "FedxD-PiPy by Kazim Abbas (FedxD): open-source Python utility package offering color and unit converters plus helpers for openpyxl, discord.py, and pygame.",
  },
}

export function getProjectSeoMeta(slug: string, fallbackTitle: string, fallbackDesc: string): {
  title: string
  description: string
} {
  const curated = PROJECT_SEO_COPY[slug]
  if (curated) return curated

  const maxSeg = 60 - TITLE_SUFFIX.length
  const baseTitle = `${fallbackTitle} — Open-Source Project`
  const title = baseTitle.length <= maxSeg ? baseTitle : fallbackTitle.slice(0, maxSeg)

  const clean = fallbackDesc.replace(/'/g, "").replace(/\s+/g, " ").trim()
  const prefix = `${fallbackTitle} by Kazim Abbas (FedxD): `
  const combined = clean.startsWith(fallbackTitle) ? clean : `${prefix}${clean}`
  const description =
    combined.length > 160
      ? combined.slice(0, 157).replace(/\s+\S*$/, "") + "..."
      : combined.length < 140
        ? `${combined} Built by Kazim Abbas (FedxD), backend and applied-AI engineer in Karachi.`.slice(0, 160)
        : combined

  return { title, description }
}
