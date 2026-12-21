/**
 * Shared types for the SEO / AEO / GEO content layer.
 * Re-exports shape from portfolio_data/* without copying values.
 */

export type { PortfolioIdentity, VerifiedProfile } from "@/lib/portfolio/identity"

export type ProjectType = "software" | "hardware" | "automation"

export interface ProjectSummary {
  slug: string
  title: string
  projectType: ProjectType
  shortDescription: string
  description: string
  github: string | null
  tech: string[]
  features: string[]
  badge: string | null
  status: "shipped" | "alpha" | "in-development" | "unverified"
  hasLongForm: boolean
}

export interface ProjectFeature {
  id: number
  title: string
  icon: string
  description: string
  whyItMatters?: string
  howItWorks?: string[]
}

export interface ProjectTelemetryMetric {
  label: string
  value: string
  detail?: string
}

export interface HardwareBomRow {
  component: string
  role: string
  pinMapping: string
  specs: string
}

export interface HardwareCircuitSpotlight {
  title: string
  summary: string
  formula: string
  wiringDiagram: string
  electricalNotes: string
}

export interface HardwareSubsystem {
  title: string
  file: string
  badge?: string
  intro: string
  points: { label: string; detail: string }[]
}

export interface HardwareChallenge {
  title: string
  description: string
  subPoints?: { label: string; detail: string }[]
}

export interface HardwareArchitectureStage {
  step: number
  title: string
  description: string
  subStages?: { stage: string; title: string; description: string }[]
}

export interface HardwareRoadmapItem {
  title: string
  description: string
}

export interface HardwareDetailData {
  tagline: string
  telemetry: ProjectTelemetryMetric[]
  overview: {
    problem: string
    bridgeIntro: string
    pillars: { title: string; description: string }[]
  }
  systemArchitecture: {
    intro: string
    nodes: { name: string; detail: string }[]
    stages: HardwareArchitectureStage[]
  }
  hardwareEngineering: {
    bom: HardwareBomRow[]
    circuitSpotlight: HardwareCircuitSpotlight
  }
  softwareFirmware: HardwareSubsystem[]
  engineeringChallenges: HardwareChallenge[]
  roadmap: {
    intro: string
    items: HardwareRoadmapItem[]
  }
}

export interface ProjectDetail {
  slug: string
  title: string
  projectType: ProjectType
  shortDescription: string
  description: string
  github: string | null
  tech: string[]
  features: ProjectFeature[]
  featureTitles: string[]
  badge: string | null
  status: ProjectSummary["status"]
  hasLongForm: boolean
  license: string | null
  version: string | null
  runtimePlatform: string | null
  applicationCategory: string | null
  operatingSystem: string | null
  telemetry: ProjectTelemetryMetric[]
  techStack: { name: string; version: string; category: string }[]
  overview: {
    description: string
    problemIntro: string
    problemStatement: string[]
    howWeSolve: { problem: string; solution: string; benefit: string }[]
    targetAudience: string[]
    uniqueFeatures: { icon: string; title: string; points: string[] }[]
    useCases: string[]
  }
  mainFlow: {
    title: string
    subtitle: string
    description: string
    oneLiner: string
    steps: { step: number; action: string; icon: string; description: string }[]
    corePrinciples: string[]
  }
  architecture: {
    description: string
    servicesTitle: string
    servicesIntro: string
    diagram: { title: string; description: string; layers: unknown }
    services: { name: string; description: string; tech: string[] }[]
  }
  apiEndpoints: { method: string; path: string; description: string }[]
  setupSteps: { step: number; title: string; description: string; command?: string }[]
  requirements: {
    os: { name: string; supported: boolean; notes?: string }[]
    hardware: {
      minimum: { ram: string; cpu: string; disk: string }
      recommended: { ram: string; cpu: string; disk: string }
    }
    software: { name: string; version: string; required: boolean; purpose: string }[]
    externalServices: { name: string; purpose: string; freeTier: boolean }[]
  }
  knownIssues: string[]
  futureEnhancements: string[]
  relatedProjects: string[]
  hardwareDetail?: HardwareDetailData | null
}

// ============================================================
// JSON-LD schema.org types
// ============================================================

export interface PersonNode {
  "@type": "Person"
  "@id": string
  name: string
  alternateName: string[]
  givenName: string
  familyName: string
  additionalName: string
  description: string
  url: string
  image: string
  jobTitle: string
  knowsAbout: string[]
  email: string
  address: { "@type": "PostalAddress"; addressLocality: string; addressRegion?: string; addressCountry: string }
  hasOccupation?: {
    "@type": "Occupation"
    name: string
    occupationalCategory?: string
    skills?: string
  }
  worksFor?: {
    "@type": "Organization"
    name: string
    description?: string
  }
  alumniOf?: {
    "@type": "CollegeOrUniversity"
    name: string
  }
  sameAs: string[]
}

export interface PersonSchema extends PersonNode {
  "@context": "https://schema.org"
}

export interface WebSiteNode {
  "@type": "WebSite"
  "@id": string
  name: string
  alternateName: string[]
  url: string
  description: string
  inLanguage: string
  author: { "@id": string }
  publisher: { "@id": string }
}

export interface WebSiteSchema extends WebSiteNode {
  "@context": "https://schema.org"
}

export interface ProfilePageNode {
  "@type": "ProfilePage"
  "@id": string
  url: string
  name: string
  description: string
  dateCreated: string
  dateModified: string
  mainEntity: { "@id": string }
  isPartOf: { "@id": string }
}

export interface GraphSchema {
  "@context": "https://schema.org"
  "@graph": Array<WebSiteNode | ProfilePageNode | PersonNode>
}

export interface SoftwareSourceCodeSchema {
  "@context": "https://schema.org"
  "@type": "SoftwareSourceCode" | ["SoftwareApplication", "SoftwareSourceCode"]
  "@id": string
  name: string
  alternateName?: string[]
  description: string
  url: string
  codeRepository?: string
  programmingLanguage: string[]
  runtimePlatform?: string
  applicationCategory?: string
  operatingSystem?: string
  softwareVersion?: string
  license?: string
  datePublished?: string
  dateModified?: string
  offers?: {
    "@type": "Offer"
    price: number
    priceCurrency: "USD"
  }
  author: { "@id": string }
  keywords?: string
}

export interface CollectionPageSchema {
  "@context": "https://schema.org"
  "@type": "CollectionPage"
  "@id": string
  name: string
  url: string
  description: string
  isPartOf: { "@id": string }
  author: { "@id": string }
  hasPart: {
    "@type": "SoftwareSourceCode" | "CreativeWork" | "TechArticle" | "BlogPosting"
    "@id": string
    name: string
    url: string
  }[]
}

export interface BreadcrumbListSchema {
  "@context": "https://schema.org"
  "@type": "BreadcrumbList"
  itemListElement: { "@type": "ListItem"; position: number; name: string; item: string }[]
}

export interface FAQPageSchema {
  "@context": "https://schema.org"
  "@type": "FAQPage"
  "@id": string
  url: string
  name: string
  mainEntity: {
    "@type": "Question"
    name: string
    acceptedAnswer: {
      "@type": "Answer"
      text: string
    }
  }[]
}

export interface TechArticleSchema {
  "@context": "https://schema.org"
  "@type": ["TechArticle", "BlogPosting"]
  "@id": string
  headline: string
  description: string
  url: string
  image: string
  datePublished: string
  dateModified: string
  inLanguage: string
  keywords: string[]
  author: { "@id": string }
  publisher: { "@id": string }
  mainEntityOfPage: { "@type": "WebPage"; "@id": string }
}
