/**
 * Server-side JSON-LD helpers. Each builder returns a plain object you can
 * stringify into a `<script type="application/ld+json">` block.
 *
 * Entity continuity: permanent `@id` values (`https://fedxd.net#person` and
 * `https://fedxd.net#website`) are preserved across every page and `@graph`.
 */

import type {
  BreadcrumbListSchema,
  CollectionPageSchema,
  FAQPageSchema,
  GraphSchema,
  PersonNode,
  PersonSchema,
  ProfilePageNode,
  ProjectDetail,
  SoftwareSourceCodeSchema,
  TechArticleSchema,
  WebSiteNode,
  WebSiteSchema,
} from "@/lib/portfolio/types"
import { getIdentity } from "@/lib/portfolio/identity"
import { SITE_URL } from "@/config/constants"

// ============================================================
// Reusable node builders (no @context — safe inside @graph)
// ============================================================

export function personNode(): PersonNode {
  const id = getIdentity()
  return {
    "@type": "Person",
    "@id": id["@id"],
    name: id.canonicalName,
    alternateName: id.alternateName,
    givenName: id.givenName,
    familyName: id.familyName,
    additionalName: id.additionalName,
    description: id.shortBio,
    url: id.url,
    image: id.image,
    jobTitle: id.jobTitle,
    knowsAbout: id.knowsAbout,
    email: id.email,
    address: {
      "@type": "PostalAddress",
      addressLocality: id.location.city,
      addressRegion: id.location.region,
      addressCountry: id.location.country,
    },
    hasOccupation: {
      "@type": "Occupation",
      name: id.hasOccupation.name,
      occupationalCategory: id.hasOccupation.occupationalCategory,
      skills: id.hasOccupation.skills.join(", "),
    },
    worksFor: {
      "@type": "Organization",
      name: id.worksFor.name,
      description: id.worksFor.description,
    },
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: id.alumniOf.name,
    },
    sameAs: id.sameAs,
  }
}

export function websiteNode(): WebSiteNode {
  const id = getIdentity()
  return {
    "@type": "WebSite",
    "@id": `${SITE_URL}#website`,
    name: `${id.canonicalName} (FedxD)`,
    alternateName: id.alternateName,
    url: SITE_URL,
    description:
      "Dual-surface portfolio of Kazim Abbas (FedxD) — backend and applied-AI engineer in Karachi, Pakistan building systems in Python, Django, and PostgreSQL.",
    inLanguage: "en",
    author: { "@id": id["@id"] },
    publisher: { "@id": id["@id"] },
  }
}

// ============================================================
// Top-level schema builders (with @context)
// ============================================================

export function personSchema(): PersonSchema {
  return {
    "@context": "https://schema.org",
    ...personNode(),
  }
}

export function websiteSchema(): WebSiteSchema {
  return {
    "@context": "https://schema.org",
    ...websiteNode(),
  }
}

/**
 * Single `@graph` JSON-LD for the Entity Home (/about):
 * WebSite + ProfilePage (mainEntity -> #person) + Person.
 */
export function aboutGraphSchema(opts: { dateCreated: string; dateModified: string }): GraphSchema {
  const id = getIdentity()
  const profilePage: ProfilePageNode = {
    "@type": "ProfilePage",
    "@id": `${SITE_URL}/about#profilepage`,
    url: `${SITE_URL}/about`,
    name: `About ${id.canonicalName} (${id.additionalName})`,
    description: id.shortBio,
    dateCreated: opts.dateCreated,
    dateModified: opts.dateModified,
    mainEntity: { "@id": id["@id"] },
    isPartOf: { "@id": `${SITE_URL}#website` },
  }
  return {
    "@context": "https://schema.org",
    "@graph": [websiteNode(), profilePage, personNode()],
  }
}

export interface ProjectSchemaExtras {
  liveDemo?: string | null
  datePublished?: string
  dateModified?: string
}

/**
 * Co-types deployed/installable open-source applications as
 * ["SoftwareApplication", "SoftwareSourceCode"], keeping pure code repos as
 * "SoftwareSourceCode". Omits any field that cannot be sourced from the repo;
 * never emits fabricated ratings or reviews.
 */
export function projectSchema(project: ProjectDetail, extras?: ProjectSchemaExtras): SoftwareSourceCodeSchema {
  const id = getIdentity()
  const isRunnableApp = Boolean(extras?.liveDemo || project.applicationCategory)
  const type: SoftwareSourceCodeSchema["@type"] = isRunnableApp
    ? ["SoftwareApplication", "SoftwareSourceCode"]
    : "SoftwareSourceCode"

  const schema: SoftwareSourceCodeSchema = {
    "@context": "https://schema.org",
    "@type": type,
    "@id": `${SITE_URL}/projects/${project.slug}#software`,
    name: project.title,
    description: project.description,
    url: `${SITE_URL}/projects/${project.slug}`,
    programmingLanguage: project.tech.length ? project.tech : project.techStack.map((t) => t.name),
    author: { "@id": id["@id"] },
    keywords: [project.title, "Kazim Abbas", "FedxD", ...project.tech].filter(Boolean).join(", "),
  }

  const aliases = extractAliases(project.title)
  if (aliases.length > 0) schema.alternateName = aliases
  if (project.github) schema.codeRepository = project.github
  if (project.runtimePlatform) schema.runtimePlatform = project.runtimePlatform
  if (isRunnableApp && project.applicationCategory) schema.applicationCategory = project.applicationCategory
  if (isRunnableApp && project.operatingSystem) schema.operatingSystem = project.operatingSystem
  if (project.version) schema.softwareVersion = project.version
  if (project.license) schema.license = project.license
  if (extras?.datePublished) schema.datePublished = extras.datePublished
  if (extras?.dateModified) schema.dateModified = extras.dateModified
  if (isRunnableApp) {
    schema.offers = {
      "@type": "Offer",
      price: 0,
      priceCurrency: "USD",
    }
  }

  return schema
}

export function collectionSchema(opts: {
  name: string
  description: string
  urlPath: string
  items: { slug: string; name: string; urlPath?: string; type: "SoftwareSourceCode" | "CreativeWork" | "TechArticle" | "BlogPosting" }[]
}): CollectionPageSchema {
  const id = getIdentity()
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${SITE_URL}${opts.urlPath}#collection`,
    name: opts.name,
    url: `${SITE_URL}${opts.urlPath}`,
    description: opts.description,
    isPartOf: { "@id": `${SITE_URL}#website` },
    author: { "@id": id["@id"] },
    hasPart: opts.items.map((item) => {
      const targetPath = item.urlPath ?? `/projects/${item.slug}`
      const fragment = item.type === "SoftwareSourceCode" ? "#software" : "#article"
      return {
        "@type": item.type,
        "@id": `${SITE_URL}${targetPath}${fragment}`,
        name: item.name,
        url: `${SITE_URL}${targetPath}`,
      }
    }),
  }
}

export function breadcrumbsSchema(items: { name: string; path: string }[]): BreadcrumbListSchema {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  }
}

export function faqPageSchema(opts: {
  urlPath: string
  name: string
  faqs: { question: string; answer: string }[]
}): FAQPageSchema {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${SITE_URL}${opts.urlPath}#faq`,
    url: `${SITE_URL}${opts.urlPath}`,
    name: opts.name,
    mainEntity: opts.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  }
}

export function techArticleSchema(opts: {
  slug: string
  headline: string
  description: string
  datePublished: string
  dateModified: string
  keywords: string[]
  ogImage: string
}): TechArticleSchema {
  const id = getIdentity()
  const pageUrl = `${SITE_URL}/blog/${opts.slug}`
  return {
    "@context": "https://schema.org",
    "@type": ["TechArticle", "BlogPosting"],
    "@id": `${pageUrl}#article`,
    headline: opts.headline,
    description: opts.description,
    url: pageUrl,
    image: opts.ogImage.startsWith("http") ? opts.ogImage : `${SITE_URL}${opts.ogImage}`,
    datePublished: opts.datePublished,
    dateModified: opts.dateModified,
    inLanguage: "en",
    keywords: opts.keywords,
    author: { "@id": id["@id"] },
    publisher: { "@id": id["@id"] },
    mainEntityOfPage: { "@type": "WebPage", "@id": pageUrl },
  }
}

// ============================================================
// Server-component renderer
// ============================================================

export function JsonLd({ schema }: { schema: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}

// ============================================================
// Helpers
// ============================================================

function extractAliases(title: string): string[] {
  const aliases: string[] = []
  if (/fxdc/i.test(title)) {
    aliases.push("FxDC", "FedxD Data Container")
  }
  return aliases
}
