import type { LegalDocumentData } from "./legal-types"

export const PRIVACY_POLICY: LegalDocumentData = {
  slug: "privacy",
  title: "Privacy Policy",
  shortTitle: "Privacy Policy",
  subtitle:
    "What happens to information about you across fedxd.net, my Google Workspace tooling, freelance engagements, and open-source software.",
  lastUpdated: "14 December 2026",
  effectiveDate: "14 December 2026",
  intro: [
    "This policy describes what happens to information about you across everything I publish and run under **Kazim Abbas / FedxD**:",
  ],
  overviewTable: {
    headers: ["What", "Where", "Covered here"],
    rows: [
      [
        "Personal website & portfolio",
        "`fedxd.net` (also mirrored at `kazimfedxd.github.io`)",
        "Yes — [Section 3](#3-the-website)",
      ],
      [
        'Google Workspace tooling and its OAuth app ("gog")',
        "Local CLI + Google APIs",
        "Yes — [Section 4](#4-the-google-workspace-tooling-gog)",
      ],
      [
        "Freelance & consulting engagements",
        "Client projects",
        "Yes — [Section 5](#5-freelance-and-consulting-engagements)",
      ],
      [
        "Open-source software and hosted demos",
        "GitHub + hosted apps",
        "Yes — [Section 6](#6-open-source-software-and-hosted-demos)",
      ],
    ],
  },
  sections: [
    {
      id: "1-plain-english-summary",
      number: "1",
      title: "Plain-English summary",
      blocks: [
        {
          type: "list",
          items: [
            "I do not sell, rent, or trade your data. Ever.",
            "This website has **no analytics, no advertising pixels, and no marketing trackers**. It sets no cookies that require a consent banner.",
            "If you email me or use the contact form, I keep your message so I can reply to you.",
            "If you hire me for freelance work, your project data is used only to deliver your project.",
            "The Google Workspace tool I use talks to Google with an OAuth token that lives on my own machine. It is not shared with anyone.",
            "Open-source projects are public by design — the *code* is not private information, but the *data you put into a running instance* is handled by whoever operates that instance.",
          ],
        },
      ],
    },
    {
      id: "2-who-runs-this-and-how-to-reach-me",
      number: "2",
      title: "Who runs this, and how to reach me",
      blocks: [
        {
          type: "paragraph",
          text: "This website and the services described here are operated by **Kazim Abbas** (online as *FedxD*), a software developer based in **Karachi, Pakistan**.",
        },
        {
          type: "list",
          items: [
            "**Email:** [fedxdofficial@gmail.com](mailto:fedxdofficial@gmail.com)",
            "**GitHub:** [github.com/KazimFedxD](https://github.com/KazimFedxD)",
            "**LinkedIn:** [linkedin.com/in/kazim-abbas-60b1b5257](https://www.linkedin.com/in/kazim-abbas-60b1b5257)",
          ],
        },
        {
          type: "paragraph",
          text: "I am the data controller for the website, my own tooling, and the relationships described in this policy. For client engagements, the controller for client data is the agreement between us — see [Section 5](#5-freelance-and-consulting-engagements).",
        },
        {
          type: "callout",
          title: "Developer note",
          text: "This policy was written by an individual developer, not by a law firm. It is designed to be an accurate description of what actually happens on these systems. It is not legal advice. If you need a policy reviewed for a regulated context, please have a lawyer review it.",
        },
      ],
    },
    {
      id: "3-the-website",
      number: "3",
      title: "The website",
      blocks: [
        {
          type: "paragraph",
          text: "**fedxd.net** is a static portfolio site. It is built with Next.js, exported to static files, published through GitHub Pages, and served through Cloudflare in front of that.",
        },
      ],
      subsections: [
        {
          id: "31-what-the-site-collects",
          number: "3.1",
          title: "What the site collects",
          blocks: [
            {
              type: "paragraph",
              text: "The site has **no user accounts, no login, no comments, and no analytics**. It does not need to know who you are.",
            },
            {
              type: "paragraph",
              text: "The only two ways it can receive anything from you are:",
            },
            { type: "subheading", text: "a) The contact form" },
            {
              type: "paragraph",
              text: "If you submit the contact form, the following is sent to my mail provider (**EmailJS**) and then delivered to my inbox:",
            },
            {
              type: "list",
              items: [
                "your name (as you typed it)",
                "your email address",
                "a subject line",
                "your message",
                "the timestamp shown on your device when you submitted",
              ],
            },
            {
              type: "paragraph",
              text: "A copy of the same message is also sent back to you as an automatic confirmation, from EmailJS. If you would rather not use the form, email me directly.",
            },
            { type: "subheading", text: "b) Normal web-server records" },
            {
              type: "paragraph",
              text: "Every request to the site — including yours — creates a log entry containing your IP address, the URL requested, your user agent, and the time. These records are created by Cloudflare (which sits in front of the site) and by the GitHub Pages CDN, and are used for security, abuse prevention, and debugging. They are not linked to any identity, and I do not attempt to build a profile of visitors from them.",
            },
          ],
        },
        {
          id: "32-cookies-and-local-storage",
          number: "3.2",
          title: "Cookies and local storage",
          blocks: [
            {
              type: "paragraph",
              text: "The site uses these **strictly functional** items. None of them track you across websites, none are shared with advertisers, and none require a consent banner:",
            },
            {
              type: "table",
              headers: ["Name", "Type", "Purpose", "Lifetime"],
              rows: [
                [
                  "`rm_cursor_color`",
                  "Cookie",
                  "Remembers your custom cursor colour",
                  "Up to 365 days",
                ],
                [
                  "`rm_cursor_style`",
                  "Cookie",
                  "Remembers your custom cursor style",
                  "Up to 365 days",
                ],
                [
                  "`rm_legacy_banner_dismissed`",
                  "Local storage",
                  "Remembers that you dismissed the notice about the old domain",
                  "Until you clear browser data",
                ],
              ],
            },
            {
              type: "paragraph",
              text: "I do not use Google Analytics, Facebook Pixel, Hotjar, Clarity, Plausible, Umami, or any advertising or cross-site tracking cookie.",
            },
          ],
        },
        {
          id: "33-third-parties-that-technically-receive-a-connection-from-your-browser",
          number: "3.3",
          title:
            "Third parties that technically receive a connection from your browser",
          blocks: [
            {
              type: "table",
              headers: ["Provider", "What it receives", "Why"],
              rows: [
                [
                  "**Cloudflare**",
                  "IP address, request metadata, TLS/connection data",
                  "DNS, CDN, and DDoS protection in front of the site",
                ],
                [
                  "**GitHub Pages**",
                  "IP address, request metadata",
                  "Serves the static site files",
                ],
                [
                  "**Google Fonts** (`fonts.googleapis.com`, `fonts.gstatic.com`)",
                  "IP address, user agent, referring page",
                  "Serves the Inter and JetBrains Mono fonts",
                ],
                [
                  "**EmailJS**",
                  "The contact form fields listed in [3.1](#31-what-the-site-collects)",
                  "Delivers your message to me and sends you a confirmation",
                ],
              ],
            },
          ],
        },
        {
          id: "34-server-side-calls-your-browser-never-sees",
          number: "3.4",
          title: "Server-side calls your browser never sees",
          blocks: [
            {
              type: "paragraph",
              text: "Some site features (GitHub repository counts, contribution activity, status checks, Spotify listening stats) are fetched **server-side** through my own `/api/*` routes. Your browser talks only to my server for these; I talk to GitHub, and to the public Spotify-stat endpoints, on your behalf. Those upstream services therefore see my requests, not yours. No credentials are exposed to your browser.",
            },
          ],
        },
        {
          id: "35-security-reports",
          number: "3.5",
          title: "Security reports",
          blocks: [
            {
              type: "paragraph",
              text: "The site uses a strict Content Security Policy. If your browser detects a violation, it sends a short report to my server, where it is written to my application logs. These reports are used only to fix the underlying problem.",
            },
          ],
        },
        {
          id: "36-crawlers-and-ai",
          number: "3.6",
          title: "Crawlers and AI",
          blocks: [
            {
              type: "paragraph",
              text: "I control which automated crawlers may access this site via `robots.txt`:",
            },
            {
              type: "list",
              items: [
                "**Search and AI-answer engines** (Googlebot, Bingbot, PerplexityBot, DuckAssistBot, OAI-SearchBot, and similar) are **allowed** — being found and quoted is the point of a public portfolio.",
                "**AI model training crawlers** (GPTBot, ClaudeBot, anthropic-ai, Google-Extended, CCBot, Applebot-Extended, ImagesiftBot, Diffbot, and similar) are **disallowed**. My writing is for people to read, not as raw training data.",
              ],
            },
            {
              type: "paragraph",
              text: "You can also read my site's content in machine-readable form at `/llms.txt` and `/llms-full.txt`.",
            },
          ],
        },
      ],
    },
    {
      id: "4-the-google-workspace-tooling-gog",
      number: "4",
      title: 'The Google Workspace tooling ("gog")',
      blocks: [
        {
          type: "paragraph",
          text: "I use an open-source command-line tool (`gog`) to work with Google Workspace — Calendar, Drive, Docs, Sheets, Tasks, Classroom, Meet, Photos, Forms, Analytics, and Search Console — and I use a Google Cloud project for that tool's OAuth credentials.",
        },
      ],
      subsections: [
        {
          id: "41-what-the-tool-can-reach",
          number: "4.1",
          title: "What the tool can reach",
          blocks: [
            {
              type: "paragraph",
              text: "The OAuth app requests only the scopes I need for that work:",
            },
            {
              type: "table",
              headers: ["Area", "Scopes requested"],
              rows: [
                ["Identity", "`openid`, `email`, `userinfo.email`"],
                ["Calendar", "`calendar`"],
                [
                  "Drive & Docs",
                  "`drive`, `documents`, `spreadsheets`, `presentations`, `forms.body`, `forms.responses.readonly`",
                ],
                ["Tasks", "`tasks`"],
                [
                  "Classroom",
                  "`classroom.courses`, `classroom.rosters`, `classroom.coursework.me`, `classroom.coursework.students`, `classroom.courseworkmaterials`, `classroom.announcements`, `classroom.guardianlinks.students`, `classroom.profile.emails`, `classroom.profile.photos`, `classroom.topics`",
                ],
                ["Photos", "`photoslibrary.readonly.appcreateddata`"],
                ["Analytics", "`analytics.readonly`"],
                ["Search Console", "`webmasters`"],
                [
                  "Meet",
                  "`meetings.space.created`, `meetings.space.readonly`, `meetings.space.settings`",
                ],
              ],
            },
            {
              type: "paragraph",
              text: "**Contacts and People are deliberately excluded.** The tool is configured so that it cannot read my address book, and I do not read it by another route.",
            },
          ],
        },
        {
          id: "42-where-that-data-goes",
          number: "4.2",
          title: "Where that data goes",
          blocks: [
            {
              type: "list",
              items: [
                "The OAuth **token is stored on my own machine** (in the operating system's credential store via the tool's keyring integration) and is refreshed automatically.",
                "The token is **never shared, sold, or transmitted to any third party** by me. It is used only to call Google's APIs on my behalf.",
                "Data read through these scopes stays inside Google's own services and my own machine. My **own** Google account data — my Calendar events, my Drive files, my Analytics data — is personal to me and is covered by Google's own privacy terms, not by a third-party policy I write.",
                "The tool does not read your Gmail, does not send email, and does not modify anything it reads.",
                "I can revoke the app at any time from my Google Account security settings, which kills the token immediately.",
              ],
            },
          ],
        },
        {
          id: "43-whose-google-data-is-involved",
          number: "4.3",
          title: "Whose Google data is involved",
          blocks: [
            {
              type: "paragraph",
              text: "**Mine.** The app is authorized against my Google account. I read my own Calendar, Drive, Classroom, and Search Console data to do my own work — for example, to check that this site is indexed correctly.",
            },
            {
              type: "paragraph",
              text: "**Yours, only if you ask me to.** If you hire me and want me to operate Google Workspace on your behalf (fixing your Calendar, organising your Drive, setting up Search Console on your domain), I do so under your account with your explicit instruction. In that case:",
            },
            {
              type: "list",
              items: [
                "the access is scoped to what the task requires;",
                "access is revoked when the engagement ends, or sooner on request;",
                "I never bulk-export, retain, or repurpose your content.",
              ],
            },
            {
              type: "paragraph",
              text: "Because the OAuth app is registered to *my* Google Cloud project, adding it to your Google account requires you to approve it — I cannot authorize myself into your account.",
            },
          ],
        },
      ],
    },
    {
      id: "5-freelance-and-consulting-engagements",
      number: "5",
      title: "Freelance and consulting engagements",
      blocks: [
        {
          type: "paragraph",
          text: "When you engage me for freelance, contract, or consulting work, I process your data to deliver that work.",
        },
      ],
      subsections: [
        {
          id: "51-what-i-collect",
          number: "5.1",
          title: "What I collect",
          blocks: [
            {
              type: "list",
              items: [
                "**Contact and identity details** — name, email, company, and the correspondence we have.",
                "**Project data** — everything you give me to build the thing: repositories, credentials, documents, design files, sample data, analytics properties, domain and DNS access.",
                "**Billing details** — for invoicing. I prefer bank transfer or card payment through a processor; I do not want a stored card number.",
                "**Technical data** — deployment logs, error traces, and configuration needed to run and support what I built.",
              ],
            },
          ],
        },
        {
          id: "52-how-i-use-it",
          number: "5.2",
          title: "How I use it",
          blocks: [
            {
              type: "paragraph",
              text: "Only to deliver, support, and invoice for the agreed work, plus anything you ask me to do with it. I do not use your data to train models, to build marketing lists, or to power anything for other clients.",
            },
          ],
        },
        {
          id: "53-how-i-protect-it",
          number: "5.3",
          title: "How I protect it",
          blocks: [
            {
              type: "list",
              items: [
                "**Confidentiality.** Client work is confidential. I will sign an NDA on request, and I will not reuse client code, branding, or data in other projects unless you permit it in writing.",
                "**No cross-client reuse.** Credentials, accounts, and datasets are kept strictly separate between engagements. I do not reuse one client's API key or production access for another client.",
                "**Least privilege.** Where possible I ask for scoped, read-only, or time-limited access rather than standing admin credentials.",
                "**No sale or transfer.** Client data is never sold. It is not shared with third parties except the infrastructure providers needed to do the work (hosting, email, payment processing), and only where necessary.",
                "**Secrets.** Keys, tokens, and passwords are stored in a secrets manager or environment configuration on the deployment host — never in source code, not in the repository, and not in the app bundle.",
              ],
            },
          ],
        },
        {
          id: "54-retention-and-deletion",
          number: "5.4",
          title: "Retention and deletion",
          blocks: [
            {
              type: "list",
              items: [
                "**Correspondence and invoices** — kept for the period required by applicable tax and accounting rules, then deleted.",
                "**Project data** — returned to you or deleted on request, and in any case deleted within 30 days of the end of the engagement. Backups roll off within 90 days.",
                "**Repository access** — removed when the engagement ends.",
              ],
            },
            {
              type: "paragraph",
              text: "I will confirm deletion in writing if you want it.",
            },
          ],
        },
      ],
    },
    {
      id: "6-open-source-software-and-hosted-demos",
      number: "6",
      title: "Open-source software and hosted demos",
      blocks: [
        {
          type: "paragraph",
          text: "Most of what I build is published as open source on GitHub.",
        },
      ],
      subsections: [
        {
          id: "61-the-code",
          number: "6.1",
          title: "The code",
          blocks: [
            {
              type: "paragraph",
              text: "Source code published on GitHub is **public by definition**. It is not personal information, and it is published deliberately so other people can use it. Where a repository contains data that should not be public (secrets, real user data, exports), it is excluded before publication.",
            },
          ],
        },
        {
          id: "62-hosted-versions-and-demos",
          number: "6.2",
          title: "Hosted versions and demos",
          blocks: [
            {
              type: "paragraph",
              text: "Some projects have a hosted instance so you can try them. A hosted instance may collect operational data — IP addresses, request logs, error reports, and whatever content you deliberately put into it.",
            },
            {
              type: "list",
              items: [
                "**Your content** stays in the instance for as long as you keep it there, and is deleted when you ask or when the instance is reset.",
                "**Operational logs** are kept briefly for debugging and abuse prevention.",
                "**No advertising trackers.** Open-source tools do not carry ad networks, and I do not add telemetry that profiles users.",
                "Where a project needs a third-party API (a payment provider, an AI model provider, a mapping service), **that provider's own privacy policy applies** to the data it receives, and I say so in the project's documentation.",
              ],
            },
          ],
        },
        {
          id: "63-security-reports",
          number: "6.3",
          title: "Security reports",
          blocks: [
            {
              type: "paragraph",
              text: "If you find a vulnerability in something I have built, please report it privately to [fedxdofficial@gmail.com](mailto:fedxdofficial@gmail.com) rather than opening a public issue. I will acknowledge your report and work with you on a fix. Please do not test against other people's deployments or access data that is not yours.",
            },
          ],
        },
      ],
    },
    {
      id: "7-how-i-use-information-summary",
      number: "7",
      title: "How I use information (summary)",
      blocks: [
        {
          type: "table",
          headers: ["Purpose", "Legal basis / reason"],
          rows: [
            [
              "Replying to your email or contact-form message",
              "Legitimate interest — my own business correspondence",
            ],
            [
              "Delivering and supporting freelance work",
              "Performance of a contract; legitimate interest",
            ],
            [
              "Operating and securing the website",
              "Legitimate interest — running a public website",
            ],
            [
              "Improving the site and my tools",
              "Legitimate interest — my own work product",
            ],
            [
              "Meeting legal, tax, and accounting obligations",
              "Legal obligation",
            ],
            [
              "Any marketing email",
              "Only if you asked for it; every message has a one-click unsubscribe",
            ],
          ],
        },
        {
          type: "paragraph",
          text: "I do not do behavioural advertising, cross-context behavioural advertising, or profiling for automated decision-making.",
        },
      ],
    },
    {
      id: "8-sharing",
      number: "8",
      title: "Sharing",
      blocks: [
        {
          type: "paragraph",
          text: "I share information only with:",
        },
        {
          type: "list",
          items: [
            "**Service providers** that host or deliver something for me — Cloudflare, GitHub, EmailJS, Google, my email provider, my payment processor, and whatever hosting a given client project needs. Each is bound by its own privacy terms.",
            "**Professional advisers** (e.g. an accountant) where necessary.",
            "**Authorities**, where I am legally required to comply.",
            "**A successor**, if this work is transferred — with notice to you.",
          ],
        },
        {
          type: "paragraph",
          text: "**Not** with advertisers, data brokers, or anyone selling mailing lists.",
        },
      ],
    },
    {
      id: "9-international-transfers",
      number: "9",
      title: "International transfers",
      blocks: [
        {
          type: "paragraph",
          text: "I am based in Pakistan. Some of the providers above (Cloudflare, GitHub, Google, EmailJS, Vercel) process data in the United States, the European Economic Area, or other jurisdictions. If that concerns you, tell me and I will tell you which provider sits in which region for your specific request — and for client projects I can, where practical, keep the stack in a region you choose.",
        },
      ],
    },
    {
      id: "10-your-rights",
      number: "10",
      title: "Your rights",
      blocks: [
        {
          type: "paragraph",
          text: "Depending on where you live, you may have rights to access, correct, delete, restrict, or export your personal data, and to object to certain processing.",
        },
        {
          type: "list",
          items: [
            "If you are in the **EEA, UK, or Switzerland**, you have rights under the GDPR and the UK GDPR.",
            "If you are in **California**, you have rights under the CCPA/CPRA.",
            "If you are in **Pakistan**, the relevant data-protection legislation is still being finalised; I will still honour reasonable access and deletion requests.",
          ],
        },
        {
          type: "paragraph",
          text: '**How to exercise them:** email [fedxdofficial@gmail.com](mailto:fedxdofficial@gmail.com) with the subject "Data request". I aim to respond within 30 days. I do not require you to prove your identity beyond what is reasonable, and I will not charge for a request.',
        },
        {
          type: "paragraph",
          text: "If you are unhappy with my response, you can complain to your local data protection authority.",
        },
      ],
    },
    {
      id: "11-security",
      number: "11",
      title: "Security",
      blocks: [
        {
          type: "paragraph",
          text: "I use industry-standard measures appropriate to a one-person operation:",
        },
        {
          type: "list",
          items: [
            "HTTPS with HSTS and a strict Content Security Policy on all sites",
            "Secrets kept in environment configuration or a secrets manager, never in source control",
            "Password manager for my own credentials, with unique generated passwords",
            "Two-factor authentication on GitHub, Google, and other accounts",
            "Least-privilege access, and access removed when it is no longer needed",
            "No production database exposed to the public internet",
          ],
        },
        {
          type: "paragraph",
          text: "No system is perfectly secure. If a breach affects your information, I will tell you and the affected users as required by law, and describe what was involved.",
        },
      ],
    },
    {
      id: "12-children",
      number: "12",
      title: "Children",
      blocks: [
        {
          type: "paragraph",
          text: "This site and my services are not directed at children under 13 (or the applicable minimum age in your country). I do not knowingly collect personal information from children. If you believe a child has sent me personal information, email me and I will delete it.",
        },
      ],
    },
    {
      id: "13-changes-to-this-policy",
      number: "13",
      title: "Changes to this policy",
      blocks: [
        {
          type: "paragraph",
          text: "If this policy changes materially, I will update the date at the top and, for significant changes, note the change on the site's updates page or contact you directly if the change affects an active client engagement.",
        },
      ],
    },
    {
      id: "14-contact",
      number: "14",
      title: "Contact",
      blocks: [
        {
          type: "paragraph",
          text: "**Kazim Abbas (FedxD)** — Based in Karachi, Pakistan.",
        },
        {
          type: "list",
          items: [
            "Email: [fedxdofficial@gmail.com](mailto:fedxdofficial@gmail.com)",
            "GitHub: [github.com/KazimFedxD](https://github.com/KazimFedxD)",
          ],
        },
        {
          type: "paragraph",
          text: "If you are in the EEA/UK and I have not resolved your complaint, you can also lodge a complaint with your national supervisory authority.",
        },
      ],
    },
  ],
  relatedDoc: {
    label: "Terms of Service",
    href: "/tos",
    appTab: "tos",
  },
}
