import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { SoftwareProjectDetail } from "@/components/projects/software-project-detail"
import { HardwareProjectDetail } from "@/components/projects/hardware-project-detail"
import { AutomationProjectDetail } from "@/components/projects/automation-project-detail"
import {
  getAllProjectSlugs,
  getAllProjects,
  getProject,
  getProjectPresentation,
} from "@/lib/portfolio/projects"
import { getProjectDatePublished, getProjectLastModified } from "@/lib/portfolio/dates"
import { buildPageMetadata, getProjectSeoMeta } from "@/lib/portfolio/metadata"

export const dynamicParams = false

export function generateStaticParams() {
  return getAllProjectSlugs().map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const project = getProject(slug)
  if (!project) return {}

  const seo = getProjectSeoMeta(project.slug, project.title, project.shortDescription || project.description)
  const datePublished = getProjectDatePublished(project.slug)
  const dateModified = getProjectLastModified(project.slug).toISOString().slice(0, 10)

  return buildPageMetadata({
    title: seo.title,
    description: seo.description,
    canonicalPath: `/projects/${project.slug}`,
    ogType: "article",
    ogImage: `/og/projects/${project.slug}.png`,
    ogImageAlt: `${project.title} — Engineering case study by Kazim Abbas (FedxD)`,
    publishedTime: datePublished,
    modifiedTime: dateModified,
    keywords: [project.title, "Kazim Abbas", "FedxD", ...project.tech],
  })
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const project = getProject(slug)
  if (!project) notFound()

  const presentation = getProjectPresentation(slug)
  const datePublished = getProjectDatePublished(slug)
  const dateModified = getProjectLastModified(slug).toISOString().slice(0, 10)

  // Resolve 2-3 sibling projects (prefer explicit relatedProjects, backfill same projectType + category, then same projectType, then remaining)
  const allProjects = getAllProjects()
  const explicitRelated = (project.relatedProjects ?? [])
    .map((ref) => {
      const needle = ref.toLowerCase().trim()
      return allProjects.find(
        (p) =>
          p.slug !== project.slug &&
          (p.slug.toLowerCase() === needle || p.title.toLowerCase() === needle || p.title.toLowerCase().includes(needle))
      )
    })
    .filter((p): p is NonNullable<typeof p> => Boolean(p))

  const siblingPool = [...explicitRelated]
  const seenSlugs = new Set([project.slug, ...siblingPool.map((p) => p.slug)])
  for (const candidate of allProjects) {
    if (siblingPool.length >= 3) break
    if (seenSlugs.has(candidate.slug)) continue
    const candPres = getProjectPresentation(candidate.slug)
    if (candPres.projectType === presentation.projectType && candPres.category === presentation.category) {
      siblingPool.push(candidate)
      seenSlugs.add(candidate.slug)
    }
  }
  for (const candidate of allProjects) {
    if (siblingPool.length >= 3) break
    if (seenSlugs.has(candidate.slug)) continue
    if (candidate.projectType === project.projectType) {
      siblingPool.push(candidate)
      seenSlugs.add(candidate.slug)
    }
  }
  for (const candidate of allProjects) {
    if (siblingPool.length >= 3) break
    if (seenSlugs.has(candidate.slug)) continue
    siblingPool.push(candidate)
    seenSlugs.add(candidate.slug)
  }

  const viewProps = {
    project,
    presentation,
    datePublished,
    dateModified,
    siblingPool,
    totalProjectsCount: allProjects.length,
  }

  switch (project.projectType) {
    case "hardware":
      return <HardwareProjectDetail {...viewProps} />
    case "automation":
      return <AutomationProjectDetail {...viewProps} />
    case "software":
    default:
      return <SoftwareProjectDetail {...viewProps} />
  }
}
