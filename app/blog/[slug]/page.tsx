import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Calendar,
  Clock,
  ExternalLink,
  FolderGit2,
  ListOrdered,
  Sparkles,
  User,
} from "lucide-react"
import { PageShell, Breadcrumbs } from "@/components/seo/page-shell"
import { OsPromoBanner, SectionHeading } from "@/components/seo/seo-ui"
import { JsonLd, breadcrumbsSchema, techArticleSchema } from "@/lib/portfolio/json-ld"
import { buildPageMetadata } from "@/lib/portfolio/metadata"
import { estimateWordCount, getAllBlogSlugs, getBlogPost } from "@/lib/portfolio/blog"
import { parseInlineTokens } from "@/lib/portfolio/legal-inline"
import { SITE_URL } from "@/config/constants"

function InlineBlogText({ text }: { text: string }) {
  const tokens = parseInlineTokens(text)
  return (
    <>
      {tokens.map((tok, idx) => {
        switch (tok.type) {
          case "text":
            return <span key={idx}>{tok.value}</span>
          case "bold":
            return (
              <strong key={idx} className="font-semibold text-[#ffffff]">
                {tok.value}
              </strong>
            )
          case "italic":
            return (
              <em key={idx} className="italic text-[#f2edff]">
                {tok.value}
              </em>
            )
          case "code":
            return (
              <code
                key={idx}
                className="rounded-md border border-violet-300/20 bg-[#151026] px-1.5 py-0.5 font-mono text-[0.85em] text-emerald-300"
              >
                {tok.value}
              </code>
            )
          case "link": {
            const isExternal = tok.href.startsWith("http")
            if (tok.href.startsWith("/")) {
              return (
                <Link
                  key={idx}
                  href={tok.href}
                  className="text-violet-300 underline decoration-violet-400/50 underline-offset-4 transition hover:text-emerald-300"
                >
                  {tok.label}
                </Link>
              )
            }
            return (
              <a
                key={idx}
                href={tok.href}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noopener noreferrer" : undefined}
                className="text-violet-300 underline decoration-violet-400/50 underline-offset-4 transition hover:text-emerald-300"
              >
                {tok.label}
              </a>
            )
          }
        }
      })}
    </>
  )
}

export const dynamicParams = false

export function generateStaticParams() {
  return getAllBlogSlugs().map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const post = getBlogPost(slug)
  if (!post) return {}

  return buildPageMetadata({
    title: post.shortTitle,
    description: post.description,
    canonicalPath: `/blog/${post.slug}`,
    ogType: "article",
    ogImage: post.ogImage,
    ogImageAlt: `${post.title} — Kazim Abbas (FedxD)`,
    publishedTime: post.datePublished,
    modifiedTime: post.dateModified,
    keywords: post.keywords,
    alternateTypes: {
      "application/rss+xml": `${SITE_URL}/rss.xml`,
    },
  })
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = getBlogPost(slug)
  if (!post) notFound()

  const wordCount = estimateWordCount(post)
  const articleSchema = techArticleSchema({
    slug: post.slug,
    headline: post.title,
    description: post.description,
    datePublished: post.datePublished,
    dateModified: post.dateModified,
    keywords: post.keywords,
    ogImage: post.ogImage,
  })
  const breadcrumbs = breadcrumbsSchema([
    { name: "Home", path: "/" },
    { name: "Blog", path: "/blog" },
    { name: post.shortTitle, path: `/blog/${post.slug}` },
  ])

  return (
    <PageShell activePath="/blog">
      <JsonLd schema={articleSchema} />
      <JsonLd schema={breadcrumbs} />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Blog", href: "/blog" },
            { label: post.shortTitle },
          ]}
        />
        <Link
          href="/blog"
          className="mb-7 inline-flex items-center gap-1.5 font-mono text-xs text-[#a49bc4] transition hover:text-[#f7f5ff]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          <span>All articles</span>
        </Link>
      </div>

      <article>
        {/* Header + Top-30% Direct Answer */}
        <header className="seo-glass seo-fade-up rounded-2xl border-t-2 border-t-emerald-400/70 p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs">
            <span className="rounded-full border border-emerald-400/35 bg-emerald-400/10 px-3 py-1 font-semibold text-emerald-300">
              {post.category}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-300/18 bg-[#120d22]/80 px-3 py-1 text-[#c9c0e4]">
              <Calendar className="h-3 w-3 text-violet-300" aria-hidden />
              <span>
                Published <time dateTime={post.datePublished}>{post.datePublished}</time> · Last updated{" "}
                <time dateTime={post.dateModified}>{post.dateModified}</time>
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#a49bc4]">
              <Clock className="h-3 w-3 text-emerald-400" aria-hidden />
              <span>
                {post.readingTimeMinutes} min read · ~{wordCount.toLocaleString()} words
              </span>
            </span>
          </div>

          <h1 className="seo-title-gradient mt-4 text-balance text-3xl font-bold tracking-tight sm:text-4xl lg:text-[2.65rem] lg:leading-[1.15]">
            {post.title}
          </h1>

          {/* Inverted-pyramid direct answer immediately under H1 */}
          <p className="mt-5 rounded-xl border border-emerald-400/25 bg-emerald-400/[0.06] p-4 text-[15.5px] leading-7 text-[#f2edff]">
            <InlineBlogText text={post.leadAnswer} />
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-violet-300/12 pt-4 font-mono text-xs text-[#c9c0e4]">
            <span className="inline-flex items-center gap-2">
              <User className="h-3.5 w-3.5 text-emerald-400" aria-hidden />
              <span>
                Written by{" "}
                <Link href="/about" className="font-semibold text-[#f7f5ff] underline decoration-violet-400/50 underline-offset-4 hover:text-emerald-300">
                  Kazim Abbas (FedxD)
                </Link>{" "}
                — Backend &amp; Applied-AI Engineer, Karachi, Pakistan
              </span>
            </span>
            <Link
              href="/hire"
              className="font-semibold text-emerald-300 transition hover:text-emerald-200"
            >
              Available for remote &amp; freelance work →
            </Link>
          </div>
        </header>

        {/* Table of Contents */}
        <nav aria-label="Article table of contents" className="seo-glass mt-8 rounded-2xl p-5 sm:p-6">
          <div className="mb-3 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-violet-300">
            <ListOrdered className="h-3.5 w-3.5" aria-hidden />
            <span>Sections</span>
          </div>
          <ol className="grid gap-2 text-sm sm:grid-cols-2">
            {post.sections.map((section, idx) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="inline-flex items-baseline gap-2 text-[#d5cde8] transition hover:text-emerald-300"
                >
                  <span className="font-mono text-xs text-emerald-400">
                    {String(idx + 1).padStart(2, "0")}.
                  </span>
                  <span>{section.heading}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {/* Strict H1 -> H2 -> H3 Sections */}
        <div className="mt-10 space-y-12">
          {post.sections.map((section, idx) => (
            <section
              key={section.id}
              id={section.id}
              aria-labelledby={`heading-${section.id}`}
              className="scroll-mt-24 space-y-5"
            >
              <div>
                <div className="mb-1.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-violet-300">
                  Section {String(idx + 1).padStart(2, "0")}
                </div>
                <h2 id={`heading-${section.id}`} className="text-2xl font-bold tracking-tight text-[#f7f5ff] sm:text-[1.7rem]">
                  {section.heading}
                </h2>
              </div>

              {/* 40-60 word direct answer under every H2 */}
              <div className="seo-glass rounded-2xl border-l-2 border-l-violet-400 p-5">
                <p className="text-[15px] font-medium leading-7 text-[#f2edff]">
                  <InlineBlogText text={section.directAnswer} />
                </p>
              </div>

              <div className="space-y-4">
                {section.paragraphs.map((p, pIdx) => (
                  <p key={pIdx} className="text-[15.5px] leading-8 text-[#e2ddf3]">
                    <InlineBlogText text={p} />
                  </p>
                ))}
              </div>

              {section.numberedSteps && section.numberedSteps.length > 0 && (
                <ol className="seo-glass space-y-3 rounded-2xl p-5 sm:p-6">
                  {section.numberedSteps.map((step, sIdx) => (
                    <li key={sIdx} className="flex items-start gap-3 text-[15px] leading-7 text-[#e6e1f6]">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-emerald-400/35 bg-emerald-400/12 font-mono text-xs font-bold text-emerald-300">
                        {sIdx + 1}
                      </span>
                      <span>
                        <InlineBlogText text={step} />
                      </span>
                    </li>
                  ))}
                </ol>
              )}

              {section.bullets && section.bullets.length > 0 && (
                <ul className="seo-glass space-y-2.5 rounded-2xl p-5 sm:p-6">
                  {section.bullets.map((b, bIdx) => (
                    <li key={bIdx} className="flex items-start gap-3 text-[15px] leading-7 text-[#e2ddf3]">
                      <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" aria-hidden />
                      <span>
                        <InlineBlogText text={b} />
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              {section.table && (
                <div className="seo-glass overflow-x-auto rounded-2xl p-5">
                  {section.table.caption && (
                    <p className="mb-3 font-mono text-xs font-semibold text-violet-300">
                      {section.table.caption}
                    </p>
                  )}
                  <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-violet-300/20 font-mono text-xs uppercase tracking-wider text-emerald-300">
                        {section.table.headers.map((h) => (
                          <th key={h} className="px-3 py-2.5 font-semibold">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-violet-300/10 text-[#e2ddf3]">
                      {section.table.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-violet-500/[0.06]">
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={cIdx === 0 ? "px-3 py-3 font-semibold text-[#f7f5ff]" : "px-3 py-3 leading-6"}
                            >
                              <InlineBlogText text={cell} />
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {section.codeBlock && (
                <figure className="overflow-hidden rounded-2xl border border-violet-300/20 bg-[#090612]">
                  {section.codeBlock.caption && (
                    <figcaption className="flex items-center justify-between border-b border-violet-300/15 bg-[#120d22] px-4 py-2 font-mono text-xs text-[#c9c0e4]">
                      <span>{section.codeBlock.caption}</span>
                      <span className="uppercase text-emerald-300">{section.codeBlock.language}</span>
                    </figcaption>
                  )}
                  <pre className="overflow-x-auto p-4 font-mono text-xs leading-6 text-emerald-200 sm:text-[13px]">
                    <code>{section.codeBlock.code}</code>
                  </pre>
                </figure>
              )}

              {section.subsections &&
                section.subsections.map((sub) => (
                  <div key={sub.heading} className="seo-glass space-y-3 rounded-2xl p-5 sm:p-6">
                    <h3 className="text-lg font-bold tracking-tight text-[#f7f5ff]">{sub.heading}</h3>
                    {sub.paragraphs.map((sp, spIdx) => (
                      <p key={spIdx} className="text-[15px] leading-7 text-[#d5cde8]">
                        <InlineBlogText text={sp} />
                      </p>
                    ))}
                    {sub.bullets && sub.bullets.length > 0 && (
                      <ul className="space-y-2 pt-1">
                        {sub.bullets.map((sb, sbIdx) => (
                          <li key={sbIdx} className="flex items-start gap-2.5 text-[15px] leading-7 text-[#e2ddf3]">
                            <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" aria-hidden />
                            <span>
                              <InlineBlogText text={sb} />
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                    {sub.codeBlock && (
                      <figure className="mt-3 overflow-hidden rounded-xl border border-violet-300/18 bg-[#090612]">
                        {sub.codeBlock.caption && (
                          <figcaption className="flex items-center justify-between border-b border-violet-300/12 bg-[#120d22] px-4 py-2 font-mono text-xs text-[#c9c0e4]">
                            <span>{sub.codeBlock.caption}</span>
                            <span className="uppercase text-emerald-300">{sub.codeBlock.language}</span>
                          </figcaption>
                        )}
                        <pre className="overflow-x-auto p-4 font-mono text-xs leading-6 text-emerald-200">
                          <code>{sub.codeBlock.code}</code>
                        </pre>
                      </figure>
                    )}
                  </div>
                ))}

              {section.citations && section.citations.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-1 font-mono text-xs">
                  <span className="text-[#9e94be]">Primary sources:</span>
                  {section.citations.map((cit) => (
                    <a
                      key={cit.url}
                      href={cit.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-violet-300/20 bg-[#151026]/85 px-2.5 py-1 text-violet-200 transition hover:border-emerald-400/45 hover:text-emerald-200"
                    >
                      <span>{cit.label}</span>
                      <ExternalLink className="h-3 w-3" aria-hidden />
                    </a>
                  ))}
                </div>
              )}
            </section>
          ))}
        </div>

        {/* Primary-Source References */}
        <section aria-labelledby="references-heading" className="seo-glass mt-14 rounded-2xl p-6">
          <h2 id="references-heading" className="font-mono text-xs font-semibold uppercase tracking-widest text-violet-300">
            Primary Sources &amp; Specifications Referenced
          </h2>
          <ul className="mt-4 space-y-2 text-sm">
            {post.references.map((ref) => (
              <li key={ref.url}>
                <a
                  href={ref.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#d5cde8] underline decoration-violet-400/40 underline-offset-4 transition hover:text-emerald-300"
                >
                  <span>{ref.label}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        </section>

        {/* Related Projects & Internal Link Graph */}
        <section aria-labelledby="related-projects-heading" className="mt-14">
          <SectionHeading
            id="related-projects-heading"
            eyebrow="Related Builds"
            icon={<FolderGit2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden />}
            title="Projects Covered in This Article"
          />
          <div className="grid gap-4 sm:grid-cols-3">
            {post.relatedProjects.map((rp) => (
              <Link
                key={rp.slug}
                href={`/projects/${rp.slug}`}
                className="seo-glass seo-glass-hover flex flex-col justify-between rounded-2xl p-5"
              >
                <div>
                  <h3 className="text-base font-bold text-[#f7f5ff]">{rp.label}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#c9c0e4]">{rp.context}</p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 font-mono text-xs font-semibold text-emerald-300">
                  <span>Open project case study</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Related Articles + Hire CTA */}
        <section aria-labelledby="related-posts-heading" className="mt-12 grid gap-6 md:grid-cols-2">
          <div className="seo-glass rounded-2xl p-6">
            <div className="mb-2 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-violet-300">
              <BookOpen className="h-3.5 w-3.5" aria-hidden />
              <span>Keep Reading</span>
            </div>
            <h2 id="related-posts-heading" className="text-lg font-bold text-[#f7f5ff]">
              Related Engineering Articles
            </h2>
            <ul className="mt-4 space-y-3 text-sm">
              {post.relatedPosts.map((rp) => (
                <li key={rp.slug}>
                  <Link
                    href={`/blog/${rp.slug}`}
                    className="inline-flex items-start gap-2 text-[#e2ddf3] transition hover:text-emerald-300"
                  >
                    <ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden />
                    <span>{rp.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="seo-glass flex flex-col justify-between rounded-2xl border-emerald-400/25 p-6">
            <div>
              <div className="mb-2 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-emerald-300">
                <Sparkles className="h-3.5 w-3.5" aria-hidden />
                <span>Work Together</span>
              </div>
              <h2 className="text-lg font-bold text-[#f7f5ff]">
                Need help architecting a backend or applied-AI system?
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#d5cde8]">
                Kazim Abbas (FedxD) is open to remote backend roles and freelance Django, Python, WebSocket, and AI engineering work.
              </p>
            </div>
            <p className="mt-5">
              <Link
                href="/hire"
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-400/12 px-4 py-2.5 font-mono text-xs font-semibold text-emerald-200 transition hover:border-emerald-300/65 hover:bg-emerald-400/20"
              >
                <span>View hiring availability &amp; deliverables</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            </p>
          </div>
        </section>
      </article>

      <OsPromoBanner
        hintCommand={`blog ${post.slug}`}
        description="Read this article inside the interactive FX-01 Desktop Blog app alongside the live project explorer, terminal, and themed case studies."
      />
    </PageShell>
  )
}
