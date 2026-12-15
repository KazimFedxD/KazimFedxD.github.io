/**
 * Structured blog post schema for fedxd.net/blog.
 * Enforces strict h1 -> h2 -> h3 hierarchy, inverted-pyramid direct answers
 * (40–60 words under each h2), inline primary-source citations, and code/table
 * blocks with zero external markdown parser dependencies.
 */

export interface BlogCitation {
  label: string
  url: string
}

export interface BlogCodeBlock {
  language: string
  caption?: string
  code: string
}

export interface BlogTable {
  caption?: string
  headers: string[]
  rows: string[][]
}

export interface BlogSubSection {
  heading: string
  paragraphs: string[]
  bullets?: string[]
  codeBlock?: BlogCodeBlock
}

export interface BlogSection {
  id: string
  heading: string
  /** 40–60 word direct answer placed immediately beneath the H2 heading. */
  directAnswer: string
  paragraphs: string[]
  bullets?: string[]
  numberedSteps?: string[]
  codeBlock?: BlogCodeBlock
  table?: BlogTable
  subsections?: BlogSubSection[]
  citations?: BlogCitation[]
}

export interface BlogPost {
  slug: string
  /** Full article H1 headline. */
  title: string
  /** 28–38 char title segment BEFORE ` | Kazim Abbas (FedxD)` so <title> stays 50–60 chars. */
  shortTitle: string
  /** 140–160 char meta description (no raw apostrophes). */
  description: string
  /** 40–60 word top-level direct answer rendered immediately under the H1. */
  leadAnswer: string
  category: string
  datePublished: string
  dateModified: string
  readingTimeMinutes: number
  keywords: string[]
  ogImage: string
  relatedProjects: { slug: string; label: string; context: string }[]
  relatedPosts: { slug: string; label: string }[]
  sections: BlogSection[]
  references: BlogCitation[]
}
