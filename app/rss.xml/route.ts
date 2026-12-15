/**
 * /rss.xml — Compact RSS 2.0 feed covering all engineering blog posts and
 * open-source project case studies on fedxd.net.
 *
 * Static-exported at build time (`export const dynamic = "force-static"`).
 */

import { SITE_AUTHOR, SITE_DESCRIPTION, SITE_NAME, SITE_URL, getEmail } from "@/config/constants"
import { getAllBlogPosts } from "@/lib/portfolio/blog"
import { getAllProjects } from "@/lib/portfolio/projects"
import { getProjectLastModified } from "@/lib/portfolio/dates"

export const dynamic = "force-static"

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
}

interface FeedItem {
  title: string
  link: string
  description: string
  pubDate: Date
  category: string
}

export function GET() {
  const posts = getAllBlogPosts()
  const projects = getAllProjects()
  const authorStr = `${getEmail()} (${SITE_AUTHOR})`

  const items: FeedItem[] = [
    ...posts.map((post) => ({
      title: post.title,
      link: `${SITE_URL}/blog/${post.slug}`,
      description: post.description,
      pubDate: new Date(`${post.dateModified}T00:00:00Z`),
      category: post.category,
    })),
    ...projects.map((project) => ({
      title: `${project.title} — Open-Source Project`,
      link: `${SITE_URL}/projects/${project.slug}`,
      description: project.shortDescription || project.description,
      pubDate: getProjectLastModified(project.slug),
      category: "Projects",
    })),
  ].sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime())

  const lastBuildDate = items[0]?.pubDate ?? new Date("2026-12-15T00:00:00Z")

  const xmlItems = items
    .map(
      (item) => `    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${escapeXml(item.link)}</link>
      <guid isPermaLink="true">${escapeXml(item.link)}</guid>
      <pubDate>${item.pubDate.toUTCString()}</pubDate>
      <author>${escapeXml(authorStr)}</author>
      <category>${escapeXml(item.category)}</category>
      <description>${escapeXml(item.description)}</description>
    </item>`
    )
    .join("\n")

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(`${SITE_NAME} (FedxD) — Engineering Blog & Projects`)}</title>
    <link>${SITE_URL}</link>
    <description>${escapeXml(SITE_DESCRIPTION)}</description>
    <language>en-us</language>
    <lastBuildDate>${lastBuildDate.toUTCString()}</lastBuildDate>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml" />
${xmlItems}
  </channel>
</rss>
`

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  })
}
