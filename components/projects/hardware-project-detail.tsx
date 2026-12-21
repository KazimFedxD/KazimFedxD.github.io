import Link from "next/link"
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CircuitBoard,
  Cpu,
  Gauge,
  GitBranch,
  HelpCircle,
  Layers,
  Monitor,
  Network,
  Radio,
  Rocket,
  ShieldCheck,
  Terminal,
  User,
  Wrench,
  Zap,
} from "lucide-react"
import { PageShell, Breadcrumbs } from "@/components/seo/page-shell"
import { OsPromoBanner, SectionHeading } from "@/components/seo/seo-ui"
import {
  SoftwareProjectDetail,
  type ProjectDetailViewProps,
} from "@/components/projects/software-project-detail"
import { JsonLd, breadcrumbsSchema, projectSchema } from "@/lib/portfolio/json-ld"

/**
 * Hardware project detail view (`projectType === "hardware"`).
 *
 * Renders a purpose-built hardware engineering case study whenever the project
 * supplies a `hardwareDetail` bundle (Overview & Problem, End-to-End System
 * Architecture, BOM & Pinout Map + Circuit Spotlight, Embedded Firmware vs.
 * Edge-AI Host split, Engineering Challenges & Signal Integrity Decisions, and
 * Future Roadmap). Falls back gracefully to `SoftwareProjectDetail` if a
 * hardware entry has not yet authored a `hardwareDetail` bundle.
 */
export function HardwareProjectDetail(props: ProjectDetailViewProps) {
  const { project, presentation, datePublished, dateModified, siblingPool, totalProjectsCount } = props
  const hw = project.hardwareDetail

  if (!hw) {
    return <SoftwareProjectDetail {...props} />
  }

  const { theme } = presentation

  const schema = projectSchema(project, {
    liveDemo: presentation.liveDemo,
    datePublished,
    dateModified,
  })
  const breadcrumbs = breadcrumbsSchema([
    { name: "Home", path: "/" },
    { name: "Projects", path: "/projects" },
    { name: project.title, path: `/projects/${project.slug}` },
  ])

  const statusLabel =
    project.status === "shipped" ? "Hardware Build / Offline" : project.status.replace("-", " ")

  const faqs = [
    {
      question: `How does ${project.title} eliminate false alarms compared to standard PIR sensors?`,
      answer: `${hw.overview.problem} ${hw.overview.pillars.map((p) => `${p.title}: ${p.description}`).join(" ")}`,
    },
    {
      question: `How do the 5V Arduino Uno R3 and 3.3V ESP8266 ESP-01S communicate safely without a commercial level shifter?`,
      answer: `${hw.hardwareEngineering.circuitSpotlight.summary} Formula: ${hw.hardwareEngineering.circuitSpotlight.formula}. ${hw.hardwareEngineering.circuitSpotlight.electricalNotes}`,
    },
    {
      question: `Does ${project.title} require a GPU or internet connection to run AI verification?`,
      answer:
        "No. The entire detection and biometric pipeline runs completely offline on a CPU-only Linux host (Intel i5 8th Gen) using YOLOv8 Nano (~15–20 ms per frame) and DeepFace SFace over ONNX Runtime (~350–450 MB Python environment managed via uv with CPU PyTorch wheels).",
    },
    {
      question: `How do the Arduino node and local AI host discover each other across different Wi-Fi networks?`,
      answer: hw.systemArchitecture.stages[0]?.description ?? project.shortDescription,
    },
  ]

  return (
    <PageShell
      activePath="/projects"
      accentColor={theme.accent}
      accentSecondary={theme.accentSecondary}
    >
      <JsonLd schema={schema} />
      <JsonLd schema={breadcrumbs} />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Projects", href: "/projects#hardware" },
            { label: project.title },
          ]}
        />
        <Link
          href="/projects#hardware"
          className="mb-7 inline-flex items-center gap-1.5 font-mono text-xs text-[#a49bc4] transition hover:text-[#f7f5ff]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
          <span>Hardware projects</span>
        </Link>
      </div>

      <article data-project-type="hardware">
        {/* Hardware-Engineered Hero Banner */}
        <header
          className="seo-glass seo-fade-up relative mb-10 overflow-hidden rounded-2xl p-6 sm:p-8"
          style={{ borderColor: theme.border }}
        >
          <div
            className="absolute inset-x-0 top-0 h-1.5"
            style={{ background: `linear-gradient(90deg, ${theme.accent}, ${theme.accentSecondary})` }}
            aria-hidden
          />
          <div
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full blur-3xl"
            style={{
              background: `radial-gradient(circle, color-mix(in srgb, ${theme.accent} 30%, transparent) 0%, transparent 70%)`,
            }}
            aria-hidden
          />

          <div className="relative">
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-semibold"
                style={{
                  backgroundColor: `color-mix(in srgb, ${theme.accent} 18%, transparent)`,
                  color: theme.accentSecondary,
                  border: `1px solid color-mix(in srgb, ${theme.accent} 42%, transparent)`,
                }}
              >
                <Cpu className="h-3.5 w-3.5" aria-hidden />
                <span>Hardware Project</span>
              </span>
              {project.badge && (
                <span className="rounded-full border border-amber-400/35 bg-amber-400/12 px-3 py-1 text-amber-200">
                  {project.badge}
                </span>
              )}
              <span className="rounded-full border border-violet-300/18 bg-[#120d22]/80 px-3 py-1 text-[#c9c0e4]">
                {statusLabel}
              </span>
            </div>

            <h1 className="seo-title-gradient mt-4 text-balance text-3xl font-bold tracking-tight sm:text-5xl">
              {project.title}
            </h1>

            <p
              className="mt-3 max-w-3xl text-base italic leading-relaxed sm:text-lg"
              style={{ color: theme.accentSecondary }}
            >
              {hw.tagline}
            </p>

            <p className="mt-4 max-w-3xl text-[15px] leading-7 text-[#e6e1f6]">
              {project.shortDescription}
            </p>

            <p className="mt-3 max-w-3xl text-xs font-mono text-[#a49bc4]">
              Engineered by{" "}
              <Link
                href="/about"
                className="font-semibold text-[#f7f5ff] underline decoration-amber-400/50 underline-offset-4 hover:text-emerald-300"
              >
                Kazim Abbas (FedxD)
              </Link>
              {project.runtimePlatform ? ` · ${project.runtimePlatform}` : ""} · Last updated{" "}
              <time dateTime={dateModified}>{dateModified}</time>
            </p>

            {/* Full Tech Stack Badges */}
            <div className="mt-5 flex flex-wrap gap-1.5" aria-label="Hardware and software stack">
              {project.tech.map((t) => (
                <span
                  key={t}
                  className="rounded-md border bg-[#120d22]/90 px-2.5 py-1 font-mono text-[11px] text-[#e6e1f6]"
                  style={{ borderColor: `color-mix(in srgb, ${theme.accent} 28%, rgba(167,139,250,0.18))` }}
                >
                  {t}
                </span>
              ))}
            </div>

            {/* Action CTAs */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              {project.github && (
                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 font-mono text-xs font-semibold text-[#0b0716] shadow-lg transition hover:brightness-110"
                  style={{
                    background: `linear-gradient(135deg, ${theme.accent}, ${theme.accentSecondary})`,
                  }}
                >
                  <GitBranch className="h-4 w-4" aria-hidden />
                  <span>Source on GitHub</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                </a>
              )}

              <Link
                href={`/?app=projects&project=${encodeURIComponent(project.slug)}`}
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-400/10 px-4 py-2.5 font-mono text-xs font-semibold text-emerald-200 transition hover:border-emerald-300/65 hover:bg-emerald-400/20"
              >
                <Monitor className="h-4 w-4" aria-hidden />
                <span>Inspect inside FX-01 OS</span>
              </Link>
            </div>
          </div>
        </header>

        {/* Measured Hardware & Edge Telemetry Strip */}
        {hw.telemetry.length > 0 && (
          <section aria-labelledby="hw-telemetry-heading" className="seo-fade-up seo-delay-1 mb-12">
            <SectionHeading
              id="hw-telemetry-heading"
              eyebrow="Measured Specifications"
              icon={<Gauge className="h-3.5 w-3.5" style={{ color: theme.accentSecondary }} aria-hidden />}
              title="Hardware & Edge Telemetry"
            />
            <dl className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {hw.telemetry.map((m) => (
                <div
                  key={m.label}
                  className="seo-glass rounded-xl p-4"
                  style={{ borderColor: theme.border }}
                >
                  <dt className="font-mono text-[11px] uppercase tracking-wider text-[#a49bc4]">
                    {m.label}
                  </dt>
                  <dd
                    className="mt-1.5 font-mono text-xl font-bold"
                    style={{ color: theme.accentSecondary }}
                  >
                    {m.value}
                  </dd>
                  {m.detail && <dd className="mt-1 text-xs leading-5 text-[#c9c0e4]">{m.detail}</dd>}
                </div>
              ))}
            </dl>
          </section>
        )}

        {/* Section 1: Overview & The Problem */}
        <section aria-labelledby="hw-overview-heading" className="mt-12">
          <SectionHeading
            id="hw-overview-heading"
            eyebrow="01 · Context"
            icon={<ShieldCheck className="h-3.5 w-3.5" style={{ color: theme.accentSecondary }} aria-hidden />}
            title="Overview & The Problem"
          />

          <div
            className="seo-glass rounded-2xl border-l-2 p-6 sm:p-7"
            style={{ borderLeftColor: theme.accent }}
          >
            <p className="text-[15.5px] leading-7 text-[#e6e1f6]">{hw.overview.problem}</p>
            <p className="mt-4 text-sm font-semibold text-[#f7f5ff]">{hw.overview.bridgeIntro}</p>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {hw.overview.pillars.map((pillar, idx) => (
              <div
                key={pillar.title}
                className="seo-glass seo-glass-hover flex flex-col rounded-2xl p-5"
                style={{ borderColor: theme.border }}
              >
                <span
                  className="font-mono text-[11px] font-bold uppercase tracking-widest"
                  style={{ color: theme.accentSecondary }}
                >
                  Stage 0{idx + 1}
                </span>
                <h3 className="mt-2 text-base font-bold text-[#f7f5ff]">{pillar.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#d5cde8]">{pillar.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Section 2: End-to-End System Architecture */}
        <section aria-labelledby="hw-architecture-heading" className="mt-14">
          <SectionHeading
            id="hw-architecture-heading"
            eyebrow="02 · Signal & Data Flow"
            icon={<Network className="h-3.5 w-3.5" style={{ color: theme.accentSecondary }} aria-hidden />}
            title="End-to-End System Architecture"
            subtitle={hw.systemArchitecture.intro}
          />

          {/* Two-Node Topology Banner */}
          <div className="mb-6 grid gap-3 md:grid-cols-2">
            {hw.systemArchitecture.nodes.map((node, i) => (
              <div
                key={node.name}
                className="seo-glass flex items-start gap-3 rounded-xl p-4"
                style={{ borderColor: theme.border }}
              >
                <span
                  className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                  style={{
                    backgroundColor: `color-mix(in srgb, ${theme.accent} 18%, transparent)`,
                    color: theme.accentSecondary,
                  }}
                >
                  {i === 0 ? <Radio className="h-4 w-4" aria-hidden /> : <Cpu className="h-4 w-4" aria-hidden />}
                </span>
                <div>
                  <div className="font-mono text-xs font-bold uppercase tracking-wider text-[#f7f5ff]">
                    {node.name}
                  </div>
                  <p className="mt-1 font-mono text-xs leading-5 text-[#c9c0e4]">{node.detail}</p>
                </div>
              </div>
            ))}
          </div>

          {/* 5-Step Pipeline Timeline */}
          <ol className="relative space-y-4 pl-7">
            <div
              className="seo-timeline-line absolute bottom-3 left-[5px] top-3 w-[2px] rounded-full"
              aria-hidden
            />
            {hw.systemArchitecture.stages.map((st) => (
              <li key={st.step} className="relative">
                <span
                  className="absolute -left-[27px] top-5 h-3 w-3 rounded-full border-2 border-[#090612]"
                  style={{ backgroundColor: theme.accent, boxShadow: `0 0 10px ${theme.accent}` }}
                  aria-hidden
                />
                <div className="seo-glass rounded-2xl p-5" style={{ borderColor: theme.border }}>
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <span
                      className="font-mono text-xs font-bold uppercase tracking-wider"
                      style={{ color: theme.accentSecondary }}
                    >
                      Step {String(st.step).padStart(2, "0")}
                    </span>
                    <h3 className="text-base font-bold text-[#f7f5ff]">{st.title}</h3>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-[#d5cde8]">{st.description}</p>

                  {st.subStages && st.subStages.length > 0 && (
                    <div className="mt-4 grid gap-3 md:grid-cols-3">
                      {st.subStages.map((sub) => (
                        <div
                          key={sub.stage}
                          className="rounded-xl border border-violet-300/15 bg-[#0e0918]/80 p-3.5"
                        >
                          <div
                            className="font-mono text-[10px] font-bold uppercase tracking-widest"
                            style={{ color: theme.accentSecondary }}
                          >
                            {sub.stage}
                          </div>
                          <div className="mt-1 text-sm font-semibold text-[#f7f5ff]">{sub.title}</div>
                          <p className="mt-1.5 text-xs leading-5 text-[#c9c0e4]">{sub.description}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Section 3: Hardware Engineering & Circuit Design */}
        <section aria-labelledby="hw-circuit-heading" className="mt-14">
          <SectionHeading
            id="hw-circuit-heading"
            eyebrow="03 · Electrical & Wiring"
            icon={<CircuitBoard className="h-3.5 w-3.5" style={{ color: theme.accentSecondary }} aria-hidden />}
            title="Hardware Engineering & Circuit Design"
          />

          {/* Bill of Materials & Pinout Map */}
          <div className="seo-glass overflow-hidden rounded-2xl" style={{ borderColor: theme.border }}>
            <div className="border-b border-violet-300/12 px-5 py-3.5">
              <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-[#f7f5ff]">
                Bill of Materials &amp; Pinout Map
              </h3>
            </div>
            <div className="overflow-x-auto p-4 sm:p-5">
              <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                <thead>
                  <tr
                    className="border-b font-mono text-[11px] uppercase tracking-wider"
                    style={{ borderColor: theme.border, color: theme.accentSecondary }}
                  >
                    <th className="px-3 py-2.5 font-semibold">Component</th>
                    <th className="px-3 py-2.5 font-semibold">Role</th>
                    <th className="px-3 py-2.5 font-semibold">Pin Mapping</th>
                    <th className="px-3 py-2.5 font-semibold">Key Specs &amp; Electrical Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-violet-300/10">
                  {hw.hardwareEngineering.bom.map((row) => (
                    <tr key={row.component} className="align-top hover:bg-amber-500/[0.04]">
                      <td className="px-3 py-3 font-semibold text-[#f7f5ff]">{row.component}</td>
                      <td className="px-3 py-3 text-[#d5cde8]">{row.role}</td>
                      <td className="px-3 py-3 font-mono text-xs leading-5 text-emerald-300">
                        {row.pinMapping}
                      </td>
                      <td className="px-3 py-3 text-xs leading-5 text-[#c9c0e4]">{row.specs}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Custom Voltage Divider Spotlight */}
          <div
            className="seo-glass mt-6 rounded-2xl p-6"
            style={{ borderColor: theme.border }}
          >
            <div className="mb-2 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-amber-300">
              <Zap className="h-3.5 w-3.5" aria-hidden />
              <span>Circuit Design Spotlight</span>
            </div>
            <h3 className="text-xl font-bold text-[#f7f5ff]">
              {hw.hardwareEngineering.circuitSpotlight.title}
            </h3>
            <p className="mt-2.5 text-sm leading-7 text-[#e2ddf3]">
              {hw.hardwareEngineering.circuitSpotlight.summary}
            </p>

            {/* Formula Box */}
            <div
              className="mt-4 overflow-x-auto rounded-xl border px-4 py-3.5 font-mono text-xs font-semibold sm:text-sm"
              style={{
                borderColor: theme.border,
                backgroundColor: `color-mix(in srgb, ${theme.accent} 12%, rgba(10,6,18,0.92))`,
                color: theme.accentSecondary,
              }}
            >
              {hw.hardwareEngineering.circuitSpotlight.formula}
            </div>

            {/* ASCII Schematic Diagram */}
            <pre className="mt-4 overflow-x-auto rounded-xl border border-violet-300/15 bg-[#090612] p-4 font-mono text-xs leading-6 text-emerald-300">
              <code>{hw.hardwareEngineering.circuitSpotlight.wiringDiagram}</code>
            </pre>

            <p className="mt-4 text-sm leading-7 text-[#d5cde8]">
              {hw.hardwareEngineering.circuitSpotlight.electricalNotes}
            </p>
          </div>
        </section>

        {/* Section 4: Embedded Firmware & Edge-AI Software Architecture */}
        <section aria-labelledby="hw-firmware-heading" className="mt-14">
          <SectionHeading
            id="hw-firmware-heading"
            eyebrow="04 · Firmware & Edge Compute"
            icon={<Terminal className="h-3.5 w-3.5" style={{ color: theme.accentSecondary }} aria-hidden />}
            title="Embedded Firmware & Edge-AI Software Architecture"
          />

          <div className="grid gap-6 lg:grid-cols-2">
            {hw.softwareFirmware.map((sub) => (
              <div
                key={sub.title}
                className="seo-glass flex flex-col rounded-2xl p-6"
                style={{ borderColor: theme.border }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className="rounded-md border px-2.5 py-0.5 font-mono text-xs font-semibold"
                    style={{
                      borderColor: theme.border,
                      backgroundColor: `color-mix(in srgb, ${theme.accent} 14%, transparent)`,
                      color: theme.accentSecondary,
                    }}
                  >
                    {sub.file}
                  </span>
                  {sub.badge && (
                    <span className="font-mono text-[11px] text-[#a49bc4]">{sub.badge}</span>
                  )}
                </div>

                <h3 className="mt-3 text-xl font-bold text-[#f7f5ff]">{sub.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#d5cde8]">{sub.intro}</p>

                <ul className="mt-5 space-y-3.5">
                  {sub.points.map((pt) => (
                    <li
                      key={pt.label}
                      className="rounded-xl border border-violet-300/12 bg-[#0d0918]/75 p-3.5"
                    >
                      <div className="font-mono text-xs font-bold text-[#f7f5ff]">{pt.label}</div>
                      <p className="mt-1.5 text-xs leading-5 text-[#c9c0e4]">{pt.detail}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Section 5: Key Engineering Challenges & Design Decisions */}
        <section aria-labelledby="hw-challenges-heading" className="mt-14">
          <SectionHeading
            id="hw-challenges-heading"
            eyebrow="05 · Debugging & Trade-offs"
            icon={<Wrench className="h-3.5 w-3.5 text-amber-300" aria-hidden />}
            title="Key Engineering Challenges & Design Decisions"
          />

          <ul className="space-y-4">
            {hw.engineeringChallenges.map((ch) => (
              <li
                key={ch.title}
                className="seo-glass rounded-2xl p-5 sm:p-6"
                style={{ borderColor: theme.border }}
              >
                <div className="flex items-start gap-2.5">
                  <AlertTriangle
                    className="mt-1 h-4 w-4 shrink-0"
                    style={{ color: theme.accent }}
                    aria-hidden
                  />
                  <div className="flex-1">
                    <h3 className="text-base font-bold text-[#f7f5ff]">{ch.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-[#d5cde8]">{ch.description}</p>

                    {ch.subPoints && ch.subPoints.length > 0 && (
                      <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        {ch.subPoints.map((sp) => (
                          <div
                            key={sp.label}
                            className="rounded-xl border border-amber-400/20 bg-amber-400/[0.04] p-3.5"
                          >
                            <div className="font-mono text-xs font-bold text-amber-200">
                              {sp.label}
                            </div>
                            <p className="mt-1.5 text-xs leading-5 text-[#d5cde8]">{sp.detail}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Section 6: Future Roadmap & Scalability */}
        <section aria-labelledby="hw-roadmap-heading" className="mt-14">
          <SectionHeading
            id="hw-roadmap-heading"
            eyebrow="06 · Next Iterations"
            icon={<Rocket className="h-3.5 w-3.5 text-emerald-400" aria-hidden />}
            title="Future Roadmap & Scalability"
            subtitle={hw.roadmap.intro}
          />

          <div className="grid gap-4 md:grid-cols-3">
            {hw.roadmap.items.map((item) => (
              <div
                key={item.title}
                className="seo-glass rounded-2xl border-emerald-400/20 p-5"
              >
                <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-emerald-300">
                  <Layers className="h-3.5 w-3.5" aria-hidden />
                  <span>Planned Extension</span>
                </div>
                <h3 className="mt-2 text-base font-bold text-[#f7f5ff]">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#d5cde8]">{item.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Grounded Q&A */}
        <section aria-labelledby="hw-questions-heading" className="mt-14">
          <SectionHeading
            id="hw-questions-heading"
            eyebrow="Questions"
            icon={<HelpCircle className="h-3.5 w-3.5 text-emerald-400" aria-hidden />}
            title={`Questions About ${project.title}`}
          />
          <dl className="space-y-3.5">
            {faqs.map((faq) => (
              <div key={faq.question} className="seo-glass rounded-2xl p-5">
                <dt className="font-semibold text-[#f7f5ff]">{faq.question}</dt>
                <dd className="mt-1.5 text-sm leading-6 text-[#d5cde8]">{faq.answer}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Related Projects */}
        {siblingPool.length > 0 && (
          <section aria-labelledby="hw-related-heading" className="mt-12">
            <SectionHeading
              id="hw-related-heading"
              eyebrow="Explore More"
              title="Related Projects"
              action={{ href: "/projects", label: `All ${totalProjectsCount} projects` }}
            />
            <ul className="grid gap-4 sm:grid-cols-3">
              {siblingPool.slice(0, 3).map((rp) => (
                <li key={rp.slug}>
                  <Link
                    href={`/projects/${rp.slug}`}
                    className="seo-glass seo-glass-hover flex h-full flex-col justify-between rounded-2xl p-5"
                  >
                    <div>
                      <h3 className="font-semibold text-[#f7f5ff]">{rp.title}</h3>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-[#c9c0e4]">
                        {rp.shortDescription}
                      </p>
                    </div>
                    <span className="mt-3 inline-flex items-center gap-1 font-mono text-xs font-semibold text-emerald-300">
                      <span>Read {rp.title} case study</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Author Attribution & Hire Strip */}
        <section
          aria-labelledby="hw-author-hire-heading"
          className="seo-glass mt-12 flex flex-col justify-between gap-4 rounded-2xl border-emerald-400/25 p-6 sm:flex-row sm:items-center"
        >
          <div>
            <div className="mb-1 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-widest text-emerald-300">
              <User className="h-3.5 w-3.5" aria-hidden />
              <span>Built by Kazim Abbas (FedxD)</span>
            </div>
            <h2 id="hw-author-hire-heading" className="text-lg font-bold text-[#f7f5ff]">
              Need an edge-IoT, embedded firmware, or offline AI system?
            </h2>
            <p className="mt-1 text-sm leading-6 text-[#d5cde8]">
              Open to remote backend, applied-AI, and embedded systems engineering work from Karachi, Pakistan (PKT UTC+5).
            </p>
          </div>
          <Link
            href="/hire"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-emerald-400/45 bg-emerald-400/15 px-4 py-2.5 font-mono text-xs font-semibold text-emerald-200 transition hover:border-emerald-300/70 hover:bg-emerald-400/25"
          >
            <span>Hire Kazim Abbas</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </Link>
        </section>
      </article>

      <OsPromoBanner
        title={`Explore ${project.title} inside the FX-01 Desktop`}
        hintCommand="projects"
        description="Inspect the BOM & pinout table, voltage divider circuit diagram, firmware architecture, and engineering challenges inside the interactive FX-01 Workstation."
      />
    </PageShell>
  )
}
