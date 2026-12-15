import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, ArrowUpRight, ExternalLink, FolderGit2, Layers, Sparkles } from "lucide-react"
import { PageShell, Breadcrumbs } from "@/components/seo/page-shell"
import { OsPromoBanner, PageHero, SectionHeading } from "@/components/seo/seo-ui"
import { JsonLd, breadcrumbsSchema, collectionSchema } from "@/lib/portfolio/json-ld"
import {
  getAllProjects,
  getFeaturedProjectsWithPresentation,
  getProjectCategoriesWithProjects,
} from "@/lib/portfolio/projects"
import { SITE_URL } from "@/config/constants"

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Open-source projects by Kazim Abbas (FedxD): TeachBack (Best Use of AI '26), Skyntel (NASA Space Apps '25, 2nd place), FedxD Data Container (FxDC), FxPy, FeXoBot, FxQuest, FinCore, Full-Stack Template, and more.",
  alternates: { canonical: "/projects" },
  openGraph: {
    title: "Projects — Kazim Abbas (FedxD)",
    description: "Open-source projects spanning web backends, AI voice pipelines, Discord bots, custom languages, and Linux desktop tools.",
    url: `${SITE_URL}/projects`,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Projects — Kazim Abbas (FedxD)",
    description: "Open-source projects by Kazim Abbas (FedxD).",
  },
}

export default function ProjectsIndexPage() {
  const projects = getAllProjects()
  const featured = getFeaturedProjectsWithPresentation()
  const categories = getProjectCategoriesWithProjects()

  const collection = collectionSchema({
    name: "Projects by Kazim Abbas (FedxD)",
    description:
      "A curated list of open-source projects built by Kazim Abbas (FedxD): voice-first learning, weather AI, Python serialization, custom language interpreters, Discord game bots, and full-stack templates.",
    urlPath: "/projects",
    items: projects.map((p) => ({
      slug: p.slug,
      name: p.title,
      type: p.github ? "SoftwareSourceCode" : "CreativeWork",
    })),
  })
  const breadcrumbs = breadcrumbsSchema([
    { name: "Home", path: "/" },
    { name: "Projects", path: "/projects" },
  ])

  return (
    <PageShell activePath="/projects">
      <JsonLd schema={collection} />
      <JsonLd schema={breadcrumbs} />

      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Projects" }]} />

      <PageHero
        eyebrow="Engineering Archive"
        eyebrowIcon={<FolderGit2 className="h-3.5 w-3.5" aria-hidden />}
        statusBadge={`${projects.length} Open-Source Projects`}
        title="Projects"
        subtitle="Production-grade backends, award-winning AI pipelines, custom language runtimes, and Linux tooling."
        description="Each project has a dedicated themed case study with technical architecture, setup notes, screenshots, and source links."
      >
        {/* Zero-JS Category Jump Navigation */}
        <nav aria-label="Project categories" className="flex flex-wrap items-center gap-2">
          <a
            href="#featured"
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-400/12 px-3.5 py-1.5 font-mono text-xs font-semibold text-emerald-200 transition hover:border-emerald-300/60 hover:bg-emerald-400/20"
          >
            <Sparkles className="h-3 w-3" aria-hidden />
            <span>Featured</span>
            <span className="text-emerald-300/75">({featured.length})</span>
          </a>
          {categories.map((cat) => (
            <a
              key={cat.id}
              href={`#cat-${cat.id}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-violet-300/18 bg-[#161028]/80 px-3.5 py-1.5 font-mono text-xs text-[#d5cde8] transition hover:border-violet-300/45 hover:bg-violet-500/15 hover:text-[#f7f5ff]"
            >
              <span>{cat.label}</span>
              <span className="text-[#8e84b0]">({cat.projects.length})</span>
            </a>
          ))}
        </nav>
      </PageHero>

      {/* Featured Projects (max 2) */}
      {featured.length > 0 && (
        <section id="featured" aria-labelledby="featured-heading" className="seo-fade-up seo-delay-1 scroll-mt-24">
          <SectionHeading
            id="featured-heading"
            eyebrow="Spotlight"
            icon={<Sparkles className="h-3.5 w-3.5 text-emerald-400" aria-hidden />}
            title="Featured Projects"
            subtitle="Flagship builds highlighted across awards, systems design, and end-to-end engineering."
          />

          <div className="grid gap-6 md:grid-cols-2">
            {featured.map(({ summary, presentation }) => {
              const cover = presentation.screenshots[0]
              return (
                <article
                  key={summary.slug}
                  className="seo-glass seo-glass-hover group flex h-full flex-col overflow-hidden rounded-2xl"
                  style={{ borderColor: presentation.theme.border }}
                >
                  <div
                    className="h-1.5 w-full"
                    style={{
                      background: `linear-gradient(90deg, ${presentation.theme.accent}, ${presentation.theme.accentSecondary})`,
                    }}
                  />

                  {cover && (
                    <Link
                      href={`/projects/${summary.slug}`}
                      className="relative block aspect-[16/9] w-full overflow-hidden border-b border-violet-300/12 bg-[#0b0716]"
                      tabIndex={-1}
                    >
                      <Image
                        src={cover.src}
                        alt={`${summary.title} — ${cover.caption}`}
                        fill
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="object-cover object-top transition duration-300 group-hover:scale-[1.03]"
                      />
                    </Link>
                  )}

                  <div className="flex flex-1 flex-col p-6">
                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      <span
                        className="rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold"
                        style={{
                          backgroundColor: `color-mix(in srgb, ${presentation.theme.accent} 18%, transparent)`,
                          color: presentation.theme.accentSecondary,
                        }}
                      >
                        {presentation.categoryLabel}
                      </span>
                      {summary.badge && (
                        <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-0.5 font-mono text-[11px] text-amber-200">
                          {summary.badge}
                        </span>
                      )}
                    </div>

                    <h3 className="text-2xl font-bold tracking-tight text-[#f7f5ff]">
                      <Link
                        href={`/projects/${summary.slug}`}
                        className="transition hover:text-violet-300"
                      >
                        {summary.title}
                      </Link>
                    </h3>

                    <p className="mt-2.5 flex-1 text-[15px] leading-6 text-[#d5cde8]">
                      {summary.shortDescription}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {summary.tech.slice(0, 6).map((t) => (
                        <span
                          key={t}
                          className="rounded-md border border-violet-300/15 bg-[#120d22]/90 px-2 py-0.5 font-mono text-[11px] text-[#c0b6da]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-violet-300/12 pt-4 font-mono text-xs">
                      <Link
                        href={`/projects/${summary.slug}`}
                        className="inline-flex items-center gap-1.5 font-semibold transition hover:brightness-125"
                        style={{ color: presentation.theme.accentSecondary }}
                        aria-label={`Read case study for ${summary.title}`}
                      >
                        <span>Read case study</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                      </Link>
                      <div className="flex items-center gap-4">
                        {presentation.liveDemo && (
                          <a
                            href={presentation.liveDemo}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-emerald-300 transition hover:text-emerald-200"
                          >
                            <span>Live</span>
                            <ExternalLink className="h-3 w-3" aria-hidden />
                          </a>
                        )}
                        {summary.github && (
                          <a
                            href={summary.github}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#a49bc4] transition hover:text-[#f7f5ff]"
                          >
                            <span>Source</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </section>
      )}

      {/* Categorized Equal-Height Project Grids */}
      <div className="mt-16 space-y-16">
        {categories.map((cat) => (
          <section
            key={cat.id}
            id={`cat-${cat.id}`}
            aria-labelledby={`cat-heading-${cat.id}`}
            className="scroll-mt-24"
          >
            <SectionHeading
              id={`cat-heading-${cat.id}`}
              eyebrow={`${cat.projects.length} ${cat.projects.length === 1 ? "Project" : "Projects"}`}
              icon={<Layers className="h-3.5 w-3.5 text-violet-300" aria-hidden />}
              title={cat.label}
              subtitle={cat.description}
            />

            <ul className="grid auto-rows-fr gap-5 sm:grid-cols-2">
              {cat.projects.map(({ summary, presentation }) => (
                <li key={summary.slug} className="h-full">
                  <article
                    className="seo-glass seo-glass-hover flex h-full flex-col overflow-hidden rounded-2xl"
                    style={{ borderColor: presentation.theme.border }}
                  >
                    <div
                      className="h-1 w-full"
                      style={{
                        background: `linear-gradient(90deg, ${presentation.theme.accent}, transparent 85%)`,
                      }}
                    />

                    <div className="flex flex-1 flex-col p-6">
                      <header className="mb-3 flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <span
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{
                              backgroundColor: presentation.theme.accent,
                              boxShadow: `0 0 10px ${presentation.theme.accent}`,
                            }}
                            aria-hidden
                          />
                          <h3 className="text-xl font-bold tracking-tight text-[#f7f5ff]">
                            <Link
                              href={`/projects/${summary.slug}`}
                              className="transition hover:text-violet-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                            >
                              {summary.title}
                            </Link>
                          </h3>
                        </div>

                        {summary.badge && (
                          <span className="shrink-0 rounded-full border border-violet-300/20 bg-violet-500/12 px-2.5 py-0.5 font-mono text-[11px] text-violet-200">
                            {summary.badge}
                          </span>
                        )}
                      </header>

                      <p className="line-clamp-3 flex-1 text-sm leading-6 text-[#d5cde8]">
                        {summary.shortDescription}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {summary.tech.slice(0, 6).map((t) => (
                          <span
                            key={t}
                            className="rounded-md border border-violet-300/12 bg-[#120d22]/90 px-2 py-0.5 font-mono text-[11px] text-[#b9afd4]"
                          >
                            {t}
                          </span>
                        ))}
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-violet-300/10 pt-4 font-mono text-xs">
                        <Link
                          href={`/projects/${summary.slug}`}
                          className="inline-flex items-center gap-1.5 font-semibold transition hover:brightness-125"
                          style={{ color: presentation.theme.accentSecondary }}
                          aria-label={`Read more about ${summary.title}`}
                        >
                          <span>Case study</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                        </Link>
                        <div className="flex items-center gap-3.5">
                          {presentation.liveDemo && (
                            <a
                              href={presentation.liveDemo}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-emerald-300 transition hover:text-emerald-200"
                            >
                              <span>Live</span>
                              <ExternalLink className="h-3 w-3" aria-hidden />
                            </a>
                          )}
                          {summary.github && (
                            <a
                              href={summary.github}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[#a49bc4] transition hover:text-[#f7f5ff]"
                            >
                              <span>Source</span>
                              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <OsPromoBanner
        hintCommand="projects"
        description="Browse these same projects inside the interactive FX-01 OS Projects app — with live search, category filters, per-project themes, and an interactive screenshot lightbox."
      />
    </PageShell>
  )
}
