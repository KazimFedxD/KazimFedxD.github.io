/**
 * /llms.txt — Concise AI-oriented site directory following the llmstxt.org
 * specification (one `#` H1, `>` blockquote summary, curated `##` sections,
 * `[Title](url): one-line description`, and `## Optional`).
 *
 * Served with `X-Robots-Tag: noindex` (paired with a Cloudflare Response Header
 * Transform Rule on static GitHub Pages deploys) so it remains a fetch target
 * for dev agents/RAG tools while staying out of search SERPs.
 */

import { getIdentity } from "@/lib/portfolio/identity"
import { getAllProjects } from "@/lib/portfolio/projects"
import { getAllBlogPosts } from "@/lib/portfolio/blog"
import { SITE_URL } from "@/config/constants"

export const dynamic = "force-static"

export function GET() {
  const identity = getIdentity()
  const projects = getAllProjects()
  const posts = getAllBlogPosts()

  const lines: string[] = []
  lines.push(`# ${identity.canonicalName} (${identity.additionalName})`)
  lines.push("")
  lines.push(`> ${identity.shortBio}`)
  lines.push("")
  lines.push(
    `Also indexed as: ${identity.alternateName.join(", ")}. Education: ${identity.alumniOf.program} at ${identity.alumniOf.name} (${identity.alumniOf.period}). Current role: ${identity.worksFor.role} at ${identity.worksFor.name}. Open to remote backend roles and freelance backend/AI work.`
  )
  lines.push("")

  lines.push("## Core Pages")
  lines.push(`- [About](${SITE_URL}/about): Entity Home, biography, verified profiles, experience, and hackathon awards.`)
  lines.push(`- [Hire](${SITE_URL}/hire): Availability for remote backend and freelance AI engineering, deliverables, timezone, and FAQ.`)
  lines.push(`- [Portfolio Hub](${SITE_URL}/portfolio): Accessible zero-JS overview of all projects, skills, and achievements.`)
  lines.push(`- [Skills](${SITE_URL}/skills): Complete technical toolkit across Python, Django, AI/voice, Linux, and DevOps.`)
  lines.push(`- [Experience](${SITE_URL}/experience): Professional work history across KayzBlog and Disutils.`)
  lines.push(`- [Education](${SITE_URL}/education): BSe Software Engineering at Bahria University Karachi Campus and self-taught path.`)
  lines.push(`- [Achievements](${SITE_URL}/achievements): Verified hackathon awards — AI Preneur '26 (Best Use of AI) and NASA Space Apps '25 (2nd Place).`)
  lines.push("")

  lines.push("## Engineering Blog")
  lines.push(`- [All Engineering Articles](${SITE_URL}/blog): Long-form backend, voice AI, compiler, and Next.js architecture write-ups.`)
  for (const post of posts) {
    lines.push(`- [${post.title}](${SITE_URL}/blog/${post.slug}): ${post.description}`)
  }
  lines.push("")

  lines.push("## Projects")
  lines.push(`- [All Projects](${SITE_URL}/projects): Curated archive of ${projects.length} open-source projects with architecture and telemetry.`)
  for (const project of projects) {
    const tagline = project.shortDescription.split(".")[0].trim()
    lines.push(`- [${project.title}](${SITE_URL}/projects/${project.slug}): ${tagline}.`)
  }
  lines.push("")

  lines.push("## Optional")
  lines.push(`- [Contact](${SITE_URL}/contact): Direct email, GitHub, and LinkedIn channels (24-48h response time).`)
  lines.push(`- [Resume PDF](${SITE_URL}/resume.pdf): Printable curriculum vitae for Kazim Abbas (FedxD).`)
  lines.push(`- [RSS Feed](${SITE_URL}/rss.xml): RSS 2.0 feed of blog posts and open-source project updates.`)
  lines.push(`- [Privacy Policy](${SITE_URL}/privacy): Data practices for fedxd.net, Google Workspace tooling, freelance work, and OSS.`)
  lines.push(`- [Terms of Service](${SITE_URL}/tos): Website terms, open-source licenses, and contract engagement terms.`)
  lines.push(`- [Structured JSON](${SITE_URL}/content.json): Machine-readable JSON export conforming to ${SITE_URL}/schemas/portfolio.json.`)
  lines.push(`- [Full Markdown Dump](${SITE_URL}/llms-full.txt): Complete single-file markdown copy of the portfolio.`)
  lines.push(`- [Plain Text Dump](${SITE_URL}/content.txt): Plain-text mirror of the portfolio.`)
  lines.push("")

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
      "X-Robots-Tag": "noindex",
    },
  })
}
