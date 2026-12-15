import type { Metadata } from "next"
import { LegalDocument } from "@/components/seo/legal-document"
import { getTermsOfService } from "@/lib/portfolio/content"
import { buildPageMetadata } from "@/lib/portfolio/metadata"

export const metadata: Metadata = buildPageMetadata({
  title: "Terms of Service — fedxd.net & OSS",
  description:
    "Terms of Service and Terms of Use for Kazim Abbas (FedxD) covering fedxd.net, open-source software licenses, and freelance backend engineering engagements.",
  canonicalPath: "/tos",
  ogType: "article",
  ogImage: "/og-image.png",
  ogImageAlt: "Terms of Service — Kazim Abbas (FedxD)",
})

export default function TermsPage() {
  return <LegalDocument doc={getTermsOfService()} />
}
