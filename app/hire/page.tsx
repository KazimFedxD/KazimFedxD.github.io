import type { Metadata } from "next"
import Link from "next/link"
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Clock,
  Code2,
  Download,
  Globe,
  HelpCircle,
  Mail,
  MapPin,
  Server,
  Sparkles,
  Terminal,
  Trophy,
} from "lucide-react"
import { PageShell, Breadcrumbs } from "@/components/seo/page-shell"
import { OsPromoBanner, PageHero, SectionHeading } from "@/components/seo/seo-ui"
import { JsonLd, breadcrumbsSchema, faqPageSchema, personSchema } from "@/lib/portfolio/json-ld"
import { buildPageMetadata } from "@/lib/portfolio/metadata"
import { getContact } from "@/lib/portfolio/content"
import { getIdentity } from "@/lib/portfolio/identity"

export const metadata: Metadata = buildPageMetadata({
  title: "Hire — Python, Django & AI Engineer",
  description:
    "Hire Kazim Abbas (FedxD) for remote backend and applied-AI engineering. Python, Django, PostgreSQL, WebSockets, Deepgram/Groq voice AI, and Linux tooling.",
  canonicalPath: "/hire",
  ogType: "website",
  ogImage: "/og/hire.png",
  ogImageAlt: "Hire Kazim Abbas (FedxD) — Python, Django, and Applied-AI Engineer",
  keywords: [
    "Hire Kazim Abbas",
    "Hire Django developer",
    "Python backend engineer remote",
    "Applied AI engineer Karachi",
    "Freelance Django developer",
    "FedxD",
  ],
})

interface Deliverable {
  title: string
  problem: string
  deliverable: string
  stack: string[]
}

const DELIVERABLES: Deliverable[] = [
  {
    title: "Production Django & DRF Backends",
    problem: "Teams need clean, maintainable REST APIs with reliable authentication, relational modeling, and background processing instead of fragile prototypes.",
    deliverable:
      "Containerized Django / Django REST Framework services backed by PostgreSQL, JWT httpOnly refresh flows, Redis caching, Celery async task queues, and Nginx reverse proxies.",
    stack: ["Python", "Django 5.2", "DRF", "PostgreSQL", "Redis", "Celery", "Docker"],
  },
  {
    title: "Real-Time Voice & Applied-AI Pipelines",
    problem: "Voice and LLM features often stall in request-response HTTP loops with unacceptable latency or brittle state handling.",
    deliverable:
      "Low-latency WebSocket architectures using Django Channels, Deepgram Nova-3 STT, Groq / Anthropic / OpenAI tool calling, and ElevenLabs TTS with structured evaluation and fallback paths.",
    stack: ["Django Channels", "WebSockets", "Deepgram", "Groq", "ElevenLabs", "Anthropic API"],
  },
  {
    title: "Full-Stack React + Django MVPs",
    problem: "Founders and technical teams need an end-to-end product shipped cleanly from database schema through responsive frontend UI and deployment.",
    deliverable:
      "Typed React 19 / TypeScript frontends paired with documented Django APIs, Docker Compose stacks, environment configs, and CI-ready repositories.",
    stack: ["React 19", "TypeScript", "Tailwind CSS", "Django", "Docker Compose", "Nginx"],
  },
  {
    title: "Python Libraries, Parsers & Linux Tooling",
    problem: "Internal workflows, data formats, Discord communities, and Linux desktop environments often lack dependable custom automation.",
    deliverable:
      "Zero-bloat Python packages (PyPI-ready), custom lexers/parsers, async Discord.py bots with SQLite/PostgreSQL persistence, and PySide6 / Wayland / PipeWire daemons.",
    stack: ["Python 3.10+", "PySide6", "Wayland / PipeWire", "Discord.py", "SQLite", "Bash"],
  },
]

const ENGAGEMENT_MODELS = [
  {
    name: "Remote Backend / Full-Stack Role",
    fit: "Part-time or flexible remote engineering roles alongside BSe Software Engineering coursework at Bahria University Karachi Campus.",
    cadence: "Async-first communication, clear PRs, written architecture notes, and overlap with EU/MENA/APAC hours.",
  },
  {
    name: "Freelance & Fixed-Scope Builds",
    fit: "MVPs, Django API backends, AI/voice integrations, Discord bots, or Python automation packages with clearly defined milestones.",
    cadence: "Scoped upfront with written deliverables, milestone demos, clean source handover, and deployment documentation.",
  },
  {
    name: "Contract Engineering & Technical Audits",
    fit: "Debugging Django/Celery/WebSocket bottlenecks, containerizing legacy Python services, or building clean static/SEO layers.",
    cadence: "Focused sprint engagement with reproducible benchmarks, concise changelogs, and zero vendor lock-in.",
  },
]

// Shared verbatim between visible HTML and FAQPage JSON-LD for strict schema-to-page parity.
const HIRE_FAQS = [
  {
    question: "Is Kazim Abbas (FedxD) currently available for hire?",
    answer:
      "Yes. Kazim Abbas (FedxD) is currently open to remote backend engineering roles, applied-AI contracts, and scoped freelance projects. He is based in Karachi, Pakistan (PKT, UTC+5) and typically replies to inquiries within 24 to 48 hours.",
  },
  {
    question: "What backend and AI technologies does Kazim Abbas specialize in?",
    answer:
      "His primary stack is Python, Django, Django REST Framework, Django Channels (WebSockets), PostgreSQL, Redis, Celery, Docker, and Nginx. For applied AI and voice systems, he works with Deepgram Nova-3 speech-to-text, Groq, Anthropic, and OpenAI LLM APIs, and ElevenLabs text-to-speech, alongside React 19, TypeScript, and Linux desktop tooling (PySide6, Wayland, PipeWire).",
  },
  {
    question: "What verifiable projects demonstrate his production engineering work?",
    answer:
      "Flagship verifiable builds include TeachBack (Best Use of AI at AI Preneur '26, a voice-first Django Channels and Deepgram/Groq/ElevenLabs platform), Skyntel (2nd Place at NASA Space Apps Challenge Karachi 2025), FedxD Data Container (FxDC, published live on PyPI with 0.043ms average parse latency), Full-Stack Template (7-service Dockerized Django + React stack), and VoiceMatter (a Wayland/PipeWire Linux voice dictation daemon).",
  },
  {
    question: "What timezone does he work in and can he collaborate with international teams?",
    answer:
      "Kazim works from Karachi, Pakistan (PKT, UTC+5). That provides natural same-day overlap with European, UK, Middle East, and Asia-Pacific teams, plus structured async handoffs via GitHub PRs, Linear/Jira issues, and written RFCs for US timezones.",
  },
  {
    question: "How does a freelance or contract engagement with Kazim Abbas work?",
    answer:
      "Engagements start with a short written scope covering goals, architecture, deliverables, and timeline. Work is delivered incrementally via clean Git commits and Dockerized environments so you can run and test every milestone directly, followed by full repository handover and setup documentation.",
  },
  {
    question: "Can Kazim Abbas build both the backend API and the frontend interface?",
    answer:
      "Yes. While his primary focus is backend architecture and applied-AI systems in Python and Django, he routinely ships complete full-stack applications using React 19, Next.js, TypeScript, and Tailwind CSS — including this dual-surface Next.js 16 portfolio and the React + Django frontends for TeachBack, FinCore, and Full-Stack Template.",
  },
  {
    question: "How can I reach Kazim Abbas to discuss a role or project?",
    answer:
      "You can email fedxdofficial@gmail.com or kazim@fedxd.net directly, connect on LinkedIn (linkedin.com/in/kazim-abbas-60b1b5257), review code on GitHub (github.com/KazimFedxD), or download the current PDF resume at fedxd.net/resume.pdf.",
  },
]

export default function HirePage() {
  const identity = getIdentity()
  const contact = getContact()

  const breadcrumbs = breadcrumbsSchema([
    { name: "Home", path: "/" },
    { name: "Hire", path: "/hire" },
  ])
  const faqSchema = faqPageSchema({
    urlPath: "/hire",
    name: "Hiring Kazim Abbas (FedxD) — Frequently Asked Questions",
    faqs: HIRE_FAQS,
  })

  return (
    <PageShell activePath="/hire">
      <JsonLd schema={breadcrumbs} />
      <JsonLd schema={personSchema()} />
      <JsonLd schema={faqSchema} />

      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Hire" }]} />

      <PageHero
        eyebrow="Open for Remote & Freelance Work"
        eyebrowIcon={<Briefcase className="h-3.5 w-3.5" aria-hidden />}
        statusBadge={`Available · ${identity.location.city}, Pakistan (${identity.location.timezone})`}
        title="Hire Kazim Abbas (FedxD)"
        subtitle="Backend & Applied-AI Engineer · Python, Django, PostgreSQL, Voice AI & Linux Tooling"
      >
        {/* 40-60 word direct answer immediately under H1 */}
        <div className="seo-glass rounded-2xl border-l-2 border-l-emerald-400 p-5 sm:p-6">
          <p className="text-[15.5px] leading-7 text-[#f2edff]">
            Yes — <strong className="seo-strong">Kazim Abbas (FedxD)</strong> is open to remote backend
            engineering roles and freelance backend or applied-AI projects. Based in Karachi, Pakistan (PKT,
            UTC+5), he builds production Python, Django, PostgreSQL, WebSocket, and voice-AI systems, with
            verified hackathon wins (AI Preneur &apos;26, NASA Space Apps &apos;25) and 24–48 hour response times.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <a
              href="mailto:fedxdofficial@gmail.com?subject=Hiring%20Inquiry%20%E2%80%94%20fedxd.net"
              className="group inline-flex items-center gap-2 rounded-xl border border-emerald-400/45 bg-emerald-400/15 px-4 py-2.5 font-mono text-xs font-semibold text-emerald-200 transition hover:border-emerald-300/70 hover:bg-emerald-400/25"
            >
              <Mail className="h-4 w-4" aria-hidden />
              <span>Email fedxdofficial@gmail.com</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </a>
            <a
              href="/resume.pdf"
              className="inline-flex items-center gap-2 rounded-xl border border-violet-300/30 bg-violet-500/15 px-4 py-2.5 font-mono text-xs font-semibold text-[#f7f5ff] transition hover:border-violet-300/60 hover:bg-violet-500/25"
            >
              <Download className="h-4 w-4 text-violet-300" aria-hidden />
              <span>Download Resume (PDF)</span>
            </a>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-xl border border-violet-300/20 bg-[#151026]/85 px-4 py-2.5 font-mono text-xs font-semibold text-[#d5cde8] transition hover:border-violet-300/45 hover:text-white"
            >
              <span>All Contact Channels</span>
            </Link>
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="seo-glass rounded-xl p-4">
            <dt className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#9e94be]">
              <MapPin className="h-3.5 w-3.5 text-emerald-400" aria-hidden />
              <span>Location</span>
            </dt>
            <dd className="mt-1.5 font-mono text-sm font-bold text-[#f7f5ff]">Karachi, Pakistan</dd>
          </div>
          <div className="seo-glass rounded-xl p-4">
            <dt className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#9e94be]">
              <Globe className="h-3.5 w-3.5 text-violet-300" aria-hidden />
              <span>Timezone</span>
            </dt>
            <dd className="mt-1.5 font-mono text-sm font-bold text-[#f7f5ff]">PKT (UTC+5)</dd>
          </div>
          <div className="seo-glass rounded-xl p-4">
            <dt className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#9e94be]">
              <Clock className="h-3.5 w-3.5 text-emerald-400" aria-hidden />
              <span>Response Time</span>
            </dt>
            <dd className="mt-1.5 font-mono text-sm font-bold text-emerald-300">{contact.responseTime}</dd>
          </div>
          <div className="seo-glass rounded-xl p-4">
            <dt className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#9e94be]">
              <Briefcase className="h-3.5 w-3.5 text-violet-300" aria-hidden />
              <span>Work Mode</span>
            </dt>
            <dd className="mt-1.5 font-mono text-sm font-bold text-[#f7f5ff]">Remote / Freelance</dd>
          </div>
        </dl>
      </PageHero>

      {/* Problems Solved & Concrete Deliverables */}
      <section aria-labelledby="deliverables-heading" className="seo-fade-up seo-delay-1">
        <SectionHeading
          id="deliverables-heading"
          eyebrow="Scope & Deliverables"
          icon={<Server className="h-3.5 w-3.5 text-emerald-400" aria-hidden />}
          title="Problems Solved & Concrete Deliverables"
          subtitle="Focused backend, AI-pipeline, and Linux engineering work grounded in systems already shipped in production."
          action={{ href: "/skills", label: "View full skills inventory" }}
        />

        <div className="grid gap-5 md:grid-cols-2">
          {DELIVERABLES.map((item) => (
            <article key={item.title} className="seo-glass seo-glass-hover flex flex-col rounded-2xl p-6">
              <h3 className="text-lg font-bold tracking-tight text-[#f7f5ff]">{item.title}</h3>
              <p className="mt-3 text-xs font-mono uppercase tracking-wider text-rose-300">Problem</p>
              <p className="mt-1 text-sm leading-6 text-[#c9c0e4]">{item.problem}</p>
              <p className="mt-4 text-xs font-mono uppercase tracking-wider text-emerald-300">Deliverable</p>
              <p className="mt-1 flex-1 text-sm leading-6 text-[#e6e1f6]">{item.deliverable}</p>
              <div className="mt-4 flex flex-wrap gap-1.5 border-t border-violet-300/12 pt-4">
                {item.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md border border-violet-300/15 bg-[#120d22]/90 px-2 py-0.5 font-mono text-[11px] text-[#c0b6da]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Engagement Process */}
      <section aria-labelledby="engagement-heading" className="mt-16">
        <SectionHeading
          id="engagement-heading"
          eyebrow="How We Work"
          icon={<Code2 className="h-3.5 w-3.5 text-violet-300" aria-hidden />}
          title="Engagement Models & Process"
          subtitle="Structured around clear written specifications, reproducible Docker environments, and clean Git history."
        />

        <div className="grid gap-4 md:grid-cols-3">
          {ENGAGEMENT_MODELS.map((model, idx) => (
            <article key={model.name} className="seo-glass rounded-2xl p-5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-400/30 bg-emerald-400/10 font-mono text-xs font-bold text-emerald-300">
                0{idx + 1}
              </span>
              <h3 className="mt-3 text-base font-bold text-[#f7f5ff]">{model.name}</h3>
              <p className="mt-2 text-sm leading-6 text-[#d5cde8]">{model.fit}</p>
              <p className="mt-3 border-t border-violet-300/12 pt-3 text-xs leading-5 text-[#a49bc4]">
                {model.cadence}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Selected Proof */}
      <section aria-labelledby="proof-heading" className="mt-16">
        <SectionHeading
          id="proof-heading"
          eyebrow="Verified Track Record"
          icon={<Trophy className="h-3.5 w-3.5 text-amber-300" aria-hidden />}
          title="Proof of Execution"
          subtitle="Review live repositories, architecture breakdowns, and competition results before reaching out."
          action={{ href: "/projects", label: "Browse all 13 projects" }}
        />

        <div className="grid gap-4 sm:grid-cols-3">
          <Link
            href="/projects/teachback"
            className="seo-glass seo-glass-hover flex flex-col justify-between rounded-2xl p-5"
          >
            <div>
              <span className="font-mono text-[11px] font-semibold text-amber-300">Best Use of AI · AI Preneur &apos;26</span>
              <h3 className="mt-2 text-lg font-bold text-[#f7f5ff]">TeachBack</h3>
              <p className="mt-1.5 text-sm leading-6 text-[#d5cde8]">
                Voice-first AI learning platform built on Django 5.2, Django Channels WebSockets, Deepgram, Groq, and ElevenLabs.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 font-mono text-xs font-semibold text-emerald-300">
              <span>Inspect TeachBack case study</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </span>
          </Link>

          <Link
            href="/projects/fedxd-data-container-fxdc"
            className="seo-glass seo-glass-hover flex flex-col justify-between rounded-2xl p-5"
          >
            <div>
              <span className="font-mono text-[11px] font-semibold text-emerald-300">Live on PyPI · 0.043ms Parse</span>
              <h3 className="mt-2 text-lg font-bold text-[#f7f5ff]">FedxD Data Container (FxDC)</h3>
              <p className="mt-1.5 text-sm leading-6 text-[#d5cde8]">
                Zero-dependency Python lexer, recursive-descent parser, and type-safe object serializer with 23,528 parses/sec.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 font-mono text-xs font-semibold text-emerald-300">
              <span>Inspect FxDC case study</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </span>
          </Link>

          <Link
            href="/projects/skyntel"
            className="seo-glass seo-glass-hover flex flex-col justify-between rounded-2xl p-5"
          >
            <div>
              <span className="font-mono text-[11px] font-semibold text-amber-300">2nd Place · NASA Space Apps &apos;25</span>
              <h3 className="mt-2 text-lg font-bold text-[#f7f5ff]">Skyntel</h3>
              <p className="mt-1.5 text-sm leading-6 text-[#d5cde8]">
                AI weather query and community alert backend powered by Django REST Framework, Celery, Redis, Docker, and Groq AI.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 font-mono text-xs font-semibold text-emerald-300">
              <span>Inspect Skyntel case study</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </span>
          </Link>
        </div>
      </section>

      {/* FAQ Section (100% verbatim match with FAQPage JSON-LD) */}
      <section aria-labelledby="hire-faq-heading" className="mt-16">
        <SectionHeading
          id="hire-faq-heading"
          eyebrow="Questions & Answers"
          icon={<HelpCircle className="h-3.5 w-3.5 text-emerald-400" aria-hidden />}
          title="Frequently Asked Questions"
          subtitle="Direct answers on availability, stack, timezone, and engagement workflow."
        />

        <dl className="space-y-4">
          {HIRE_FAQS.map((faq) => (
            <div key={faq.question} className="seo-glass rounded-2xl p-6">
              <dt className="flex items-start gap-2.5 text-base font-bold text-[#f7f5ff]">
                <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-400" aria-hidden />
                <span>{faq.question}</span>
              </dt>
              <dd className="mt-2.5 pl-6 text-[15px] leading-7 text-[#d5cde8]">{faq.answer}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Direct Contact Strip */}
      <section
        aria-labelledby="hire-cta-heading"
        className="seo-glass mt-16 flex flex-col justify-between gap-4 rounded-2xl border-emerald-400/25 p-6 sm:flex-row sm:items-center sm:p-7"
      >
        <div>
          <div className="mb-1 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-emerald-300">
            <Sparkles className="h-3.5 w-3.5" aria-hidden />
            <span>Start a Conversation</span>
          </div>
          <h2 id="hire-cta-heading" className="text-xl font-bold tracking-tight text-[#f7f5ff]">
            Have a backend system or AI pipeline to build?
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-[#d5cde8]">
            Send a brief description of your stack, timeline, and goals. You will get a direct, honest technical response within 24–48 hours.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/contact"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-emerald-400/45 bg-emerald-400/15 px-4 py-2.5 font-mono text-xs font-semibold text-emerald-200 transition hover:border-emerald-300/70 hover:bg-emerald-400/25"
          >
            <Terminal className="h-3.5 w-3.5" aria-hidden />
            <span>Contact Details</span>
          </Link>
          <Link
            href="/blog"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-violet-300/25 bg-violet-500/12 px-4 py-2.5 font-mono text-xs font-semibold text-violet-200 transition hover:border-violet-300/50"
          >
            <span>Read Engineering Blog</span>
          </Link>
        </div>
      </section>

      <OsPromoBanner
        hintCommand="hire"
        description="You can also view the Hire Me window, technical toolkit, and live EmailJS contact form inside the interactive FX-01 Desktop."
      />
    </PageShell>
  )
}
