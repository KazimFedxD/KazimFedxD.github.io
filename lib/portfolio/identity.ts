/**
 * Canonical identity for fedxd.net — single source of truth where the persona
 * is defined for Entity SEO, JSON-LD (@graph), /about, /hire, and feeds.
 *
 * Disambiguation note (D7): "Kazim Abbas" collides with unrelated public
 * figures; every identity surface pairs the canonical name with the handle
 * "FedxD" and verified qualifiers: "backend and applied-AI engineer",
 * "Karachi, Pakistan", and "Bahria University Karachi Campus".
 *
 * Only strictly verified profiles owned by Kazim Abbas are included in sameAs.
 */

import { SITE_URL, GITHUB_URL, getEmail, SITE_NAME, SITE_DESCRIPTION, SITE_LOCATION } from "@/config/constants"

export interface VerifiedProfile {
  label: string
  handle: string
  url: string
}

export interface PortfolioIdentity {
  "@id": string
  canonicalName: string
  alternateName: string[]
  givenName: string
  familyName: string
  additionalName: string
  jobTitle: string
  description: string
  shortBio: string
  url: string
  image: string
  email: string
  knowsAbout: string[]
  location: { city: string; country: string; region: string; timezone: string }
  hasOccupation: {
    name: string
    occupationalCategory: string
    skills: string[]
  }
  worksFor: {
    name: string
    role: string
    description: string
  }
  alumniOf: {
    name: string
    program: string
    period: string
    location: string
  }
  sameAs: string[]
  verifiedProfiles: VerifiedProfile[]
  homepageHandle: string
}

const VERIFIED_PROFILES: VerifiedProfile[] = [
  {
    label: "GitHub",
    handle: "@KazimFedxD",
    url: GITHUB_URL,
  },
  {
    label: "LinkedIn",
    handle: "kazim-abbas-60b1b5257",
    url: "https://www.linkedin.com/in/kazim-abbas-60b1b5257/",
  },
]

export function getIdentity(): PortfolioIdentity {
  return {
    "@id": `${SITE_URL}#person`,
    canonicalName: SITE_NAME,
    alternateName: ["Kazim Abbas", "FedxD", "FedXD", "Kasim Abbas", "Kazim FedxD", "Kasim Abbas FedxD"],
    givenName: "Kazim",
    familyName: "Abbas",
    additionalName: "FedxD",
    jobTitle: "Backend and Applied-AI Engineer",
    description: SITE_DESCRIPTION,
    shortBio:
      "Kazim Abbas (FedxD) is a backend and applied-AI engineer in Karachi, Pakistan, studying BSe Software Engineering at Bahria University Karachi Campus. He builds production systems in Python, Django, and PostgreSQL alongside voice-first AI interfaces.",
    url: SITE_URL,
    image: `${SITE_URL}/og-image.png`,
    email: getEmail(),
    knowsAbout: [
      "Python",
      "Django",
      "Django REST Framework",
      "Django Channels",
      "PostgreSQL",
      "Redis",
      "Celery",
      "Docker",
      "TypeScript",
      "C#",
      "ASP.NET Core",
      "Entity Framework Core",
      "Java",
      "React",
      "Next.js",
      "FastAPI",
      "WebSockets",
      "Deepgram STT",
      "ElevenLabs TTS",
      "Anthropic / Groq LLM Tooling",
      "AI Agent Tooling",
      "AI Text Detection",
      "Cloudflare Workers",
      "GitHub Actions",
      "Linux (Arch / KDE Plasma)",
      "PySide6 / Qt 6",
      "Backend Engineering",
      "Applied AI",
    ],
    location: {
      city: SITE_LOCATION.replace(/,\s*Pakistan$/, "").trim(),
      region: "Sindh",
      country: "PK",
      timezone: "PKT (UTC+5)",
    },
    hasOccupation: {
      name: "Backend and Applied-AI Engineer",
      occupationalCategory: "Software Developers",
      skills: ["Python", "Django", "PostgreSQL", "Django Channels", "TypeScript", "C# / ASP.NET Core", "Applied AI", "Agentic AI", "Linux Systems"],
    },
    worksFor: {
      name: "KayzBlog",
      role: "Manager & Content Creator",
      description: "Medical blog platform management, custom admin panels, and SEO operations",
    },
    alumniOf: {
      name: "Bahria University Karachi Campus",
      program: "Bachelor of Software Engineering (BSe)",
      period: "2026–2030",
      location: "Karachi, Pakistan",
    },
    sameAs: VERIFIED_PROFILES.map((p) => p.url),
    verifiedProfiles: VERIFIED_PROFILES,
    homepageHandle: "@KazimFedxD",
  }
}
