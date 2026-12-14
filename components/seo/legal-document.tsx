import Link from "next/link"
import { PageShell, Breadcrumbs } from "@/components/seo/page-shell"
import { JsonLd, breadcrumbsSchema, websiteSchema } from "@/lib/portfolio/json-ld"
import { parseInlineTokens } from "@/lib/portfolio/legal-inline"
import type { LegalBlock, LegalDocumentData, LegalTable } from "@/portfolio_data/content/legal-types"
import { SITE_URL } from "@/config/constants"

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
              <strong key={idx} className="font-semibold text-foreground">
                {tok.value}
              </strong>
            )
          case "italic":
            return (
              <em key={idx} className="italic text-foreground/95">
                {tok.value}
              </em>
            )
          case "code":
            return (
              <code
                key={idx}
                className="rounded bg-secondary px-1.5 py-0.5 font-mono text-[0.85em] text-secondary-foreground"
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
                  className="text-primary underline underline-offset-4 transition-colors hover:brightness-110"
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
                  className="text-primary underline underline-offset-4 transition-colors hover:brightness-110"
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
                className="text-primary underline underline-offset-4 transition-colors hover:brightness-110"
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
    <div className="my-5 overflow-x-auto rounded-lg border border-border bg-card">
      <table className="w-full border-collapse text-left text-sm">
        <thead className="border-b border-border bg-secondary/50">
          <tr>
            {table.headers.map((header) => (
              <th
                key={header}
                scope="col"
                className="px-4 py-3 font-mono text-xs font-semibold tracking-wide text-primary uppercase"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border/70">
          {table.rows.map((row, rowIdx) => (
            <tr key={rowIdx} className="align-top transition-colors hover:bg-secondary/25">
              {row.map((cell, cellIdx) => (
                <td key={cellIdx} className="px-4 py-3 leading-6 text-foreground/85">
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
        <p className="leading-7 text-foreground/85">
          <InlineText text={block.text} />
        </p>
      )
    case "subheading":
      return (
        <p className="pt-2 font-mono text-sm font-semibold text-foreground">
          <InlineText text={block.text} />
        </p>
      )
    case "list": {
      const ListTag = block.ordered ? "ol" : "ul"
      const listClass = block.ordered
        ? "ml-5 list-decimal space-y-2 leading-7 text-foreground/85"
        : "ml-5 list-disc space-y-2 leading-7 text-foreground/85"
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
        <aside className="my-5 rounded-lg border border-primary/30 bg-primary/5 p-5">
          {block.title && (
            <p className="mb-1.5 font-mono text-xs font-semibold tracking-wide text-primary uppercase">
              {block.title}
            </p>
          )}
          <p className="text-sm leading-6 text-foreground/85">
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
    <PageShell>
      <JsonLd schema={breadcrumbs} />
      <JsonLd schema={websiteSchema()} />

      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: doc.shortTitle }]} />

      <header className="mb-10 border-b border-border pb-8">
        <div className="mb-4 flex flex-wrap items-center gap-2 font-mono text-xs">
          <span className="rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-primary">
            Last updated: {doc.lastUpdated}
          </span>
          <span className="rounded-full bg-secondary px-3 py-1 text-secondary-foreground">
            Effective: {doc.effectiveDate}
          </span>
        </div>

        <h1 className="text-balance text-4xl font-bold tracking-tight sm:text-5xl">
          {doc.title}
        </h1>
        <p className="mt-3 max-w-3xl text-lg text-muted-foreground">{doc.subtitle}</p>

        <div className="mt-5 flex flex-wrap items-center gap-4 text-sm">
          <Link
            href={doc.relatedDoc.href}
            className="font-mono text-primary underline-offset-4 hover:underline"
          >
            Read {doc.relatedDoc.label} →
          </Link>
        </div>
      </header>

      <div className="space-y-4">
        {doc.intro.map((paragraph, idx) => (
          <p key={idx} className="max-w-3xl leading-7 text-foreground/90">
            <InlineText text={paragraph} />
          </p>
        ))}

        {doc.notice && (
          <aside className="my-6 rounded-xl border border-primary/35 bg-primary/5 p-5">
            <p className="mb-1.5 font-mono text-xs font-semibold tracking-wide text-primary uppercase">
              {doc.notice.title}
            </p>
            <p className="text-sm leading-6 text-foreground/85">
              <InlineText text={doc.notice.text} />
            </p>
          </aside>
        )}

        {doc.overviewTable && <LegalTableView table={doc.overviewTable} />}
      </div>

      <nav
        aria-label="Table of contents"
        className="my-10 rounded-xl border border-border bg-card p-5"
      >
        <h2 className="mb-3 font-mono text-xs font-semibold tracking-wide text-primary uppercase">
          Contents
        </h2>
        <ol className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
          {doc.sections.map((section) => (
            <li key={section.id} className="flex items-baseline gap-2">
              <span className="font-mono text-xs text-muted-foreground">{section.number}.</span>
              <a
                href={`#${section.id}`}
                className="text-foreground/85 underline-offset-4 transition-colors hover:text-primary hover:underline"
              >
                {section.title}
              </a>
              {section.audience && (
                <span className="rounded bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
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
            className="scroll-mt-20 border-t border-border/70 pt-8"
          >
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <h2
                id={`${section.id}-heading`}
                className="text-2xl font-semibold tracking-tight text-foreground"
              >
                <span className="mr-2 font-mono text-primary">{section.number}.</span>
                {section.title}
              </h2>
              {section.audience && (
                <span className="rounded-full border border-primary/35 bg-primary/10 px-2.5 py-0.5 font-mono text-xs font-medium text-primary">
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
              <div className="mt-6 space-y-8">
                {section.subsections.map((sub) => (
                  <article key={sub.id} id={sub.id} className="scroll-mt-20">
                    <h3 className="mb-3 text-lg font-semibold tracking-tight text-foreground">
                      <span className="mr-2 font-mono text-sm text-primary">{sub.number}</span>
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

      <section className="mt-16 flex flex-col justify-between gap-4 rounded-xl border border-primary/40 bg-primary/5 p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Related document</h2>
          <p className="mt-1 text-sm text-foreground/80">
            Also see the{" "}
            <Link
              href={doc.relatedDoc.href}
              className="font-mono text-primary underline underline-offset-4 hover:brightness-110"
            >
              {doc.relatedDoc.label}
            </Link>{" "}
            or jump back into the interactive CRT console.
          </p>
        </div>
        <Link
          href={SITE_URL}
          className="inline-block shrink-0 rounded-md border border-primary bg-primary px-4 py-2 font-mono text-sm font-semibold text-primary-foreground transition hover:brightness-110"
        >
          Open Interactive Portfolio →
        </Link>
      </section>
    </PageShell>
  )
}
