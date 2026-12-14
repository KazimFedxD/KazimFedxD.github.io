import type { Metadata } from "next"
import { LegalDocument } from "@/components/seo/legal-document"
import { getTermsOfService } from "@/lib/portfolio/content"
import { SITE_URL } from "@/config/constants"

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms of Service & Terms of Use for Kazim Abbas (FedxD) — covering fedxd.net, open-source software, and freelance/contract services.",
  alternates: { canonical: "/tos" },
  openGraph: {
    title: "Terms of Service — Kazim Abbas (FedxD)",
    description:
      "Terms governing fedxd.net, open-source repositories, and freelance or contract engagements with Kazim Abbas (FedxD).",
    url: `${SITE_URL}/tos`,
    type: "article",
  },
  twitter: {
    card: "summary",
    title: "Terms of Service — Kazim Abbas (FedxD)",
    description:
      "Terms governing fedxd.net, open-source repositories, and freelance or contract engagements with Kazim Abbas (FedxD).",
  },
}

export default function TermsPage() {
  return <LegalDocument doc={getTermsOfService()} />
}
