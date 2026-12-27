#!/usr/bin/env node
/**
 * Generate 1200x630 PNG Open Graph social cards using sharp + SVG templates.
 * Zero extra dependencies (sharp is already in package.json).
 *
 * All key typography and badges stay strictly within the 1080x600 safe zone
 * (x: 72..1128, y: 48..582) and output PNGs stay well under 300 KB.
 */

import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import sharp from "sharp"
import { projectsData, PROJECT_CATEGORIES, PROJECT_TYPES } from "../portfolio_data/projectsData.js"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, "..")
const PUBLIC_DIR = path.join(ROOT, "public")
const OG_DIR = path.join(PUBLIC_DIR, "og")
const OG_PROJECTS_DIR = path.join(OG_DIR, "projects")
const OG_BLOG_DIR = path.join(OG_DIR, "blog")

fs.mkdirSync(OG_PROJECTS_DIR, { recursive: true })
fs.mkdirSync(OG_BLOG_DIR, { recursive: true })

const WIDTH = 1200
const HEIGHT = 630

function escapeXml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")
}

function stripEmoji(str) {
  return String(str ?? "")
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, "")
    .replace(/\s+/g, " ")
    .trim()
}

function wrapLines(text, maxChars, maxLines) {
  const words = stripEmoji(text).split(/\s+/).filter(Boolean)
  const lines = []
  let current = ""
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word
    if (candidate.length <= maxChars) {
      current = candidate
    } else {
      if (current) lines.push(current)
      current = word
      if (lines.length === maxLines - 1) break
    }
  }
  if (current && lines.length < maxLines) lines.push(current)
  if (lines.length === maxLines && words.join(" ").length > lines.join(" ").length) {
    lines[maxLines - 1] = lines[maxLines - 1].replace(/[.,;:\s]+$/, "") + "..."
  }
  return lines
}

function buildCardSvg({
  eyebrow,
  title,
  subtitle,
  tags = [],
  badge = null,
  accent = "#a78bfa",
  accentSecondary = "#3cf28a",
  bg = "#090612",
  footerRight = "fedxd.net",
}) {
  const cleanTitle = stripEmoji(title)
  const titleLines = wrapLines(cleanTitle, 28, 2)
  const subtitleLines = wrapLines(subtitle, 62, 2)
  const cleanBadge = badge ? stripEmoji(badge) : null
  const pillTags = tags.slice(0, 5).map(stripEmoji).filter(Boolean)

  // Compute pill layout inside safe zone (x starts at 80)
  let pillX = 80
  const pillY = 472
  const pillsSvg = pillTags
    .map((tag) => {
      const w = Math.min(210, Math.max(78, tag.length * 9.6 + 28))
      if (pillX + w > 1120) return ""
      const x = pillX
      pillX += w + 12
      return `
        <rect x="${x}" y="${pillY}" width="${w}" height="34" rx="8"
              fill="#140f24" stroke="${accent}" stroke-opacity="0.35" stroke-width="1.2"/>
        <text x="${x + w / 2}" y="${pillY + 22}" text-anchor="middle"
              font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
              font-size="14" font-weight="600" fill="#e2ddf3">${escapeXml(tag)}</text>
      `
    })
    .join("")

  const titleStartY = titleLines.length === 1 ? 268 : 242
  const titleSvg = titleLines
    .map(
      (line, idx) => `
      <text x="80" y="${titleStartY + idx * 66}"
            font-family="Inter, system-ui, -apple-system, Segoe UI, sans-serif"
            font-size="56" font-weight="800" letter-spacing="-1.2" fill="#f7f5ff">${escapeXml(line)}</text>
    `
    )
    .join("")

  const subStartY = titleLines.length === 1 ? 334 : 368
  const subSvg = subtitleLines
    .map(
      (line, idx) => `
      <text x="80" y="${subStartY + idx * 34}"
            font-family="Inter, system-ui, -apple-system, Segoe UI, sans-serif"
            font-size="24" font-weight="400" fill="#c9c0e4">${escapeXml(line)}</text>
    `
    )
    .join("")

  const badgeW = cleanBadge ? Math.min(440, cleanBadge.length * 9.5 + 34) : 0
  const badgeSvg = cleanBadge
    ? `
      <rect x="${1120 - badgeW}" y="68" width="${badgeW}" height="34" rx="17"
            fill="${accentSecondary}" fill-opacity="0.14" stroke="${accentSecondary}" stroke-opacity="0.45" stroke-width="1.2"/>
      <text x="${1120 - badgeW / 2}" y="90" text-anchor="middle"
            font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
            font-size="14" font-weight="700" fill="${accentSecondary}">${escapeXml(cleanBadge)}</text>
    `
    : ""

  const eyebrowClean = stripEmoji(eyebrow).toUpperCase()
  const eyebrowW = Math.min(360, Math.max(140, eyebrowClean.length * 9.4 + 34))

  return `
  <svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">
    <defs>
      <linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg}"/>
        <stop offset="55%" stop-color="#110b22"/>
        <stop offset="100%" stop-color="#090612"/>
      </linearGradient>
      <radialGradient id="glow1" cx="0.18" cy="0.12" r="0.55">
        <stop offset="0%" stop-color="${accent}" stop-opacity="0.28"/>
        <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="glow2" cx="0.88" cy="0.85" r="0.52">
        <stop offset="0%" stop-color="${accentSecondary}" stop-opacity="0.20"/>
        <stop offset="100%" stop-color="${accentSecondary}" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="topBar" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="${accent}"/>
        <stop offset="100%" stop-color="${accentSecondary}"/>
      </linearGradient>
      <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
        <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#a78bfa" stroke-opacity="0.06" stroke-width="1"/>
      </pattern>
    </defs>

    <!-- Background -->
    <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#bgGrad)"/>
    <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#grid)"/>
    <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#glow1)"/>
    <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#glow2)"/>

    <!-- Glass frame inside safe zone -->
    <rect x="44" y="34" width="1112" height="562" rx="22"
          fill="#100b1e" fill-opacity="0.72" stroke="${accent}" stroke-opacity="0.28" stroke-width="1.5"/>
    <rect x="44" y="34" width="1112" height="5" rx="2.5" fill="url(#topBar)"/>

    <!-- Brand mark + eyebrow -->
    <rect x="80" y="66" width="42" height="38" rx="9"
          fill="${accent}" fill-opacity="0.22" stroke="${accent}" stroke-opacity="0.5" stroke-width="1.4"/>
    <text x="101" y="92" text-anchor="middle"
          font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
          font-size="19" font-weight="800" fill="#f7f5ff">Fx</text>

    <rect x="136" y="68" width="${eyebrowW}" height="34" rx="17"
          fill="${accent}" fill-opacity="0.14" stroke="${accent}" stroke-opacity="0.38" stroke-width="1.2"/>
    <text x="${136 + eyebrowW / 2}" y="90" text-anchor="middle"
          font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
          font-size="13.5" font-weight="700" letter-spacing="1.2" fill="${accent}">${escapeXml(eyebrowClean)}</text>

    ${badgeSvg}

    <!-- Main title + subtitle -->
    ${titleSvg}
    ${subSvg}

    <!-- Tags -->
    ${pillsSvg}

    <!-- Footer divider & attribution -->
    <line x1="80" y1="532" x2="1120" y2="532" stroke="#a78bfa" stroke-opacity="0.18" stroke-width="1"/>
    <text x="80" y="566"
          font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
          font-size="17" font-weight="600" fill="#e2ddf3">Kazim Abbas (FedxD) · Backend &amp; Applied-AI Engineer</text>
    <text x="1120" y="566" text-anchor="end"
          font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
          font-size="17" font-weight="700" fill="${accentSecondary}">${escapeXml(footerRight)}</text>
  </svg>`
}

async function writeCard(outPath, opts) {
  const svg = buildCardSvg(opts)
  await sharp(Buffer.from(svg))
    .png({ compressionLevel: 9, palette: true, quality: 92 })
    .toFile(outPath)
  const stat = fs.statSync(outPath)
  return stat.size
}

const STATIC_CARDS = [
  {
    out: path.join(PUBLIC_DIR, "og-image.png"),
    eyebrow: "FX-01 WORKSTATION",
    badge: "Karachi, PK · Remote-Ready",
    title: "Kazim Abbas (FedxD)",
    subtitle: "Backend & Applied-AI Engineer building Python, Django, PostgreSQL, and voice-first AI systems.",
    tags: ["Python", "Django", "PostgreSQL", "Applied AI", "Linux"],
    accent: "#a78bfa",
    accentSecondary: "#3cf28a",
    footerRight: "fedxd.net",
  },
  {
    out: path.join(OG_DIR, "about.png"),
    eyebrow: "ENTITY PROFILE",
    badge: "BSe Software Engineering · BUKC",
    title: "About Kazim Abbas (FedxD)",
    subtitle: "Backend & Applied-AI Engineer in Karachi, Pakistan. AI Preneur 2026 Best Use of AI & NASA Space Apps 2nd Place.",
    tags: ["Python", "Django", "WebSockets", "Deepgram", "Arch Linux"],
    accent: "#a78bfa",
    accentSecondary: "#3cf28a",
    footerRight: "fedxd.net/about",
  },
  {
    out: path.join(OG_DIR, "hire.png"),
    eyebrow: "OPEN FOR WORK",
    badge: "Remote · Freelance · PKT UTC+5",
    title: "Hire Kazim Abbas (FedxD)",
    subtitle: "Production Django & Python APIs, real-time WebSocket systems, voice-first AI pipelines, and Linux tooling.",
    tags: ["Django & DRF", "PostgreSQL", "AI Pipelines", "Docker", "24-48h Reply"],
    accent: "#3cf28a",
    accentSecondary: "#a78bfa",
    footerRight: "fedxd.net/hire",
  },
  {
    out: path.join(OG_DIR, "projects.png"),
    eyebrow: "ENGINEERING ARCHIVE",
    badge: `${projectsData.length} Open-Source Builds`,
    title: "Projects by Kazim Abbas",
    subtitle: "Voice-first AI platforms, custom Python languages & serializers, full-stack Django templates, and Discord bots.",
    tags: ["TeachBack", "Skyntel", "FxDC", "FxPy", "VoiceMatter"],
    accent: "#a78bfa",
    accentSecondary: "#3cf28a",
    footerRight: "fedxd.net/projects",
  },
  {
    out: path.join(OG_DIR, "blog.png"),
    eyebrow: "ENGINEERING NOTES",
    badge: "Deep Dives & Benchmarks",
    title: "Engineering Blog",
    subtitle: "First-hand architecture breakdowns covering real-time AI voice loops, custom Python parsers, and dual-surface Next.js.",
    tags: ["Django Channels", "Parsers", "Next.js 16", "System Design"],
    accent: "#a78bfa",
    accentSecondary: "#3cf28a",
    footerRight: "fedxd.net/blog",
  },
]

const BLOG_CARDS = [
  {
    slug: "zero-csharp-to-fullstack-saas-skillswap",
    eyebrow: "FULL-STACK & .NET 10",
    badge: "SkillSwap Architecture",
    title: "From Zero C# to a Full-Stack SaaS in 7 Days",
    subtitle: "Mapping Django to ASP.NET Core, building a custom thread-safe JSON DataManager, escrow economy, and AI proof grading.",
    tags: ["C#", ".NET 10", "React", "TypeScript", "TanStack Query"],
    accent: "#6366F1",
    accentSecondary: "#22D3EE",
    bg: "#0B1020",
  },
  {
    slug: "offline-ai-intrusion-detection-arduino-esp8266",
    eyebrow: "HARDWARE & EDGE AI",
    badge: "Arduino + ESP8266 + Vision",
    title: "Offline AI Intrusion Detection System",
    subtitle: "Event-driven HC-SR501 PIR wakeup, 3x220 ohm UART divider, raw AT commands, and a 400 MB CPU-only YOLOv8n + DeepFace stack.",
    tags: ["Arduino", "ESP8266", "YOLOv8n", "DeepFace", "Linux"],
    accent: "#F97316",
    accentSecondary: "#FACC15",
    bg: "#140B06",
  },
  {
    slug: "voice-first-ai-dialogue-django-channels",
    eyebrow: "BACKEND & VOICE AI",
    badge: "TeachBack Architecture",
    title: "Voice-First AI Loops with Django Channels",
    subtitle: "Streaming Deepgram STT, Groq LLM interruption logic, and ElevenLabs TTS over WebSockets and Redis.",
    tags: ["Django Channels", "WebSockets", "Deepgram", "Groq", "ElevenLabs"],
    accent: "#1FB5B8",
    accentSecondary: "#7EDAD8",
    bg: "#071828",
  },
  {
    slug: "custom-lexer-parser-python-serialization",
    eyebrow: "COMPILERS & PYTHON",
    badge: "FxDC & FxPy Deep Dive",
    title: "Hand-Built Lexers & Object Serializers in Python",
    subtitle: "Building a zero-dependency recursive-descent parser and descriptor-validated .fxdc serializer at 0.043ms per parse.",
    tags: ["Python 3.10+", "Lexer", "AST Parser", "Descriptors", "PyPI"],
    accent: "#F59E0B",
    accentSecondary: "#60A5FA",
    bg: "#0B0F17",
  },
  {
    slug: "dual-surface-nextjs-static-export-portfolio",
    eyebrow: "WEB ARCHITECTURE & SEO",
    badge: "fedxd.net Engineering",
    title: "Dual-Surface Retro-OS & Static HTML in Next.js 16",
    subtitle: "Keeping a full CRT desktop simulation interactive while serving zero-JS semantic HTML, JSON-LD, and lazy-loaded JS.",
    tags: ["Next.js 16", "Static Export", "JSON-LD", "Core Web Vitals"],
    accent: "#3CF28A",
    accentSecondary: "#A78BFA",
    bg: "#100C1B",
  },
  {
    slug: "the-gap-after-the-deadlines",
    eyebrow: "CAREER & CRAFT",
    badge: "Between Projects",
    title: "Three Deadlines Ended at Once",
    subtitle: "Three university projects finished together and the purpose left with them. An honest account of the gap after the deadlines, and the plan out of it.",
    tags: ["Career", "Learning", "Hardware", "Freelance"],
    accent: "#F472B6",
    accentSecondary: "#FBBF24",
    bg: "#1A0F1C",
  },
]

function projectSlugFromRow(row) {
  // Mirror lib/portfolio/slugs.ts MANUAL_SLUG_OVERRIDES
  const overrides = {
    "FedxD Data Container (FxDC)": "fedxd-data-container-fxdc",
    "Full-Stack Template": "fullstack-template",
    "Portfolio Website": "portfolio-website",
    FxDC: "fedxd-data-container-fxdc",
  }
  if (overrides[row.title]) return overrides[row.title]
  return row.title
    .toLowerCase()
    .replace(/[()[\]]/g, "")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
}

async function main() {
  let count = 0
  let maxBytes = 0

  for (const card of STATIC_CARDS) {
    const bytes = await writeCard(card.out, card)
    maxBytes = Math.max(maxBytes, bytes)
    count++
  }

  for (const project of projectsData) {
    const slug = projectSlugFromRow(project)
    const cat = PROJECT_CATEGORIES.find((c) => c.id === project.category)
    const pType = PROJECT_TYPES.find((t) => t.id === project.projectType)
    const eyebrow =
      project.projectType && project.projectType !== "software"
        ? pType?.label || "HARDWARE PROJECT"
        : cat?.label || "OPEN SOURCE PROJECT"
    const outPath = path.join(OG_PROJECTS_DIR, `${slug}.png`)
    const bytes = await writeCard(outPath, {
      eyebrow,
      badge: project.badge || null,
      title: project.title,
      subtitle: project.description,
      tags: project.tech || [],
      accent: project.theme?.accent || "#a78bfa",
      accentSecondary: project.theme?.accentSecondary || "#3cf28a",
      bg: project.theme?.bg || "#090612",
      footerRight: `fedxd.net/projects/${slug}`,
    })
    maxBytes = Math.max(maxBytes, bytes)
    count++
  }

  for (const post of BLOG_CARDS) {
    const outPath = path.join(OG_BLOG_DIR, `${post.slug}.png`)
    const bytes = await writeCard(outPath, {
      eyebrow: post.eyebrow,
      badge: post.badge,
      title: post.title,
      subtitle: post.subtitle,
      tags: post.tags,
      accent: post.accent,
      accentSecondary: post.accentSecondary,
      bg: post.bg,
      footerRight: `fedxd.net/blog`,
    })
    maxBytes = Math.max(maxBytes, bytes)
    count++
  }

  console.log(`Generated ${count} OG cards (1200x630 PNG). Largest file: ${(maxBytes / 1024).toFixed(1)} KB.`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
