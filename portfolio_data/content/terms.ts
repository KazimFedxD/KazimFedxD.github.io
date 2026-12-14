import type { LegalDocumentData } from "./legal-types"

export const TERMS_OF_SERVICE: LegalDocumentData = {
  slug: "tos",
  title: "Terms of Service & Terms of Use",
  shortTitle: "Terms of Service",
  subtitle:
    "Terms governing your use of fedxd.net, open-source software I publish, and freelance or contract engagements.",
  lastUpdated: "14 December 2026",
  effectiveDate: "14 December 2026",
  intro: [
    "These terms govern your use of everything I publish and operate under **Kazim Abbas / FedxD**, and they set out the agreement for freelance and contract work.",
    "They are meant to be read. Where a section matters to you, it is marked **[Client]** (freelance engagements) or **[Visitor]** (using my website or software). Everything else applies to both.",
  ],
  notice: {
    title: "Plain-English note",
    text: "This is written by an individual developer, not a law firm. It is not legal advice. If you are a business that needs a contract reviewed for your jurisdiction, please have a lawyer look at it before signing. I am happy to say which clauses I would change and why.",
  },
  sections: [
    {
      id: "1-who-these-terms-are-between",
      number: "1",
      title: "Who these terms are between",
      blocks: [
        {
          type: "paragraph",
          text: 'These terms are between **Kazim Abbas**, a software developer based in Karachi, Pakistan (the **"Developer"**, **"me"**, **"I"**), and you (the **"Client"**, **"User"**, or **"you"**).',
        },
        {
          type: "paragraph",
          text: "**Contact:** [fedxdofficial@gmail.com](mailto:fedxdofficial@gmail.com)",
        },
      ],
    },
    {
      id: "2-acceptance",
      number: "2",
      title: "Acceptance",
      blocks: [
        {
          type: "paragraph",
          text: "By using this website, downloading or running my software, or engaging me for work, you agree to these terms. If you do not agree, do not use the site or the software.",
        },
        {
          type: "paragraph",
          text: "If you are agreeing on behalf of a company or organisation, you confirm you have authority to bind it.",
        },
      ],
    },
    {
      id: "3-the-website",
      number: "3",
      title: "The website",
      audience: "Visitor",
      blocks: [],
      subsections: [
        {
          id: "31-what-the-site-is",
          number: "3.1",
          title: "What the site is",
          blocks: [
            {
              type: "paragraph",
              text: "`fedxd.net` is a personal portfolio. It contains information about my work, projects, and services. It is provided for information and for contacting me.",
            },
          ],
        },
        {
          id: "32-no-accounts-no-submissions",
          number: "3.2",
          title: "No accounts, no submissions",
          blocks: [
            {
              type: "paragraph",
              text: "The site has no accounts, no login, and no user-submitted content. Do not attempt to create accounts on it, scrape it at a rate that degrades service for others, or attempt to bypass its access controls.",
            },
          ],
        },
        {
          id: "33-permitted-use",
          number: "3.3",
          title: "Permitted use",
          blocks: [
            { type: "subheading", text: "You may:" },
            {
              type: "list",
              items: [
                "read, quote, and link to any page, with attribution;",
                "use my code samples and open-source projects under their own licences;",
                "submit the contact form, or email me.",
              ],
            },
            { type: "subheading", text: "You may not:" },
            {
              type: "list",
              items: [
                "republish substantial portions of my written content as your own;",
                "misrepresent my words, my work, or my positions as your own;",
                "use the site's name, logo, or design to imply endorsement or affiliation;",
                "interfere with the site's operation, or attempt to gain unauthorised access to any system behind it.",
              ],
            },
          ],
        },
        {
          id: "34-content-ownership",
          number: "3.4",
          title: "Content ownership",
          blocks: [
            {
              type: "paragraph",
              text: "The text, design, code, and visual design of this site are mine unless otherwise credited. You may quote with attribution and link to it. Full licensing terms for the code are in the repositories themselves.",
            },
          ],
        },
        {
          id: "35-external-links",
          number: "3.5",
          title: "External links",
          blocks: [
            {
              type: "paragraph",
              text: "The site links to GitHub, LinkedIn, my email address, and other third-party sites. I do not control those sites and I am not responsible for their content, availability, or privacy practices.",
            },
          ],
        },
        {
          id: "36-availability",
          number: "3.6",
          title: "Availability",
          blocks: [
            {
              type: "paragraph",
              text: 'The site is provided "as is". I do not guarantee it will be available continuously or that it will be error-free. I aim for high uptime and fix breakages, but I make no uptime commitment.',
            },
          ],
        },
        {
          id: "37-crawlers-and-ai",
          number: "3.7",
          title: "Crawlers and AI",
          blocks: [
            {
              type: "paragraph",
              text: "My `robots.txt` allows search engines and AI answer engines to read the site and permits them to quote it, and disallows AI model training crawlers. If you are scraping, respect those directives and the `robots.txt` as served.",
            },
          ],
        },
      ],
    },
    {
      id: "4-open-source-software",
      number: "4",
      title: "Open-source software",
      audience: "Visitor / User",
      blocks: [],
      subsections: [
        {
          id: "41-licensing",
          number: "4.1",
          title: "Licensing",
          blocks: [
            {
              type: "paragraph",
              text: "My public repositories are open source. Each repository states its licence in a `LICENSE` file. **The licence in the repository is the licence** — read it and comply with it. Where a repository has no explicit licence file, treat it as all rights reserved and contact me before use.",
            },
            {
              type: "paragraph",
              text: "Common terms you will see:",
            },
            {
              type: "list",
              items: [
                "**MIT / BSD** — permissive: use, modify, distribute, and commercially exploit, including closed-source products, provided the copyright notice and permission notice are included.",
                "**GPL** — copyleft: if you distribute a modified or derivative work, you must license it under the same licence and provide source.",
                "**AGPL** — network copyleft: the source obligation also applies if you run a modified version as a service for others over a network.",
              ],
            },
          ],
        },
        {
          id: "42-contributions",
          number: "4.2",
          title: "Contributions",
          blocks: [
            {
              type: "paragraph",
              text: "If you contribute to a repository:",
            },
            {
              type: "list",
              items: [
                "you keep ownership of your contribution;",
                "you grant the project a perpetual, worldwide, royalty-free licence to use, modify, and redistribute it as part of the project;",
                "you confirm you have the right to submit it, and that it does not infringe anyone else's rights or contain anything you do not have the right to distribute.",
              ],
            },
          ],
        },
        {
          id: "43-no-warranty",
          number: "4.3",
          title: "No warranty",
          blocks: [
            {
              type: "paragraph",
              text: '**Open-source software is provided "as is", without warranty of any kind, express or implied**, including but not limited to the warranties of merchantability, fitness for a particular purpose, and non-infringement. I do not warrant that it will be error-free, secure, or fit for your use. You are responsible for evaluating it and for testing it before relying on it, especially in production.',
            },
          ],
        },
        {
          id: "44-limitation-of-liability",
          number: "4.4",
          title: "Limitation of liability",
          blocks: [
            {
              type: "paragraph",
              text: "**To the maximum extent permitted by law**, I am not liable for any indirect, incidental, special, consequential, or punitive damages, or for any loss of profits, revenue, data, goodwill, or business interruption, arising from your use of, or inability to use, any software I publish — even if I was advised of the possibility of such damages. Where liability cannot be excluded, my total aggregate liability to you for all claims relating to a piece of software is limited to **USD 50**.",
            },
          ],
        },
        {
          id: "45-security-reports",
          number: "4.5",
          title: "Security reports",
          blocks: [
            {
              type: "paragraph",
              text: "If you find a vulnerability, report it privately to [fedxdofficial@gmail.com](mailto:fedxdofficial@gmail.com) rather than opening a public issue. Please do not test against other people's deployments or access data that is not yours. I will acknowledge your report.",
            },
          ],
        },
        {
          id: "46-trademarks",
          number: "4.6",
          title: "Trademarks",
          blocks: [
            {
              type: "paragraph",
              text: "Open-source licences grant rights to the code, not to my name, logo, or project marks. Do not use them in a way that suggests I endorse your product.",
            },
          ],
        },
      ],
    },
    {
      id: "5-freelance-and-contract-services",
      number: "5",
      title: "Freelance and contract services",
      audience: "Client",
      blocks: [
        {
          type: "paragraph",
          text: "This section is the operative agreement for paid work. Where a signed statement of work (SOW), proposal, or written email exchange between us conflicts with this section, **that document wins**.",
        },
      ],
      subsections: [
        {
          id: "51-engagement",
          number: "5.1",
          title: "Engagement",
          blocks: [
            {
              type: "paragraph",
              text: "Work begins when I accept your proposal or you accept my quotation. I may decline any engagement for any reason.",
            },
          ],
        },
        {
          id: "52-scope-and-change-control",
          number: "5.2",
          title: "Scope and change control",
          blocks: [
            {
              type: "list",
              items: [
                "The **scope, deliverables, timeline, and price** are set out in the proposal, quotation, or SOW.",
                "Work outside that scope is a **change request**. I will quote it before starting it. I am not obliged to begin change work before the original scope is complete, and unapproved change work may not be started at all.",
                "If a dependency is late or a requirement changes on your side, the timeline adjusts accordingly.",
              ],
            },
          ],
        },
        {
          id: "53-fees-and-payment",
          number: "5.3",
          title: "Fees and payment",
          blocks: [
            {
              type: "list",
              items: [
                "Fees are stated in the proposal and quoted in **USD** unless we agree otherwise. Payment may be made in USD or PKR at the rate agreed.",
                "**Timing.** A deposit of **30%** is due on acceptance for engagements under USD 1,000; **40%** on engagement, **30%** at a midpoint milestone, and **30%** on delivery for larger engagements. Smaller fixed-scope jobs may be invoiced in full on delivery.",
                "Invoices are payable within **7 days** of issue. Late payments accrue interest at **1.5% per month** or the maximum rate permitted by law, whichever is lower.",
                "**Currency, taxes, and fees.** You are responsible for any taxes, duties, withholding, or bank charges on your side, including conversion costs. Where I must withhold tax at source, I will do so lawfully and will provide the supporting documentation.",
                "**Expenses.** Pre-approved out-of-pocket expenses (hosting, API usage, third-party services, travel) are billed at cost and pre-approved in writing.",
              ],
            },
          ],
        },
        {
          id: "54-client-responsibilities",
          number: "5.4",
          title: "Client responsibilities",
          blocks: [
            {
              type: "paragraph",
              text: "I need these from you, or the timeline moves:",
            },
            {
              type: "list",
              items: [
                "access to the required systems, repositories, accounts, and environments;",
                "decisions and feedback within a reasonable window (I will state the response time I have assumed);",
                "content, copy, brand assets, and data — yours to supply and yours to have the right to supply;",
                "compliance with the terms of any third-party platform your project depends on.",
              ],
            },
          ],
        },
        {
          id: "55-acceptance-and-handover",
          number: "5.5",
          title: "Acceptance and handover",
          blocks: [
            {
              type: "paragraph",
              text: "Deliverables are deemed **accepted** when you confirm acceptance in writing, or **14 days** after delivery if you do not raise a specific, written objection. Minor cosmetic issues that do not materially affect the agreed purpose do not block acceptance. Handover includes the source code, build and deployment instructions, credentials or secrets transfer (securely), and any documentation agreed in the scope.",
            },
          ],
        },
        {
          id: "56-intellectual-property",
          number: "5.6",
          title: "Intellectual property",
          blocks: [
            {
              type: "list",
              items: [
                "**You own** the bespoke deliverables I create for you, on **full payment**. Until paid in full, I retain ownership and a non-exclusive licence to use those deliverables only for the purposes of this engagement and for my portfolio — **and I will not publish anything containing your confidential information without your written permission.**",
                "**I own** my pre-existing material, general know-how, tools, internal libraries, and anything reusable and non-client-specific that I develop while working. This does not include your specific deliverables.",
                "**Open-source dependencies** remain under their own licences, and I will identify any such dependency that is material to your use.",
                "**Third-party assets** (fonts, images, plugins, models, APIs) remain under their own terms; you are responsible for complying with those terms in commercial use.",
                "I may show non-confidential, non-identifying aspects of the work in my portfolio and on this site unless you object in writing.",
              ],
            },
          ],
        },
        {
          id: "57-confidentiality",
          number: "5.7",
          title: "Confidentiality",
          blocks: [
            {
              type: "paragraph",
              text: "I will keep your confidential information confidential, use it only for this engagement, and limit access to people who need it for that purpose. These obligations survive termination.",
            },
            {
              type: "paragraph",
              text: "My confidentiality obligations do not apply to information that is public through no fault of mine, already known to me without restriction, or independently developed without reference to your information.",
            },
            {
              type: "paragraph",
              text: "I will sign a mutual NDA on request.",
            },
          ],
        },
        {
          id: "58-third-party-services",
          number: "5.8",
          title: "Third-party services",
          blocks: [
            {
              type: "paragraph",
              text: "I may use third-party services (hosting, AI model providers, payment processors, registries, CDNs) to deliver your work. Where a service is paid, markup may be passed through at cost. **Each provider's own terms apply to you**, and where a provider's terms are material to your use of the deliverable, I will flag them.",
            },
          ],
        },
        {
          id: "59-warranties",
          number: "5.9",
          title: "Warranties",
          blocks: [
            {
              type: "list",
              items: [
                "I warrant that the bespoke deliverables I create for you will, to my knowledge, be my original work and will not knowingly infringe a third party's intellectual property.",
                "**I do not warrant** that the deliverables are error-free, fit for a particular purpose, or will produce a particular business result — unless the scope says so expressly.",
                "Open-source components are provided under their own licences and without warranty, as in [Section 4](#4-open-source-software).",
              ],
            },
          ],
        },
        {
          id: "510-indemnity",
          number: "5.10",
          title: "Indemnity",
          blocks: [
            {
              type: "list",
              items: [
                "**I** will defend you against a third-party claim that the bespoke deliverables infringe that party's intellectual property, and pay damages finally awarded or agreed in settlement — **provided** you notify me promptly, give me sole control of the defence, and allow me to modify or replace the offending item at my option.",
                "**You** will defend me against a claim arising from materials you supplied, your instructions, your use of the deliverables in breach of these terms, or your breach of a third-party platform's terms.",
              ],
            },
          ],
        },
        {
          id: "511-client-data-hosting-and-security",
          number: "5.11",
          title: "Client data, hosting, and security",
          blocks: [
            {
              type: "list",
              items: [
                "I process client data only to deliver the engagement, as set out in the [Privacy Policy](/privacy).",
                "**You** are the data controller for your own personal data and for the data you collect through what I build. You are responsible for having a lawful basis to collect it, for the notices you give, and for what your end users agree to.",
                "Where I host or operate production systems on your behalf, I will use reasonable security measures, restrict access to the minimum necessary, and remove access when the engagement ends.",
                "**I am not liable for indirect or consequential loss arising from a breach of security on infrastructure I do not control**, except where I caused it through negligence or wilful misconduct.",
              ],
            },
          ],
        },
        {
          id: "512-third-party-api-and-platform-terms",
          number: "5.12",
          title: "Third-party API and platform terms",
          blocks: [
            {
              type: "paragraph",
              text: "Some work depends on APIs and platforms — Google, Meta, WhatsApp Business, Stripe, TikTok, X, and others — that have their own terms, rate limits, and policies, sometimes prohibiting certain uses. **I build to those terms.** Where a requested use conflicts with a platform's terms, or is likely to get an account restricted or banned, I will tell you and recommend an alternative. I will not build spam, bulk unsolicited messaging, scraping that violates a platform's terms, or circumvention of rate limits.",
            },
          ],
        },
        {
          id: "513-termination",
          number: "5.13",
          title: "Termination",
          blocks: [
            {
              type: "list",
              items: [
                "Either of us may terminate for material breach that is not cured within **14 days** of written notice.",
                "You may terminate for convenience on **7 days' written notice**, paying for work completed to that point plus non-cancellable third-party commitments I have already made.",
                "On termination: I stop work, hand over everything completed and paid for, return your data and access, and remove my access to your systems.",
                "**I do not refund** for work already performed or for committed third-party costs. Where I terminate without cause, I will refund fees paid for work not yet started.",
              ],
            },
          ],
        },
        {
          id: "514-payment-and-non-payment",
          number: "5.14",
          title: "Payment and non-payment",
          blocks: [
            {
              type: "paragraph",
              text: "Unpaid invoices may lead to work being paused, then to termination for non-payment on 14 days' notice, and I may suspend any hosting, deployment, or support I am providing on your behalf. After termination for non-payment I will hand over completed, paid-for work and expect payment for work already performed.",
            },
          ],
        },
        {
          id: "515-limitation-of-liability",
          number: "5.15",
          title: "Limitation of liability",
          blocks: [
            {
              type: "paragraph",
              text: "Except for liability that cannot lawfully be limited (including death or personal injury caused by negligence, fraud, or fraudulent misrepresentation, and any liability a client agreement cannot exclude):",
            },
            {
              type: "list",
              items: [
                "I am not liable for indirect, incidental, special, consequential, or punitive damages, or for lost profits, revenue, goodwill, data, or business interruption, arising from the engagement or the deliverables.",
                "**Total aggregate liability is capped at the total fees you paid me under the relevant statement of work** in the 12 months before the event giving rise to the claim.",
              ],
            },
          ],
        },
        {
          id: "516-professional-advice-disclaimer",
          number: "5.16",
          title: "Professional advice disclaimer",
          blocks: [
            {
              type: "paragraph",
              text: "Nothing I provide is legal, financial, medical, tax, or investment advice. If your project touches regulated areas — payments, health data, education records, employment decisions — you are responsible for obtaining appropriate professional review and legal sign-off before launch.",
            },
          ],
        },
        {
          id: "517-independent-contractor",
          number: "5.17",
          title: "Independent contractor",
          blocks: [
            {
              type: "paragraph",
              text: "I am an independent contractor, not your employee, partner, or agent. I am not authorised to bind you, and I have no authority to make commitments on your behalf. I control my own working methods and hours, subject to the agreed scope and deadlines.",
            },
          ],
        },
        {
          id: "518-subcontractors",
          number: "5.18",
          title: "Subcontractors",
          blocks: [
            {
              type: "paragraph",
              text: "I may engage trusted subcontractors for specialist work. I remain responsible for their work and for their compliance with these terms and with confidentiality.",
            },
          ],
        },
        {
          id: "519-non-solicitation",
          number: "5.19",
          title: "Non-solicitation",
          blocks: [
            {
              type: "paragraph",
              text: "During an engagement and for **12 months** afterwards, you will not directly hire my subcontractors or my employees to do work that would compete with the services I provide you, and I will not do the same to you. This does not prevent general advertising, applications that you initiate without solicitation, or hiring via a third-party recruiter. I will not enforce this against you where it would breach applicable law.",
            },
          ],
        },
      ],
    },
    {
      id: "6-payments-refunds-and-chargebacks",
      number: "6",
      title: "Payments, refunds, and chargebacks",
      blocks: [
        {
          type: "list",
          items: [
            "Refunds are governed by [5.3](#53-fees-and-payment) and [5.13](#513-termination).",
            "Where a scope is cancelled before work starts, I refund any amount paid in excess of the work performed.",
            "Where I am at fault and cannot deliver an agreed deliverable, I will either deliver it or refund the fees for it.",
            'I do not offer chargeback-friendly "risk-free" terms on delivered work; a dispute is resolved under [Section 7](#7-dispute-resolution).',
          ],
        },
      ],
    },
    {
      id: "7-dispute-resolution",
      number: "7",
      title: "Dispute resolution",
      blocks: [
        {
          type: "paragraph",
          text: "**Try to fix it directly first.** Write to [fedxdofficial@gmail.com](mailto:fedxdofficial@gmail.com). I aim to respond to any query within **3 business days** and to resolve a genuine dispute within **30 days**. Most problems are a misunderstanding about scope, and those are usually resolved fastest with a short call.",
        },
        {
          type: "paragraph",
          text: "If a dispute survives that:",
        },
        {
          type: "list",
          ordered: true,
          items: [
            "Either party may escalate to mediation through a mutually agreed mediator. We split the mediator's cost equally.",
            "If mediation does not resolve it, the dispute is submitted to the **courts of Karachi, Sindh, Pakistan**, which have exclusive jurisdiction.",
          ],
        },
        {
          type: "paragraph",
          text: "**Nothing in this section limits your right to bring a claim in the courts of your own jurisdiction where you are a consumer and local law gives you that right.**",
        },
        {
          type: "paragraph",
          text: "I would much rather fix a problem than win an argument.",
        },
      ],
    },
    {
      id: "8-force-majeure",
      number: "8",
      title: "Force majeure",
      blocks: [
        {
          type: "paragraph",
          text: "Neither of us is liable for failure to perform caused by events outside reasonable control — natural disasters, war, civil unrest, epidemic, government action, internet or power failure, or third-party platform outages. Affected obligations are suspended, and either party may terminate if the event continues for more than 60 days. I will tell you promptly if something outside my control affects your timeline.",
        },
      ],
    },
    {
      id: "9-notices",
      number: "9",
      title: "Notices",
      blocks: [
        {
          type: "paragraph",
          text: "Notices under these terms are effective when sent by email to the addresses the parties use in correspondence, with a read receipt requested for anything time-critical. Either party may update their notice address by email.",
        },
      ],
    },
    {
      id: "10-changes-to-these-terms",
      number: "10",
      title: "Changes to these terms",
      blocks: [
        {
          type: "paragraph",
          text: "I may update these terms. The version in effect is the one published on this site with the date at the top. For an **ongoing engagement**, changes apply only to work not yet started, unless the change is required by law or is necessary to protect a party, in which case it applies immediately to the extent required.",
        },
        {
          type: "paragraph",
          text: "Material changes affecting an active client are notified by email.",
        },
      ],
    },
    {
      id: "11-general",
      number: "11",
      title: "General",
      blocks: [
        {
          type: "list",
          items: [
            "**Entire agreement.** These terms and the relevant proposal, quotation, or SOW are the whole agreement between us on their subject matter.",
            "**Severability.** If a provision is unenforceable, the rest stays in force.",
            "**No waiver.** A failure to enforce a right is not a waiver of it.",
            "**Assignment.** You may not assign these terms without my written consent. I may assign them with an engagement, provided your protection is not reduced.",
            "**Third parties.** No one else has rights under these terms.",
            "**Headings.** Section headings are for readability only.",
            "**Language.** These terms are written in English, which is the controlling language.",
            "**Electronic signatures.** A typed name in an email or a signed PDF is treated as a valid signature.",
            "**Survival.** Sections that by their nature should survive termination do — including confidentiality, intellectual property, warranties, liability, and dispute resolution.",
          ],
        },
      ],
    },
    {
      id: "12-contact",
      number: "12",
      title: "Contact",
      blocks: [
        {
          type: "paragraph",
          text: "**Kazim Abbas (FedxD)** — Karachi, Pakistan.",
        },
        {
          type: "list",
          items: [
            "Email: [fedxdofficial@gmail.com](mailto:fedxdofficial@gmail.com)",
            "GitHub: [github.com/KazimFedxD](https://github.com/KazimFedxD)",
            "LinkedIn: [linkedin.com/in/kazim-abbas-60b1b5257](https://www.linkedin.com/in/kazim-abbas-60b1b5257)",
          ],
        },
      ],
    },
  ],
  relatedDoc: {
    label: "Privacy Policy",
    href: "/privacy",
    appTab: "privacy",
  },
}
