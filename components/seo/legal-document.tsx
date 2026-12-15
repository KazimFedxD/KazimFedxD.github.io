import Link from "next/link"
import { ArrowRight, FileText, ListTree, ShieldCheck } from "lucide-react"
import { PageShell, Breadcrumbs } from "@/components/seo/page-shell"
import { OsPromoBanner } from "@/components/seo/seo-ui"
import { JsonLd, breadcrumbsSchema, websiteSchema } from "@/lib/portfolio/json-ld"
import { parseInlineTokens } from "@/lib/portfolio/legal-inline"
import type { LegalBlock, LegalDocumentData, LegalTable } from "@/portfolio_data/content/legal-types"

function InlineText({ text }: { text: string }) {
  const tokens = parseInlineTokens(text)
  return (
    <>
      {tokens.map((tok, idx) => {
        switch (tok.type) {
          case "text":
            return <span key={idx}>{tok.value}</span>
          case "bold":
            return (
              <strong key={idx} className="seo-strong">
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
            if (tok.href.startsWith("#")) {
              return (
                <a
                  key={idx}
                  href={tok.href}
                  className="text-violet-300 underline decoration-violet-400/50 underline-offset-4 transition hover:text-emerald-300"
                >
                  {tok.label}
                </a>
              )
            }
            const isExternal = tok.href.startsWith("http")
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

function LegalTableView({ table }: { table: LegalTable }) {
  return (
    <div className="seo-glass my-6 overflow-x-auto rounded-2xl">
      <table className="w-full border-collapse text-left text-sm">
        <thead className="border-b border-violet-300/18 bg-violet-500/12">
          <tr>
            {table.headers.map((header) => (
              <th
                key={header}
                scope="col"
                className="px-4 py-3.5 font-mono text-xs font-semibold uppercase tracking-wider text-violet-200"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-violet-300/10">
          {table.rows.map((row, rowIdx) => (
            <tr
              key={rowIdx}
              className={`align-top transition-colors hover:bg-violet-400/[0.06] ${
                rowIdx % 2 === 1 ? "bg-white/[0.02]" : ""
              }`}
            >
              {row.map((cell, cellIdx) => (
                <td key={cellIdx} className="px-4 py-3.5 leading-6 text-[#e2ddf3]">
                  <InlineText text={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function LegalBlockView({ block }: { block: LegalBlock }) {
  switch (block.type) {
    case "paragraph":
      return (
        <p className="text-[15px] leading-7 text-[#e2ddf3]">
          <InlineText text={block.text} />
        </p>
      )
    case "subheading":
      return (
        <p className="pt-2 font-mono text-sm font-semibold text-[#f7f5ff]">
          <InlineText text={block.text} />
        </p>
      )
    case "list": {
      const ListTag = block.ordered ? "ol" : "ul"
      const listClass = block.ordered
        ? "ml-5 list-decimal space-y-2 text-[15px] leading-7 text-[#e2ddf3]"
        : "ml-5 list-disc space-y-2 text-[15px] leading-7 text-[#e2ddf3]"
      return (
        <ListTag className={listClass}>
          {block.items.map((item, idx) => (
            <li key={idx}>
              <InlineText text={item} />
            </li>
          ))}
        </ListTag>
      )
    }
    case "table":
      return <LegalTableView table={{ headers: block.headers, rows: block.rows }} />
    case "callout":
      return (
        <aside className="seo-glass my-5 rounded-xl border-l-2 border-l-violet-400 p-5">
          {block.title && (
            <p className="mb-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-violet-300">
              {block.title}
            </p>
          )}
          <p className="text-sm leading-6 text-[#e2ddf3]">
            <InlineText text={block.text} />
          </p>
        </aside>
      )
  }
}

export function LegalDocument({ doc }: { doc: LegalDocumentData }) {
  const path = `/${doc.slug}`
  const breadcrumbs = breadcrumbsSchema([
    { name: "Home", path: "/" },
    { name: doc.shortTitle, path },
  ])

  return (
    <PageShell activePath={path}>
      <JsonLd schema={breadcrumbs} />
      <JsonLd schema={websiteSchema()} />

      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: doc.shortTitle }]} />

      <header className="seo-fade-up mb-10 border-b border-violet-300/15 pb-8">
        <div className="mb-4 flex flex-wrap items-center gap-2 font-mono text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/35 bg-violet-500/14 px-3 py-1 text-violet-200">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" aria-hidden />
            <span>Last updated: {doc.lastUpdated}</span>
          </span>
          <span className="rounded-full border border-violet-300/18 bg-[#161028]/80 px-3 py-1 text-[#c9c0e4]">
            Effective: {doc.effectiveDate}
          </span>
        </div>

        <h1 className="seo-title-gradient text-balance text-4xl font-bold tracking-tight sm:text-5xl">
          {doc.title}
        </h1>
        <p className="mt-3 max-w-3xl text-lg leading-relaxed text-[#c9c0e4]">{doc.subtitle}</p>

        <div className="mt-5 flex flex-wrap items-center gap-4 text-sm">
          <Link
            href={doc.relatedDoc.href}
            className="group inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-emerald-300 transition hover:text-emerald-200"
          >
            <FileText className="h-3.5 w-3.5" aria-hidden />
            <span>Read {doc.relatedDoc.label}</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </Link>
        </div>
      </header>

      <div className="space-y-4">
        {doc.intro.map((paragraph, idx) => (
          <p key={idx} className="max-w-3xl text-[15.5px] leading-7 text-[#e6e1f6]">
            <InlineText text={paragraph} />
          </p>
        ))}

        {doc.notice && (
          <aside className="seo-glass my-6 rounded-2xl border-l-2 border-l-emerald-400 p-5 sm:p-6">
            <p className="mb-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-emerald-300">
              {doc.notice.title}
            </p>
            <p className="text-sm leading-6 text-[#e2ddf3]">
              <InlineText text={doc.notice.text} />
            </p>
          </aside>
        )}

        {doc.overviewTable && <LegalTableView table={doc.overviewTable} />}
      </div>

      <nav
        aria-label="Table of contents"
        className="seo-glass my-10 rounded-2xl p-6"
      >
        <h2 className="mb-4 flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-widest text-violet-300">
          <ListTree className="h-4 w-4 text-emerald-400" aria-hidden />
          <span>Table of Contents</span>
        </h2>
        <ol className="grid gap-x-6 gap-y-2.5 text-sm sm:grid-cols-2">
          {doc.sections.map((section) => (
            <li key={section.id} className="flex items-baseline gap-2.5">
              <span className="font-mono text-xs font-semibold text-violet-300">
                {String(section.number).padStart(2, "0")}.
              </span>
              <a
                href={`#${section.id}`}
                className="text-[#e2ddf3] underline-offset-4 transition hover:text-emerald-300 hover:underline"
              >
                {section.title}
              </a>
              {section.audience && (
                <span className="rounded-md border border-violet-300/18 bg-[#151026] px-1.5 py-0.5 font-mono text-[10px] text-[#a49bc4]">
                  {section.audience}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>

      <div className="space-y-12">
        {doc.sections.map((section) => (
          <section
            key={section.id}
            id={section.id}
            aria-labelledby={`${section.id}-heading`}
            className="scroll-mt-24 border-t border-violet-300/14 pt-8"
          >
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <h2
                id={`${section.id}-heading`}
                className="text-2xl font-bold tracking-tight text-[#f7f5ff]"
              >
                <span className="mr-2 font-mono text-violet-300">{section.number}.</span>
                {section.title}
              </h2>
              {section.audience && (
                <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-0.5 font-mono text-xs font-medium text-emerald-300">
                  {section.audience}
                </span>
              )}
            </div>

            {section.blocks.length > 0 && (
              <div className="space-y-4">
                {section.blocks.map((block, idx) => (
                  <LegalBlockView key={idx} block={block} />
                ))}
              </div>
            )}

            {section.subsections && section.subsections.length > 0 && (
              <div className="mt-6 space-y-6">
                {section.subsections.map((sub) => (
                  <article key={sub.id} id={sub.id} className="seo-glass scroll-mt-24 rounded-xl p-5">
                    <h3 className="mb-3 text-lg font-bold tracking-tight text-[#f7f5ff]">
                      <span className="mr-2 font-mono text-sm text-emerald-300">{sub.number}</span>
                      {sub.title}
                    </h3>
                    <div className="space-y-4">
                      {sub.blocks.map((block, idx) => (
                        <LegalBlockView key={idx} block={block} />
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        ))}
      </div>

      {/* Related legal doc link + FX-01 Promo */}
      <section className="seo-glass mt-14 flex flex-col justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-[#f7f5ff]">Related document</h2>
          <p className="mt-1 text-sm text-[#d5cde8]">
            Also review the{" "}
            <Link
              href={doc.relatedDoc.href}
              className="font-mono text-emerald-300 underline decoration-emerald-400/45 underline-offset-4 transition hover:text-emerald-200"
            >
              {doc.relatedDoc.label}
            </Link>{" "}
            covering the rest of fedxd.net and open-source software.
          </p>
        </div>
        <Link
          href={doc.relatedDoc.href}
          className="group inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-violet-300/25 bg-violet-500/15 px-4 py-2 font-mono text-xs font-semibold text-violet-200 transition hover:border-violet-300/50 hover:text-white"
        >
          <span>{doc.relatedDoc.label}</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </Link>
      </section>

      <OsPromoBanner
        hintCommand={doc.slug === "privacy" ? "privacy" : "tos"}
        description="Both legal documents are also readable directly inside the FX-01 Desktop Legal app at the homepage."
      />
    </PageShell>
  )
}
