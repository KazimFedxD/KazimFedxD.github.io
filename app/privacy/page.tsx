import type { Metadata } from "next"
import { LegalDocument } from "@/components/seo/legal-document"
import { getPrivacyPolicy } from "@/lib/portfolio/content"
import { buildPageMetadata } from "@/lib/portfolio/metadata"

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy Policy — fedxd.net & OSS",
  description:
    "Privacy Policy for Kazim Abbas (FedxD) covering fedxd.net, Google Workspace tooling (gog), freelance software engagements, and open-source repositories.",
  canonicalPath: "/privacy",
  ogType: "article",
  ogImage: "/og-image.png",
  ogImageAlt: "Privacy Policy — Kazim Abbas (FedxD)",
})

export default function PrivacyPage() {
  return <LegalDocument doc={getPrivacyPolicy()} />
}
