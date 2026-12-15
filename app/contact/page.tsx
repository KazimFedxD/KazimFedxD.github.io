import type { Metadata } from "next"
import { ArrowUpRight, Clock, Github, Globe, Linkedin, Mail, Sparkles } from "lucide-react"
import { PageShell, Breadcrumbs } from "@/components/seo/page-shell"
import { OsPromoBanner, PageHero, SectionHeading } from "@/components/seo/seo-ui"
import { JsonLd, breadcrumbsSchema } from "@/lib/portfolio/json-ld"
import { getContact } from "@/lib/portfolio/content"
import { SITE_URL } from "@/config/constants"

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with Kazim Abbas (FedxD): email, GitHub, and LinkedIn. Open to remote backend roles and freelance work.",
  alternates: { canonical: "/contact" },
  openGraph: {
    title: "Contact — Kazim Abbas (FedxD)",
    description: "Email, GitHub, and LinkedIn. Replies within 24-48 hours.",
    url: `${SITE_URL}/contact`,
    type: "profile",
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact — Kazim Abbas (FedxD)",
    description: "Email, GitHub, and LinkedIn. Replies within 24-48 hours.",
  },
}

function channelIcon(title: string) {
  const lower = title.toLowerCase()
  if (lower.includes("email") || lower.includes("mail")) return <Mail className="h-5 w-5" aria-hidden />
  if (lower.includes("github")) return <Github className="h-5 w-5" aria-hidden />
  if (lower.includes("linkedin")) return <Linkedin className="h-5 w-5" aria-hidden />
  return <Globe className="h-5 w-5" aria-hidden />
}

export default function ContactPage() {
  const contact = getContact()

  const breadcrumbs = breadcrumbsSchema([
    { name: "Home", path: "/" },
    { name: "Contact", path: "/contact" },
  ])

  return (
    <PageShell activePath="/contact">
      <JsonLd schema={breadcrumbs} />

      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Contact" }]} />

      <PageHero
        eyebrow="Direct Channels"
        eyebrowIcon={<Mail className="h-3.5 w-3.5" aria-hidden />}
        statusBadge={contact.responseTime}
        title={contact.header.title}
        subtitle={contact.header.subtitle}
      />

      {/* Interactive Glass Channel Cards */}
      <ul className="seo-fade-up seo-delay-1 grid gap-4 sm:grid-cols-3">
        {contact.contactInfo.map((c, idx) => {
          const isExternal = c.link.startsWith("http")
          const isPrimary = idx === 0
          return (
            <li key={c.title} className="h-full">
              <a
                href={c.link}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noopener noreferrer" : undefined}
                className="seo-glass seo-glass-hover group flex h-full flex-col justify-between rounded-2xl p-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-xl border ${
                        isPrimary
                          ? "border-emerald-400/35 bg-emerald-400/12 text-emerald-300"
                          : "border-violet-400/30 bg-violet-500/15 text-violet-300"
                      }`}
                    >
                      {channelIcon(c.title)}
                    </span>
                    <ArrowUpRight
                      className="h-4 w-4 text-[#8e84b0] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-emerald-300"
                      aria-hidden
                    />
                  </div>

                  <h2 className="mt-4 font-mono text-xs font-semibold uppercase tracking-widest text-violet-300">
                    {c.title}
                  </h2>
                  <p className="mt-2 break-words text-sm font-medium leading-6 text-[#f7f5ff]">
                    {c.value}
                  </p>
                </div>

                <span className="mt-4 font-mono text-[11px] text-[#a49bc4] transition group-hover:text-emerald-300">
                  {isExternal ? "Open profile →" : "Send email →"}
                </span>
              </a>
            </li>
          )
        })}
      </ul>

      {/* Availability & Opportunity Tags */}
      <section aria-labelledby="availability-heading" className="seo-glass mt-12 rounded-2xl p-6 sm:p-7">
        <SectionHeading
          id="availability-heading"
          eyebrow="Availability"
          icon={<Sparkles className="h-3.5 w-3.5 text-emerald-400" aria-hidden />}
          title="Open To"
          subtitle="Remote-first engineering collaborations, contract engagements, and full-time backend roles."
        />

        <ul className="flex flex-wrap gap-2.5">
          {contact.tags.map((t) => (
            <li
              key={t}
              className="inline-flex items-center gap-2 rounded-full border border-emerald-400/28 bg-emerald-400/10 px-3.5 py-1.5 font-mono text-xs font-medium text-emerald-200"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden />
              <span>{t}</span>
            </li>
          ))}
        </ul>

        <p className="mt-5 inline-flex items-center gap-2 font-mono text-xs text-[#a49bc4]">
          <Clock className="h-3.5 w-3.5 text-violet-300" aria-hidden />
          <span>{contact.responseTime}</span>
        </p>
      </section>

      <OsPromoBanner
        title="Prefer an In-App Contact Form?"
        hintCommand="contact"
        description="The interactive FX-01 Desktop includes a live EmailJS-powered contact form. Boot the desktop, click the Contact icon, and send a message directly."
      />
    </PageShell>
  )
}
