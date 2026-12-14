import type { Metadata } from "next"
import { LegalDocument } from "@/components/seo/legal-document"
import { getPrivacyPolicy } from "@/lib/portfolio/content"
import { SITE_URL } from "@/config/constants"

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Privacy Policy for Kazim Abbas (FedxD) — covering fedxd.net, Google Workspace tooling (gog), freelance engagements, and open-source software.",
  alternates: { canonical: "/privacy" },
  openGraph: {
    title: "Privacy Policy — Kazim Abbas (FedxD)",
    description:
      "Plain-English privacy policy covering fedxd.net, Google Workspace tooling, freelance engagements, and open-source software.",
    url: `${SITE_URL}/privacy`,
    type: "article",
  },
  twitter: {
    card: "summary",
    title: "Privacy Policy — Kazim Abbas (FedxD)",
    description:
      "Plain-English privacy policy covering fedxd.net, Google Workspace tooling, freelance engagements, and open-source software.",
  },
}

export default function PrivacyPage() {
  return <LegalDocument doc={getPrivacyPolicy()} />
}
