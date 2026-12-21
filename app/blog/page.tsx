import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, BookOpen, Calendar, Clock, Rss, Sparkles, Tag } from "lucide-react"
import { PageShell, Breadcrumbs } from "@/components/seo/page-shell"
import { OsPromoBanner, PageHero, SectionHeading } from "@/components/seo/seo-ui"
import { JsonLd, breadcrumbsSchema, collectionSchema } from "@/lib/portfolio/json-ld"
import { buildPageMetadata } from "@/lib/portfolio/metadata"
import { estimateWordCount, getAllBlogPosts } from "@/lib/portfolio/blog"
import { SITE_URL } from "@/config/constants"

export const metadata: Metadata = buildPageMetadata({
  title: "Engineering Blog — Backend & AI",
  description:
    "Engineering articles by Kazim Abbas (FedxD): Django Channels voice AI loops, pure-Python lexers and serializers, and dual-surface Next.js static architecture.",
  canonicalPath: "/blog",
  ogType: "website",
  ogImage: "/og/blog.png",
  ogImageAlt: "Engineering Blog by Kazim Abbas (FedxD)",
  alternateTypes: {
    "application/rss+xml": `${SITE_URL}/rss.xml`,
  },
  keywords: [
    "Backend Engineering Blog",
    "Django Channels",
    "Python Lexer Parser",
    "Next.js Static Export SEO",
    "Kazim Abbas",
    "FedxD",
  ],
})

export default function BlogIndexPage() {
  const posts = getAllBlogPosts()

  const collection = collectionSchema({
    name: "Engineering Blog — Kazim Abbas (FedxD)",
    description:
      "Long-form backend, applied-AI, compiler, and web architecture guides drawn directly from shipped projects on fedxd.net.",
    urlPath: "/blog",
    items: posts.map((p) => ({
      slug: p.slug,
      urlPath: `/blog/${p.slug}`,
      name: p.title,
      type: "TechArticle",
    })),
  })
  const breadcrumbs = breadcrumbsSchema([
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog" },
  ])

  return (
    <PageShell activePath="/blog">
      <JsonLd schema={collection} />
      <JsonLd schema={breadcrumbs} />

      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Blog" }]} />

      <PageHero
        eyebrow="Engineering Notes & Architecture"
        eyebrowIcon={<BookOpen className="h-3.5 w-3.5" aria-hidden />}
        statusBadge={`${posts.length} Long-Form Guides`}
        title="Engineering Blog"
        subtitle="First-hand architecture breakdowns, measured benchmarks, and implementation guides from shipped Python, Django, AI, and web systems."
      >
        <div className="flex flex-wrap items-center gap-3">
          <a
            href="/rss.xml"
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-400/10 px-4 py-2 font-mono text-xs font-semibold text-emerald-300 transition hover:border-emerald-300/60 hover:bg-emerald-400/20"
          >
            <Rss className="h-3.5 w-3.5" aria-hidden />
            <span>Subscribe via RSS (/rss.xml)</span>
          </a>
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 rounded-xl border border-violet-300/20 bg-[#151026]/85 px-4 py-2 font-mono text-xs font-semibold text-[#e2ddf3] transition hover:border-violet-300/45"
          >
            <span>Browse All Projects</span>
          </Link>
          <Link
            href="/hire"
            className="inline-flex items-center gap-2 rounded-xl border border-violet-300/20 bg-[#151026]/85 px-4 py-2 font-mono text-xs font-semibold text-violet-300 transition hover:border-violet-300/45"
          >
            <span>Hire Kazim Abbas</span>
          </Link>
        </div>
      </PageHero>

      <section aria-labelledby="articles-heading" className="seo-fade-up seo-delay-1 space-y-6">
        <SectionHeading
          id="articles-heading"
          eyebrow="Published Articles"
          icon={<Sparkles className="h-3.5 w-3.5 text-emerald-400" aria-hidden />}
          title="Deep Dives"
          subtitle="Every article documents real trade-offs, production code patterns, and primary-source specifications from work in this repository."
        />

        <ul className="space-y-6">
          {posts.map((post) => {
            const words = estimateWordCount(post)
            return (
              <li key={post.slug}>
                <article className="seo-glass seo-glass-hover rounded-2xl p-6 sm:p-7">
                  <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs">
                    <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-0.5 font-semibold text-emerald-300">
                      {post.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#a49bc4]">
                      <Calendar className="h-3 w-3 text-violet-300" aria-hidden />
                      <time dateTime={post.dateModified}>Updated {post.dateModified}</time>
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#a49bc4]">
                      <Clock className="h-3 w-3 text-violet-300" aria-hidden />
                      <span>
                        {post.readingTimeMinutes} min read · ~{words.toLocaleString()} words
                      </span>
                    </span>
                  </div>

                  <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#f7f5ff]">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="transition hover:text-violet-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {post.title}
                    </Link>
                  </h2>

                  <p className="mt-3 text-[15px] leading-7 text-[#d5cde8]">{post.leadAnswer}</p>

                  <div className="mt-4 flex flex-wrap items-center gap-1.5">
                    <Tag className="mr-1 h-3.5 w-3.5 text-violet-300/75" aria-hidden />
                    {post.keywords.slice(0, 6).map((kw) => (
                      <span
                        key={kw}
                        className="rounded-md border border-violet-300/15 bg-[#120d22]/90 px-2 py-0.5 font-mono text-[11px] text-[#b9afd4]"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-violet-300/12 pt-4 font-mono text-xs">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="group inline-flex items-center gap-1.5 font-semibold text-emerald-300 transition hover:text-emerald-200"
                    >
                      <span>Read full architecture breakdown</span>
                      <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
                    </Link>
                    <span className="text-[#9e94be]">By Kazim Abbas (FedxD)</span>
                  </div>
                </article>
              </li>
            )
          })}
        </ul>
      </section>

      <OsPromoBanner
        hintCommand="blog"
        description="Read these engineering guides natively inside the FX-01 Desktop Blog app — complete with live TOC scroll-spy, copyable code blocks, and one-click project deep-links."
      />
    </PageShell>
  )
}
