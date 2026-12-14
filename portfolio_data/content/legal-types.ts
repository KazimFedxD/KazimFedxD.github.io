export interface LegalTable {
  headers: string[]
  rows: string[][]
}

export type LegalBlock =
  | { type: "paragraph"; text: string }
  | { type: "subheading"; text: string }
  | { type: "list"; ordered?: boolean; items: string[] }
  | { type: "table"; headers: string[]; rows: string[][] }
  | { type: "callout"; title?: string; text: string }

export interface LegalSubsection {
  id: string
  number: string
  title: string
  blocks: LegalBlock[]
}

export interface LegalSection {
  id: string
  number: string
  title: string
  audience?: string
  blocks: LegalBlock[]
  subsections?: LegalSubsection[]
}

export interface LegalDocumentData {
  slug: "privacy" | "tos"
  title: string
  shortTitle: string
  subtitle: string
  lastUpdated: string
  effectiveDate: string
  intro: string[]
  notice?: { title: string; text: string }
  overviewTable?: LegalTable
  sections: LegalSection[]
  relatedDoc: {
    label: string
    href: "/privacy" | "/tos"
    appTab: "privacy" | "tos"
  }
}
