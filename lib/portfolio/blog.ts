/**
 * Server-only blog data accessors — single source of truth for /blog,
 * /blog/[slug], /sitemap.xml, /rss.xml, /llms.txt, and /content.json.
 */

import { BLOG_POSTS, type BlogPost } from "@/portfolio_data/blog"

export type { BlogPost }

export function getAllBlogPosts(): BlogPost[] {
  return [...BLOG_POSTS].sort((a, b) => b.datePublished.localeCompare(a.datePublished))
}

export function getAllBlogSlugs(): string[] {
  return getAllBlogPosts().map((p) => p.slug)
}

export function getBlogPost(slug: string): BlogPost | null {
  return BLOG_POSTS.find((p) => p.slug === slug) ?? null
}

export function estimateWordCount(post: BlogPost): number {
  const parts: string[] = [post.title, post.leadAnswer]
  for (const s of post.sections) {
    parts.push(s.heading, s.directAnswer, ...s.paragraphs)
    if (s.bullets) parts.push(...s.bullets)
    if (s.numberedSteps) parts.push(...s.numberedSteps)
    if (s.codeBlock) parts.push(s.codeBlock.code)
    if (s.table) {
      parts.push(...s.table.headers)
      for (const r of s.table.rows) parts.push(...r)
    }
    if (s.subsections) {
      for (const sub of s.subsections) {
        parts.push(sub.heading, ...sub.paragraphs)
        if (sub.bullets) parts.push(...sub.bullets)
        if (sub.codeBlock) parts.push(sub.codeBlock.code)
      }
    }
  }
  return parts
    .join(" ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length
}
