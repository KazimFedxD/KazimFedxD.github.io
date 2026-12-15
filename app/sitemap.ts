import type { MetadataRoute } from "next"
import { SITE_URL } from "@/config/constants"
import { getAllProjectSlugs } from "@/lib/portfolio/slugs"
import { getAllBlogPosts } from "@/lib/portfolio/blog"
import { getLastModifiedForFiles, getProjectLastModified } from "@/lib/portfolio/dates"

// Static export: snapshot sitemap at build time.
export const dynamic = "force-static"

interface CoreRoute {
  path: string
  /** Underlying content/source files that determine genuine lastModified. */
  sources: string[]
}

// Lean sitemap (D6): omit <priority> and <changefreq> entirely — Google ignores
// both and retired the legacy ping endpoint in June 2023. Emit only <loc> and
// an honest <lastmod> derived from genuine content edits.
const CORE_ROUTES: CoreRoute[] = [
  { path: "", sources: ["components/machine/box-computer-markup.ts", "portfolio_data/content/home.json"] },
  { path: "/portfolio", sources: ["app/portfolio/page.tsx", "portfolio_data/projectsData.js"] },
  { path: "/about", sources: ["portfolio_data/content/about.ts", "lib/portfolio/identity.ts"] },
  { path: "/projects", sources: ["portfolio_data/projectsData.js"] },
  { path: "/hire", sources: ["app/hire/page.tsx", "portfolio_data/content/contact.json"] },
  { path: "/blog", sources: ["portfolio_data/blog/index.ts", "app/blog/page.tsx"] },
  { path: "/skills", sources: ["portfolio_data/content/skills.json"] },
  { path: "/experience", sources: ["portfolio_data/content/experience.json"] },
  { path: "/education", sources: ["portfolio_data/content/education.json"] },
  { path: "/achievements", sources: ["portfolio_data/content/achievements.json"] },
  { path: "/contact", sources: ["portfolio_data/content/contact.json"] },
  { path: "/privacy", sources: ["portfolio_data/content/privacy.ts"] },
  { path: "/tos", sources: ["portfolio_data/content/terms.ts"] },
]

export default function sitemap(): MetadataRoute.Sitemap {
  const projectSlugs = getAllProjectSlugs()
  const blogPosts = getAllBlogPosts()

  const entries: MetadataRoute.Sitemap = CORE_ROUTES.map((route) => ({
    url: `${SITE_URL}${route.path}`,
    lastModified: getLastModifiedForFiles(route.sources),
  }))

  for (const slug of projectSlugs) {
    entries.push({
      url: `${SITE_URL}/projects/${slug}`,
      lastModified: getProjectLastModified(slug),
    })
  }

  for (const post of blogPosts) {
    entries.push({
      url: `${SITE_URL}/blog/${post.slug}`,
      lastModified: new Date(`${post.dateModified}T00:00:00.000Z`),
    })
  }

  return entries
}
