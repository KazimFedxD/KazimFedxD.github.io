import './projects-app.css';
import {
  PROJECT_CATEGORIES,
  PROJECT_TYPES,
  getFeaturedProjects,
  getSortedProjects,
} from '@/portfolio_data/projectsData';
import { escapeHtml } from '@/lib/portfolio/legal-inline';

export type ProjectType = 'software' | 'hardware' | 'automation';

export interface ProjectTheme {
  accent: string;
  accentSecondary: string;
  bg: string;
  surface: string;
  border: string;
  buttonStyle: 'pill' | 'rounded' | 'sharp' | string;
}

export type ProjectLayout = 'showcase' | 'dashboard' | 'terminal' | 'discord' | 'hardware' | string;

export interface ProjectEntry {
  order: number;
  slug: string;
  title: string;
  projectType?: ProjectType;
  category: string;
  featured: boolean;
  badge: string | null;
  description: string;
  tech: string[];
  github: string;
  liveDemo: string | null;
  screenshotDir: string | null;
  layout: ProjectLayout;
  theme: ProjectTheme;
  detailData: Record<string, unknown> | null;
  features: string[];
}

interface ResolvedScreenshot {
  src: string;
  caption: string;
  category: string;
  description: string;
}

interface ProjectsAppHooks {
  openExternal: (url: string) => void;
  initialProject?: string | null;
  onApiReady?: (api: { openProject: (slug: string) => void }) => void;
}

type ViewState =
  | { type: 'explorer' }
  | { type: 'detail'; slug: string; tab: string };

const IMAGE_EXT_RE = /\.(png|jpe?g|webp|gif|svg)$/i;

function str(val: unknown): string {
  return typeof val === 'string' ? val.trim() : '';
}

function arr<T = unknown>(val: unknown): T[] {
  return Array.isArray(val) ? (val as T[]) : [];
}

function rec(val: unknown): Record<string, unknown> | null {
  return val && typeof val === 'object' && !Array.isArray(val)
    ? (val as Record<string, unknown>)
    : null;
}

function projectTypeOf(project: ProjectEntry): ProjectType {
  if (project.projectType === 'hardware' || project.projectType === 'automation') {
    return project.projectType;
  }
  return 'software';
}

function projectTypeMeta(typeId: ProjectType) {
  return PROJECT_TYPES.find((t) => t.id === typeId) ?? PROJECT_TYPES[0];
}

function categoryLabel(catId: string): string {
  const found = PROJECT_CATEGORIES.find((c) => c.id === catId);
  return found ? found.label : catId;
}

function resolveScreenshots(project: ProjectEntry): ResolvedScreenshot[] {
  if (!project.screenshotDir) return [];
  const d = rec(project.detailData);
  const raw = arr<Record<string, unknown>>(d?.screenshots);
  const out: ResolvedScreenshot[] = [];
  for (const item of raw) {
    const filename = str(item?.filename);
    if (!filename || !IMAGE_EXT_RE.test(filename)) continue;
    out.push({
      src: `/screenshots/${encodeURIComponent(project.screenshotDir)}/${encodeURIComponent(filename)}`,
      caption: str(item.caption) || filename.replace(IMAGE_EXT_RE, '').replace(/[-_]+/g, ' '),
      category: str(item.category),
      description: str(item.description),
    });
  }
  return out;
}

function resolveLiveUrl(project: ProjectEntry): string {
  if (project.liveDemo) return project.liveDemo;
  const d = rec(project.detailData);
  const demo = str(d?.liveDemo);
  return demo && /^https?:\/\//i.test(demo) ? demo : '';
}

function resolveShowcaseVideo(project: ProjectEntry): { url: string; title: string; duration: string } | null {
  const d = rec(project.detailData);
  const vid = rec(d?.showcaseVideo);
  const url = str(vid?.url);
  if (!url || !/^https?:\/\//i.test(url)) return null;
  return {
    url,
    title: str(vid?.title) || 'Watch Demo',
    duration: str(vid?.duration),
  };
}

function extractQuickCommand(project: ProjectEntry): string {
  const d = rec(project.detailData);
  if (!d) return '';
  const steps = arr<Record<string, unknown>>(d.setupSteps);
  for (const step of steps) {
    const cmds = arr<Record<string, unknown>>(step?.commands);
    for (const c of cmds) {
      const code = str(c?.code);
      if (code && code.length < 90 && !code.includes('\n')) return code;
    }
    const directCode = str(step?.code);
    if (directCode && directCode.length < 90 && !directCode.includes('\n')) return directCode;
  }
  return '';
}

function normalizeTextKey(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '');
}

function findRelatedProject(titleOrSlug: string, all: ProjectEntry[]): ProjectEntry | null {
  const needle = normalizeTextKey(titleOrSlug);
  if (!needle) return null;
  for (const p of all) {
    if (normalizeTextKey(p.slug) === needle || normalizeTextKey(p.title) === needle) {
      return p;
    }
  }
  for (const p of all) {
    const normTitle = normalizeTextKey(p.title);
    if (normTitle.includes(needle) || needle.includes(normTitle)) {
      return p;
    }
  }
  return null;
}

function isNonEmptyOverview(overview: Record<string, unknown> | null): boolean {
  if (!overview) return false;
  return Boolean(
    str(overview.problemIntro) ||
      str(overview.problemStatement) ||
      str(overview.howWeSolve) ||
      arr(overview.targetAudience).length ||
      arr(overview.uniqueFeatures).length ||
      arr(overview.useCases).length
  );
}

function isNonEmptyArchitecture(d: Record<string, unknown> | null): boolean {
  if (!d) return false;
  const arch = rec(d.architecture);
  const diagram = rec(arch?.diagram);
  const hasArch = Boolean(
    str(arch?.description) ||
      arr(arch?.services).length ||
      arr(diagram?.layers).length ||
      arr(diagram?.dataFlow).length
  );
  const hasSetup = arr(d.setupSteps).length > 0 || arr(d.setupGuide).length > 0;
  const req = rec(d.requirements);
  const hasReq = Boolean(
    arr(req?.os).length ||
      arr(req?.software).length ||
      arr(req?.browsers).length ||
      arr(req?.externalServices).length ||
      arr(req?.discordPermissions).length
  );
  return hasArch || hasSetup || hasReq;
}

function hasPopulatedPerformance(perf: Record<string, unknown> | null): boolean {
  if (!perf) return false;
  if (str(perf.overview)) return true;
  if (arr(perf.keyMetrics).length || arr(perf.codebaseMetrics).length || arr(perf.strengths).length) return true;
  if (arr(perf.bottlenecks).length || arr(perf.containerStartup).length) return true;
  if (arr(perf.parsePerformance).length || arr(perf.comparisonWithJSON).length) return true;
  if (arr(perf.apiResponseTimes).length || arr(perf.webSocketLatency).length) return true;
  const pageLoad = arr<Record<string, unknown>>(perf.pageLoad);
  if (pageLoad.some((r) => str(r?.actual) || str(r?.target))) return true;
  const lh = rec(perf.lighthouseScores);
  if (lh && Object.values(lh).some((v) => v !== null && v !== undefined && v !== '')) return true;
  return false;
}

function isNonEmptyRoadmap(d: Record<string, unknown> | null): boolean {
  if (!d) return false;
  return (
    hasPopulatedPerformance(rec(d.performance)) ||
    arr(d.knownIssues).length > 0 ||
    arr(d.futureEnhancements).length > 0
  );
}

function renderListCard(title: string, items: unknown[]): string {
  const clean = items
    .map((item) => {
      if (typeof item === 'string') return escapeHtml(item);
      const o = rec(item);
      if (!o) return '';
      const head = str(o.title) || str(o.name) || str(o.role) || str(o.feature);
      const body = str(o.description) || str(o.detail) || str(o.benefit) || str(o.value);
      if (head && body) return `<strong>${escapeHtml(head)}</strong> — ${escapeHtml(body)}`;
      return escapeHtml(head || body);
    })
    .filter(Boolean);
  if (!clean.length) return '';
  return (
    `<div class="pd-card">` +
    `<h3 class="pd-card-heading">${escapeHtml(title)}</h3>` +
    `<ul class="pd-list">${clean.map((li) => `<li>${li}</li>`).join('')}</ul>` +
    `</div>`
  );
}

function renderOverviewTab(project: ProjectEntry): string {
  const d = rec(project.detailData);
  const ov = rec(d?.overview);
  const awards = arr<Record<string, unknown>>(d?.awards);
  const mainFlow = rec(d?.mainFlow);
  const techStack = arr<Record<string, unknown>>(d?.techStack);
  const chunks: string[] = [];

  if (awards.length) {
    chunks.push(
      `<div class="pd-section">` +
        `<h2 class="pd-sec-title">Recognition &amp; Awards</h2>` +
        `<div class="pd-cards-grid">` +
        awards
          .map((a) => {
            const meta = [str(a.event), str(a.year)].filter(Boolean).join(' · ');
            return (
              `<div class="pd-card pd-card-highlight">` +
              `<div class="pd-card-top"><span class="pd-card-title">${escapeHtml(str(a.title))}</span>` +
              (meta ? `<span class="pd-chip">${escapeHtml(meta)}</span>` : '') +
              `</div>` +
              (str(a.description) ? `<p class="pd-text">${escapeHtml(str(a.description))}</p>` : '') +
              `</div>`
            );
          })
          .join('') +
        `</div></div>`
    );
  }

  if (isNonEmptyOverview(ov)) {
    const problem = [str(ov?.problemIntro), str(ov?.problemStatement)].filter(Boolean);
    const solve = str(ov?.howWeSolve);
    if (problem.length || solve) {
      chunks.push(
        `<div class="pd-section"><h2 class="pd-sec-title">Overview</h2><div class="pd-cards-grid">` +
          (problem.length
            ? `<div class="pd-card"><h3 class="pd-card-heading">The Problem</h3>${problem
                .map((p) => `<p class="pd-text">${escapeHtml(p)}</p>`)
                .join('')}</div>`
            : '') +
          (solve
            ? `<div class="pd-card"><h3 class="pd-card-heading">The Solution</h3><p class="pd-text">${escapeHtml(solve)}</p></div>`
            : '') +
          `</div></div>`
      );
    }

    const extraCards = [
      renderListCard('What Makes It Unique', arr(ov?.uniqueFeatures)),
      renderListCard('Target Audience', arr(ov?.targetAudience)),
      renderListCard('Use Cases', arr(ov?.useCases)),
    ].filter(Boolean);
    if (extraCards.length) {
      chunks.push(`<div class="pd-section"><div class="pd-cards-grid">${extraCards.join('')}</div></div>`);
    }
  } else {
    // Clean fallback for projects without a populated *-data.js overview (e.g. Skyntel, VoiceMatter, FxChange, Webstore, FedxD-PiPy)
    chunks.push(
      `<div class="pd-section">` +
        `<h2 class="pd-sec-title">About ${escapeHtml(project.title)}</h2>` +
        `<div class="pd-card"><p class="pd-text pd-text-lg">${escapeHtml(project.description)}</p></div>` +
        `</div>`
    );
    if (project.features.length) {
      chunks.push(
        `<div class="pd-section">` +
          `<h2 class="pd-sec-title">Key Highlights</h2>` +
          `<div class="pd-cards-grid">` +
          project.features
            .map((f) => `<div class="pd-card"><p class="pd-text">${escapeHtml(f)}</p></div>`)
            .join('') +
          `</div></div>`
      );
    }
  }

  // Main Flow (e.g. TeachBack real-time voice loop)
  const flowSteps = arr<Record<string, unknown>>(mainFlow?.steps);
  if (flowSteps.length) {
    chunks.push(
      `<div class="pd-section">` +
        `<h2 class="pd-sec-title">${escapeHtml(str(mainFlow?.title) || 'How It Works')}</h2>` +
        (str(mainFlow?.oneLiner)
          ? `<div class="pd-oneliner">${escapeHtml(str(mainFlow?.oneLiner))}</div>`
          : '') +
        (str(mainFlow?.description)
          ? `<p class="pd-text">${escapeHtml(str(mainFlow?.description))}</p>`
          : '') +
        `<div class="pd-flow-steps">` +
        flowSteps
          .map((s, idx) => {
            const num = s.number !== undefined ? String(s.number) : String(idx + 1);
            return (
              `<div class="pd-flow-step">` +
              `<span class="pd-step-num">${escapeHtml(num)}</span>` +
              `<div class="pd-step-body">` +
              `<div class="pd-card-title">${escapeHtml(str(s.title) || str(s.name))}</div>` +
              (str(s.description) ? `<p class="pd-text">${escapeHtml(str(s.description))}</p>` : '') +
              `</div></div>`
            );
          })
          .join('') +
        `</div></div>`
    );
  }

  // Tech Stack (grouped if rich techStack exists, else clean pills)
  if (techStack.length) {
    const byCat = new Map<string, { name: string; version: string }[]>();
    for (const t of techStack) {
      const cat = str(t.category) || 'Core';
      const name = str(t.name);
      if (!name) continue;
      const list = byCat.get(cat) || [];
      list.push({ name, version: str(t.version) });
      byCat.set(cat, list);
    }
    chunks.push(
      `<div class="pd-section">` +
        `<h2 class="pd-sec-title">Technology Stack</h2>` +
        `<div class="pd-stack-groups">` +
        Array.from(byCat.entries())
          .map(
            ([cat, items]) =>
              `<div class="pd-card">` +
              `<h3 class="pd-card-heading">${escapeHtml(cat)}</h3>` +
              `<div class="pd-pill-wrap">${items
                .map(
                  (i) =>
                    `<span class="pd-tech-pill">${escapeHtml(i.name)}${
                      i.version ? ` <span class="pd-ver">${escapeHtml(i.version)}</span>` : ''
                    }</span>`
                )
                .join('')}</div></div>`
          )
          .join('') +
        `</div></div>`
    );
  } else if (project.tech.length) {
    chunks.push(
      `<div class="pd-section">` +
        `<h2 class="pd-sec-title">Technology Stack</h2>` +
        `<div class="pd-pill-wrap">${project.tech
          .map((t) => `<span class="pd-tech-pill">${escapeHtml(t)}</span>`)
          .join('')}</div></div>`
    );
  }

  return chunks.join('');
}

function renderFeaturesTab(project: ProjectEntry): string {
  const d = rec(project.detailData);
  const richFeatures = arr<Record<string, unknown>>(d?.features);
  if (!richFeatures.length) {
    return (
      `<div class="pd-section"><h2 class="pd-sec-title">Features</h2><div class="pd-cards-grid">` +
      project.features
        .map((f) => `<div class="pd-card"><p class="pd-text">${escapeHtml(f)}</p></div>`)
        .join('') +
      `</div></div>`
    );
  }

  return (
    `<div class="pd-section">` +
    `<h2 class="pd-sec-title">Deep-Dive Features (${richFeatures.length})</h2>` +
    `<div class="pd-feature-stack">` +
    richFeatures
      .map((f) => {
        const title = str(f.title) || 'Feature';
        const desc = str(f.description);
        const why = str(f.whyItMatters);
        const how = f.howItWorks;
        let howHtml = '';
        if (Array.isArray(how) && how.length) {
          howHtml =
            `<div class="pd-subblock"><span class="pd-sub-label">How it works</span>` +
            `<ul class="pd-list">${how.map((h) => `<li>${escapeHtml(String(h))}</li>`).join('')}</ul></div>`;
        } else if (typeof how === 'string' && how.trim()) {
          howHtml = `<div class="pd-subblock"><span class="pd-sub-label">How it works</span><p class="pd-text">${escapeHtml(how.trim())}</p></div>`;
        }

        const snippets = arr<Record<string, unknown>>(f.codeSnippets);
        const snippetsHtml = snippets.length
          ? `<details class="pd-code-details"><summary>View code examples (${snippets.length})</summary>` +
            snippets
              .map((sn) => {
                const label = str(sn.title) || str(sn.filename) || str(sn.language) || 'Code';
                const code = str(sn.code);
                if (!code) return '';
                return (
                  `<div class="pd-code-block">` +
                  `<div class="pd-code-head"><span>${escapeHtml(label)}</span>${
                    str(sn.language) ? `<span class="pd-chip">${escapeHtml(str(sn.language))}</span>` : ''
                  }</div>` +
                  `<pre><code>${escapeHtml(code)}</code></pre></div>`
                );
              })
              .join('') +
            `</details>`
          : '';

        return (
          `<article class="pd-card pd-feature-card">` +
          `<div class="pd-card-top"><h3 class="pd-card-title">${escapeHtml(title)}</h3></div>` +
          (desc ? `<p class="pd-text">${escapeHtml(desc)}</p>` : '') +
          (why
            ? `<div class="pd-why"><strong>Why it matters:</strong> ${escapeHtml(why)}</div>`
            : '') +
          howHtml +
          snippetsHtml +
          `</article>`
        );
      })
      .join('') +
    `</div></div>`
  );
}

function renderGalleryTab(screenshots: ResolvedScreenshot[]): string {
  return (
    `<div class="pd-section">` +
    `<h2 class="pd-sec-title">Screenshots (${screenshots.length})</h2>` +
    `<p class="pd-muted">Click any screenshot to inspect full-size in the lightbox.</p>` +
    `<div class="pd-gallery-grid">` +
    screenshots
      .map(
        (s, idx) =>
          `<button type="button" class="pd-shot-card" data-shot-idx="${idx}">` +
          `<div class="pd-shot-frame"><img src="${s.src}" alt="${escapeHtml(s.caption)}" loading="lazy" /></div>` +
          `<div class="pd-shot-meta">` +
          (s.category ? `<span class="pd-chip">${escapeHtml(s.category)}</span>` : '') +
          `<span class="pd-shot-caption">${escapeHtml(s.caption)}</span>` +
          (s.description ? `<span class="pd-shot-desc">${escapeHtml(s.description)}</span>` : '') +
          `</div></button>`
      )
      .join('') +
    `</div></div>`
  );
}

function renderArchitectureTab(project: ProjectEntry): string {
  const d = rec(project.detailData);
  if (!d) return '';
  const arch = rec(d.architecture);
  const diagram = rec(arch?.diagram);
  const layers = arr<Record<string, unknown>>(diagram?.layers);
  const services = arr<Record<string, unknown>>(arch?.services);
  const chunks: string[] = [];

  if (str(arch?.description) || layers.length || services.length) {
    chunks.push(
      `<div class="pd-section">` +
        `<h2 class="pd-sec-title">Architecture</h2>` +
        (str(arch?.description) ? `<p class="pd-text">${escapeHtml(str(arch?.description))}</p>` : '') +
        (layers.length
          ? `<div class="pd-cards-grid">` +
            layers
              .map((l) => {
                const comps = arr(l.components).map((c) => {
                  const co = rec(c);
                  return co ? str(co.name) || str(co.title) : String(c);
                });
                return (
                  `<div class="pd-card">` +
                  `<h3 class="pd-card-heading">${escapeHtml(str(l.name) || str(l.title))}</h3>` +
                  (str(l.description) ? `<p class="pd-text">${escapeHtml(str(l.description))}</p>` : '') +
                  (comps.length
                    ? `<div class="pd-pill-wrap">${comps
                        .map((c) => `<span class="pd-tech-pill">${escapeHtml(c)}</span>`)
                        .join('')}</div>`
                    : '') +
                  `</div>`
                );
              })
              .join('') +
            `</div>`
          : '') +
        (services.length
          ? `<h3 class="pd-sub-title">${escapeHtml(str(arch?.servicesTitle) || 'Services & Components')}</h3>` +
            `<div class="pd-cards-grid">` +
            services
              .map((sv) => {
                const port = sv.port !== undefined && sv.port !== '' ? `:${String(sv.port)}` : '';
                const techs = arr<string>(sv.technologies);
                return (
                  `<div class="pd-card">` +
                  `<div class="pd-card-top"><span class="pd-card-title">${escapeHtml(str(sv.name))}</span>` +
                  (port ? `<span class="pd-chip">${escapeHtml(port)}</span>` : '') +
                  `</div>` +
                  (str(sv.purpose) || str(sv.description)
                    ? `<p class="pd-text">${escapeHtml(str(sv.purpose) || str(sv.description))}</p>`
                    : '') +
                  (techs.length
                    ? `<div class="pd-pill-wrap">${techs
                        .map((t) => `<span class="pd-tech-pill">${escapeHtml(t)}</span>`)
                        .join('')}</div>`
                    : '') +
                  `</div>`
                );
              })
              .join('') +
            `</div>`
          : '') +
        `</div>`
    );
  }

  // Normalized Setup Steps (supports both standard {number, title, commands[]} and fullstack-template {title, code} / setupGuide)
  const rawSteps = arr<Record<string, unknown>>(d.setupSteps);
  const setupGuide = arr<Record<string, unknown>>(d.setupGuide);
  const stepsToRender = setupGuide.length ? setupGuide : rawSteps;
  if (stepsToRender.length) {
    chunks.push(
      `<div class="pd-section">` +
        `<h2 class="pd-sec-title">Setup &amp; Quick Start</h2>` +
        `<div class="pd-flow-steps">` +
        stepsToRender
          .map((st, idx) => {
            const num = st.number !== undefined ? String(st.number) : String(idx + 1);
            const cmds = arr<Record<string, unknown>>(st.commands);
            const directCode = str(st.code);
            let cmdHtml = '';
            if (cmds.length) {
              cmdHtml = cmds
                .map((c) => {
                  const code = str(c.code);
                  if (!code) return '';
                  return (
                    `<div class="pd-code-block">` +
                    (str(c.description)
                      ? `<div class="pd-code-head"><span>${escapeHtml(str(c.description))}</span></div>`
                      : '') +
                    `<pre><code>${escapeHtml(code)}</code></pre></div>`
                  );
                })
                .join('');
            } else if (directCode) {
              cmdHtml = `<div class="pd-code-block"><pre><code>${escapeHtml(directCode)}</code></pre></div>`;
            }
            return (
              `<div class="pd-flow-step">` +
              `<span class="pd-step-num">${escapeHtml(num)}</span>` +
              `<div class="pd-step-body">` +
              `<div class="pd-card-title">${escapeHtml(str(st.title) || `Step ${num}`)}</div>` +
              (str(st.description) ? `<p class="pd-text">${escapeHtml(str(st.description))}</p>` : '') +
              cmdHtml +
              `</div></div>`
            );
          })
          .join('') +
        `</div></div>`
    );
  }

  // Normalized Requirements (supports both .support/.note and .supported/.purpose/.notes)
  const req = rec(d.requirements);
  if (req) {
    const reqBlocks: string[] = [];
    const osList = arr<Record<string, unknown>>(req.os);
    if (osList.length) {
      reqBlocks.push(
        `<div class="pd-card"><h3 class="pd-card-heading">Operating Systems</h3><ul class="pd-list">` +
          osList
            .map((o) => {
              const status =
                typeof o.supported === 'boolean'
                  ? o.supported
                    ? 'Supported'
                    : 'Not supported'
                  : str(o.support);
              const note = str(o.notes) || str(o.note);
              return `<li><strong>${escapeHtml(str(o.name))}</strong>${
                status ? ` — ${escapeHtml(status)}` : ''
              }${note ? ` (${escapeHtml(note)})` : ''}</li>`;
            })
            .join('') +
          `</ul></div>`
      );
    }
    const swList = arr<Record<string, unknown>>(req.software);
    if (swList.length) {
      reqBlocks.push(
        `<div class="pd-card"><h3 class="pd-card-heading">Software &amp; Runtimes</h3><ul class="pd-list">` +
          swList
            .map((sw) => {
              const ver = str(sw.version);
              const desc = str(sw.purpose) || str(sw.note) || str(sw.description);
              return `<li><strong>${escapeHtml(str(sw.name))}</strong>${
                ver ? ` <code>${escapeHtml(ver)}</code>` : ''
              }${desc ? ` — ${escapeHtml(desc)}` : ''}</li>`;
            })
            .join('') +
          `</ul></div>`
      );
    }
    const extList = arr<Record<string, unknown>>(req.externalServices);
    if (extList.length) {
      reqBlocks.push(
        `<div class="pd-card"><h3 class="pd-card-heading">External Services</h3><ul class="pd-list">` +
          extList
            .map((ex) => {
              const desc = str(ex.purpose) || str(ex.description) || str(ex.notes);
              return `<li><strong>${escapeHtml(str(ex.name))}</strong>${desc ? ` — ${escapeHtml(desc)}` : ''}</li>`;
            })
            .join('') +
          `</ul></div>`
      );
    }
    if (reqBlocks.length) {
      chunks.push(
        `<div class="pd-section"><h2 class="pd-sec-title">System Requirements</h2><div class="pd-cards-grid">${reqBlocks.join('')}</div></div>`
      );
    }
  }

  return chunks.join('');
}

function renderReferenceTab(project: ProjectEntry, cmdFilter: string, cmdCat: string): string {
  const d = rec(project.detailData);
  if (!d) return '';
  const commands = arr<Record<string, unknown>>(d.commands);
  const endpoints = arr<Record<string, unknown>>(d.apiEndpoints);
  const chunks: string[] = [];

  if (commands.length) {
    const categories = Array.from(
      new Set(commands.map((c) => str(c.category) || 'General'))
    );
    const q = cmdFilter.trim().toLowerCase();
    const filtered = commands.filter((c) => {
      const cat = str(c.category) || 'General';
      if (cmdCat !== 'all' && cat !== cmdCat) return false;
      if (!q) return true;
      return (
        str(c.name).toLowerCase().includes(q) ||
        str(c.description).toLowerCase().includes(q) ||
        cat.toLowerCase().includes(q)
      );
    });

    chunks.push(
      `<div class="pd-section">` +
        `<h2 class="pd-sec-title">Command Reference (${filtered.length}/${commands.length})</h2>` +
        `<div class="pd-cmd-controls">` +
        `<input type="search" class="pd-cmd-search" id="pdCmdSearch" placeholder="Filter commands..." value="${escapeHtml(cmdFilter)}" aria-label="Filter commands" />` +
        `<div class="pd-cmd-cats">` +
        `<button type="button" class="pd-cat-pill${cmdCat === 'all' ? ' active' : ''}" data-cmd-cat="all">All</button>` +
        categories
          .map(
            (cat) =>
              `<button type="button" class="pd-cat-pill${cmdCat === cat ? ' active' : ''}" data-cmd-cat="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`
          )
          .join('') +
        `</div></div>` +
        `<div class="pd-cmd-list">` +
        (filtered.length
          ? filtered
              .map((c) => {
                const name = str(c.name);
                const usage = str(c.usage);
                const perm = str(c.permissions);
                const cat = str(c.category);
                return (
                  `<div class="pd-cmd-row">` +
                  `<div class="pd-cmd-top">` +
                  `<code class="pd-cmd-name">${escapeHtml(name)}</code>` +
                  (cat ? `<span class="pd-chip">${escapeHtml(cat)}</span>` : '') +
                  (perm ? `<span class="pd-chip pd-chip-muted">${escapeHtml(perm)}</span>` : '') +
                  `</div>` +
                  (str(c.description) ? `<p class="pd-text">${escapeHtml(str(c.description))}</p>` : '') +
                  (usage ? `<div class="pd-cmd-usage">Usage: <code>${escapeHtml(usage)}</code></div>` : '') +
                  `</div>`
                );
              })
              .join('')
          : `<div class="pd-empty">No commands match "${escapeHtml(cmdFilter)}".</div>`) +
        `</div></div>`
    );
  }

  if (endpoints.length) {
    chunks.push(
      `<div class="pd-section">` +
        `<h2 class="pd-sec-title">API Endpoints (${endpoints.length})</h2>` +
        `<div class="pd-cmd-list">` +
        endpoints
          .map((ep) => {
            const method = (str(ep.method) || 'GET').toUpperCase();
            const path = str(ep.path) || str(ep.endpoint);
            const desc = str(ep.description) || str(ep.purpose);
            const auth = str(ep.auth) || (ep.authentication ? String(ep.authentication) : '');
            return (
              `<div class="pd-cmd-row">` +
              `<div class="pd-cmd-top">` +
              `<span class="pd-method pd-method-${escapeHtml(method.toLowerCase())}">${escapeHtml(method)}</span>` +
              `<code class="pd-cmd-name">${escapeHtml(path)}</code>` +
              (auth ? `<span class="pd-chip pd-chip-muted">${escapeHtml(auth)}</span>` : '') +
              `</div>` +
              (desc ? `<p class="pd-text">${escapeHtml(desc)}</p>` : '') +
              `</div>`
            );
          })
          .join('') +
        `</div></div>`
    );
  }

  return chunks.join('');
}

function renderPerfPairs(title: string, rows: Record<string, unknown>[]): string {
  const valid = rows.filter((r) => {
    const vals = Object.values(r).map((v) => String(v ?? '').trim());
    return vals.some(Boolean);
  });
  if (!valid.length) return '';
  return (
    `<div class="pd-card"><h3 class="pd-card-heading">${escapeHtml(title)}</h3><div class="pd-kv-list">` +
    valid
      .map((r) => {
        const label =
          str(r.metric) || str(r.operation) || str(r.endpoint) || str(r.service) || str(r.name) || str(r.size) || str(r.label);
        const val =
          str(r.value) || str(r.actual) || str(r.time) || str(r.latency) || str(r.target) || str(r.fxdc) || str(r.result);
        const extra = str(r.notes) || str(r.note) || str(r.json ? `vs JSON: ${String(r.json)}` : '');
        if (!label && !val) return '';
        return (
          `<div class="pd-kv-row">` +
          `<span class="pd-kv-key">${escapeHtml(label)}</span>` +
          `<span class="pd-kv-val">${escapeHtml(val)}${extra ? ` <span class="pd-ver">(${escapeHtml(extra)})</span>` : ''}</span>` +
          `</div>`
        );
      })
      .join('') +
    `</div></div>`
  );
}

function renderRoadmapTab(project: ProjectEntry): string {
  const d = rec(project.detailData);
  if (!d) return '';
  const perf = rec(d.performance);
  const issues = arr<Record<string, unknown>>(d.knownIssues);
  const future = arr<Record<string, unknown>>(d.futureEnhancements);
  const chunks: string[] = [];

  if (hasPopulatedPerformance(perf) && perf) {
    const perfCards: string[] = [];
    if (arr(perf.keyMetrics).length) perfCards.push(renderPerfPairs('Key Metrics', arr(perf.keyMetrics)));
    if (arr(perf.codebaseMetrics).length) perfCards.push(renderPerfPairs('Codebase Metrics', arr(perf.codebaseMetrics)));
    if (arr(perf.pageLoad).length) perfCards.push(renderPerfPairs('Page Load Metrics', arr(perf.pageLoad)));
    if (arr(perf.apiResponseTimes).length) perfCards.push(renderPerfPairs('API Response Times', arr(perf.apiResponseTimes)));
    if (arr(perf.webSocketLatency).length) perfCards.push(renderPerfPairs('WebSocket Latency', arr(perf.webSocketLatency)));
    if (arr(perf.containerStartup).length) perfCards.push(renderPerfPairs('Container Startup', arr(perf.containerStartup)));
    if (arr(perf.parsePerformance).length) perfCards.push(renderPerfPairs('Parse Benchmarks', arr(perf.parsePerformance)));
    if (arr(perf.comparisonWithJSON).length) perfCards.push(renderPerfPairs('Comparison vs JSON', arr(perf.comparisonWithJSON)));
    if (arr(perf.strengths).length) perfCards.push(renderListCard('Performance Strengths', arr(perf.strengths)));
    if (arr(perf.bottlenecks).length) perfCards.push(renderListCard('Known Bottlenecks', arr(perf.bottlenecks)));

    chunks.push(
      `<div class="pd-section">` +
        `<h2 class="pd-sec-title">Performance &amp; Benchmarks</h2>` +
        (str(perf.overview) ? `<p class="pd-text">${escapeHtml(str(perf.overview))}</p>` : '') +
        `<div class="pd-cards-grid">${perfCards.filter(Boolean).join('')}</div></div>`
    );
  }

  if (issues.length) {
    chunks.push(
      `<div class="pd-section">` +
        `<h2 class="pd-sec-title">Known Issues (${issues.length})</h2>` +
        `<div class="pd-cards-grid">` +
        issues
          .map((iss) => {
            const sev = str(iss.severity);
            const work = str(iss.workaround);
            return (
              `<div class="pd-card">` +
              `<div class="pd-card-top"><span class="pd-card-title">${escapeHtml(str(iss.title) || str(iss.issue))}</span>` +
              (sev ? `<span class="pd-chip">${escapeHtml(sev)}</span>` : '') +
              `</div>` +
              (str(iss.description) ? `<p class="pd-text">${escapeHtml(str(iss.description))}</p>` : '') +
              (work ? `<p class="pd-muted">Workaround: ${escapeHtml(work)}</p>` : '') +
              `</div>`
            );
          })
          .join('') +
        `</div></div>`
    );
  }

  if (future.length) {
    chunks.push(
      `<div class="pd-section">` +
        `<h2 class="pd-sec-title">Future Roadmap (${future.length})</h2>` +
        `<div class="pd-cards-grid">` +
        future
          .map((f) => {
            const title = str(f.title) || str(f.theme) || str(f.version) || 'Planned';
            const badge = str(f.version) || str(f.priority) || str(f.timeline);
            const items = arr<unknown>(f.features || f.items);
            return (
              `<div class="pd-card">` +
              `<div class="pd-card-top"><span class="pd-card-title">${escapeHtml(title)}</span>` +
              (badge ? `<span class="pd-chip">${escapeHtml(badge)}</span>` : '') +
              `</div>` +
              (str(f.description) ? `<p class="pd-text">${escapeHtml(str(f.description))}</p>` : '') +
              (items.length
                ? `<ul class="pd-list">${items
                    .slice(0, 6)
                    .map((it) => {
                      const io = rec(it);
                      return `<li>${escapeHtml(io ? str(io.name) || str(io.title) : String(it))}</li>`;
                    })
                    .join('')}</ul>`
                : '') +
              `</div>`
            );
          })
          .join('') +
        `</div></div>`
    );
  }

  return chunks.join('');
}

function getDetailTabs(project: ProjectEntry, screenshots: ResolvedScreenshot[]) {
  const d = rec(project.detailData);
  const tabs: { id: string; label: string }[] = [{ id: 'overview', label: 'Overview' }];

  const richFeatures = arr(d?.features);
  if (richFeatures.length) {
    tabs.push({ id: 'features', label: `Features (${richFeatures.length})` });
  }
  if (screenshots.length) {
    tabs.push({ id: 'gallery', label: `Gallery (${screenshots.length})` });
  }
  if (isNonEmptyArchitecture(d)) {
    tabs.push({ id: 'architecture', label: 'Architecture & Setup' });
  }
  const cmds = arr(d?.commands);
  const eps = arr(d?.apiEndpoints);
  if (cmds.length || eps.length) {
    const label = cmds.length
      ? `Commands (${cmds.length})`
      : `API (${eps.length})`;
    tabs.push({ id: 'reference', label });
  }
  if (isNonEmptyRoadmap(d)) {
    tabs.push({ id: 'roadmap', label: 'Perf & Roadmap' });
  }
  return tabs;
}

function renderActionButtons(project: ProjectEntry): string {
  const live = resolveLiveUrl(project);
  const video = resolveShowcaseVideo(project);
  const btns: string[] = [];

  if (project.github) {
    btns.push(
      `<button type="button" class="pd-btn pd-btn-primary" data-ext-url="${escapeHtml(project.github)}">GitHub Repository &nearr;</button>`
    );
  }
  if (live) {
    const label = /pypi\.org/i.test(live) ? 'View on PyPI' : 'Open Live Site';
    btns.push(
      `<button type="button" class="pd-btn pd-btn-secondary" data-ext-url="${escapeHtml(live)}">${label} &nearr;</button>`
    );
  }
  if (video) {
    btns.push(
      `<button type="button" class="pd-btn pd-btn-secondary" data-ext-url="${escapeHtml(video.url)}">Watch Demo${
        video.duration ? ` (${escapeHtml(video.duration)})` : ''
      } &nearr;</button>`
    );
  }
  return `<div class="pd-actions">${btns.join('')}</div>`;
}

function renderLayoutHero(project: ProjectEntry, screenshots: ResolvedScreenshot[]): string {
  const d = rec(project.detailData);
  const shortDesc = str(d?.shortDescription) || project.description;
  const badgeNorm = project.badge ? project.badge.replace(/[^\w\s-]+/g, '').trim().toLowerCase() : '';
  const badges = arr<Record<string, unknown>>(d?.badges)
    .map((b) => str(b.text))
    .filter((b) => Boolean(b) && b.toLowerCase() !== badgeNorm);
  const quickCmd = extractQuickCommand(project);
  const cmdsCount = arr(d?.commands).length;
  const epsCount = arr(d?.apiEndpoints).length;
  const featuresCount = arr(d?.features).length || project.features.length;

  const badgePills =
    (project.badge ? `<span class="pd-hero-badge">${escapeHtml(project.badge)}</span>` : '') +
    badges
      .slice(0, 3)
      .map((b) => `<span class="pd-chip">${escapeHtml(b)}</span>`)
      .join('');

  if (project.layout === 'terminal') {
    return (
      `<header class="pd-hero pd-hero-terminal">` +
      `<div class="pd-term-bar"><span class="pd-dots"><i></i><i></i><i></i></span><span class="pd-term-path">kazim@fedxd:~/projects/${escapeHtml(project.slug)}</span></div>` +
      `<div class="pd-term-body">` +
      `<div class="pd-term-prompt">$ inspect ${escapeHtml(project.slug)} --category ${escapeHtml(project.category)}</div>` +
      `<h1 class="pd-title">${escapeHtml(project.title)}</h1>` +
      `<p class="pd-lead">${escapeHtml(shortDesc)}</p>` +
      (badgePills ? `<div class="pd-hero-badges">${badgePills}</div>` : '') +
      (quickCmd ? `<div class="pd-quick-cmd"><span>$</span><code>${escapeHtml(quickCmd)}</code></div>` : '') +
      renderActionButtons(project) +
      `</div></header>`
    );
  }

  if (project.layout === 'dashboard') {
    return (
      `<header class="pd-hero pd-hero-dashboard">` +
      `<div class="pd-dash-main">` +
      `<span class="pd-kicker">// ${escapeHtml(categoryLabel(project.category))}</span>` +
      `<h1 class="pd-title">${escapeHtml(project.title)}</h1>` +
      `<p class="pd-lead">${escapeHtml(shortDesc)}</p>` +
      (badgePills ? `<div class="pd-hero-badges">${badgePills}</div>` : '') +
      renderActionButtons(project) +
      `</div>` +
      `<div class="pd-dash-kpis">` +
      `<div class="pd-kpi"><span class="pd-kpi-val">${project.tech.length}</span><span class="pd-kpi-lbl">Technologies</span></div>` +
      `<div class="pd-kpi"><span class="pd-kpi-val">${featuresCount}</span><span class="pd-kpi-lbl">Core Features</span></div>` +
      `<div class="pd-kpi"><span class="pd-kpi-val">${screenshots.length || epsCount || '—'}</span><span class="pd-kpi-lbl">${screenshots.length ? 'Screenshots' : epsCount ? 'Endpoints' : 'Status'}</span></div>` +
      `<div class="pd-kpi"><span class="pd-kpi-val">${project.detailData ? 'Full' : 'Brief'}</span><span class="pd-kpi-lbl">Case Study</span></div>` +
      `</div></header>`
    );
  }

  if (project.layout === 'discord') {
    const initials = project.title.slice(0, 2).toUpperCase();
    return (
      `<header class="pd-hero pd-hero-discord">` +
      `<div class="pd-bot-avatar" aria-hidden="true">${escapeHtml(initials)}</div>` +
      `<div class="pd-bot-info">` +
      `<div class="pd-bot-name-row">` +
      `<h1 class="pd-title">${escapeHtml(project.title)}</h1>` +
      `<span class="pd-bot-tag">APP</span>` +
      (cmdsCount ? `<span class="pd-chip">${cmdsCount} Commands</span>` : '') +
      `</div>` +
      `<p class="pd-lead">${escapeHtml(shortDesc)}</p>` +
      (badgePills ? `<div class="pd-hero-badges">${badgePills}</div>` : '') +
      renderActionButtons(project) +
      `</div></header>`
    );
  }

  // Default: 'showcase'
  const leadShot = screenshots[0];
  return (
    `<header class="pd-hero pd-hero-showcase">` +
    `<div class="pd-showcase-copy">` +
    `<div class="pd-hero-top">` +
    `<span class="pd-kicker">// ${escapeHtml(categoryLabel(project.category))}</span>` +
    (project.badge ? `<span class="pd-hero-badge">${escapeHtml(project.badge)}</span>` : '') +
    `</div>` +
    `<h1 class="pd-title">${escapeHtml(project.title)}</h1>` +
    `<p class="pd-lead">${escapeHtml(shortDesc)}</p>` +
    (badges.length
      ? `<div class="pd-hero-badges">${badges
          .slice(0, 4)
          .map((b) => `<span class="pd-chip">${escapeHtml(b)}</span>`)
          .join('')}</div>`
      : '') +
    renderActionButtons(project) +
    `</div>` +
    (leadShot
      ? `<button type="button" class="pd-hero-preview" data-shot-idx="0" title="Click to view gallery">` +
        `<img src="${leadShot.src}" alt="${escapeHtml(leadShot.caption)}" />` +
        `<span class="pd-hero-preview-cap">${escapeHtml(leadShot.caption)} &middot; ${screenshots.length} shots</span>` +
        `</button>`
      : '') +
    `</header>`
  );
}

function renderProjectCard(project: ProjectEntry, isFeaturedSlot: boolean): string {
  const shotsCount = resolveScreenshots(project).length;
  const maxPills = 3;
  const shownTech = project.tech.slice(0, maxPills);
  const extraTech = Math.max(0, project.tech.length - maxPills);
  const styleAttr = `--p-accent:${project.theme.accent};--p-accent-2:${project.theme.accentSecondary};`;
  const pType = projectTypeOf(project);
  const chipLabel = pType === 'software' ? categoryLabel(project.category) : projectTypeMeta(pType).shortLabel;

  return (
    `<button type="button" class="proj-card${isFeaturedSlot ? ' proj-card-featured' : ''}" data-open-slug="${escapeHtml(project.slug)}" style="${styleAttr}">` +
    `<div class="proj-card-stripe" aria-hidden="true"></div>` +
    `<div class="proj-card-meta-row">` +
    `<span class="proj-cat-chip">${escapeHtml(chipLabel)}</span>` +
    (project.badge
      ? `<span class="proj-badge-chip">${escapeHtml(project.badge)}</span>`
      : isFeaturedSlot
        ? `<span class="proj-badge-chip">Featured</span>`
        : '') +
    `</div>` +
    `<div class="proj-card-title">${escapeHtml(project.title)}</div>` +
    `<p class="proj-card-desc">${escapeHtml(project.description)}</p>` +
    `<div class="proj-card-tech">` +
    shownTech.map((t) => `<span class="proj-tech-pill">${escapeHtml(t)}</span>`).join('') +
    (extraTech > 0 ? `<span class="proj-tech-pill proj-tech-more">+${extraTech}</span>` : '') +
    `</div>` +
    `<div class="proj-card-foot">` +
    `<span class="proj-card-info">${
      shotsCount > 0 ? `${shotsCount} screenshots` : project.detailData ? 'Case study' : 'Overview'
    }</span>` +
    `<span class="proj-card-cta">Open &rarr;</span>` +
    `</div>` +
    `</button>`
  );
}

export function buildProjectsApp(container: HTMLElement, hooks: ProjectsAppHooks): () => void {
  const allProjects = getSortedProjects() as unknown as ProjectEntry[];
  const featuredProjects = getFeaturedProjects() as unknown as ProjectEntry[];
  const ac = new AbortController();
  const { signal } = ac;

  let view: ViewState = { type: 'explorer' };
  const history: ViewState[] = [];
  let activeType: ProjectType = 'software';
  let activeSoftwareCategory = 'all';
  if (hooks.initialProject) {
    const targetSlug = hooks.initialProject.toLowerCase().trim();
    const matched = allProjects.find((p) => p.slug.toLowerCase() === targetSlug);
    if (matched) {
      activeType = projectTypeOf(matched);
      history.push({ type: 'explorer' });
      view = { type: 'detail', slug: matched.slug, tab: 'overview' };
    }
  }
  let searchQuery = '';
  let cmdFilter = '';
  let cmdCat = 'all';
  let lightbox: { images: ResolvedScreenshot[]; index: number } | null = null;

  container.innerHTML = `<div class="proj-app"></div>`;
  const appRoot = container.querySelector('.proj-app') as HTMLElement;

  function matchesSearch(p: ProjectEntry, q: string): boolean {
    if (!q) return true;
    const hay = [
      p.title,
      p.description,
      p.badge || '',
      projectTypeMeta(projectTypeOf(p)).label,
      categoryLabel(p.category),
      ...p.tech,
    ]
      .join(' ')
      .toLowerCase();
    return hay.includes(q);
  }

  function renderExplorerBody(bodyEl: HTMLElement) {
    const q = searchQuery.trim().toLowerCase();
    const showFeatured = !q && featuredProjects.length > 0;

    const totalByType = new Map<ProjectType, number>();
    const matchesByType = new Map<ProjectType, ProjectEntry[]>();
    for (const t of PROJECT_TYPES) {
      const tid = t.id as ProjectType;
      const allOfType = allProjects.filter((p) => projectTypeOf(p) === tid);
      totalByType.set(tid, allOfType.length);
      matchesByType.set(
        tid,
        allOfType.filter((p) => matchesSearch(p, q))
      );
    }

    const activeMeta = projectTypeMeta(activeType);
    const activeTypeMatches = matchesByType.get(activeType) || [];
    const totalInActiveType = totalByType.get(activeType) || 0;

    // Software-only sub-category counts (scoped strictly to Software Projects)
    const softwareSubCounts = new Map<string, number>();
    if (activeType === 'software') {
      for (const p of activeTypeMatches) {
        softwareSubCounts.set(p.category, (softwareSubCounts.get(p.category) || 0) + 1);
      }
    }

    const visibleProjects =
      activeType === 'software' && activeSoftwareCategory !== 'all'
        ? activeTypeMatches.filter((p) => p.category === activeSoftwareCategory)
        : activeTypeMatches;

    const typeTabsHtml =
      `<div class="proj-type-tabs" role="tablist" aria-label="Project sections">` +
      PROJECT_TYPES.map((t) => {
        const tid = t.id as ProjectType;
        const isActive = activeType === tid;
        const count = (matchesByType.get(tid) || []).length;
        return (
          `<button type="button" role="tab" id="projTypeTab-${escapeHtml(tid)}" ` +
          `class="proj-type-tab${isActive ? ' active' : ''}" ` +
          `data-proj-type="${escapeHtml(tid)}" ` +
          `aria-selected="${isActive ? 'true' : 'false'}" ` +
          `aria-controls="projTypePanel-${escapeHtml(tid)}">` +
          `<span>${escapeHtml(t.label)}</span>` +
          `<span class="proj-type-count">${count}</span>` +
          `</button>`
        );
      }).join('') +
      `</div>`;

    const softwareSubcatsHtml =
      activeType === 'software'
        ? `<div class="proj-cats proj-subcats" role="group" aria-label="Software project categories">` +
          `<button type="button" class="proj-cat-btn${activeSoftwareCategory === 'all' ? ' active' : ''}" data-cat="all">All <span class="proj-cat-count">${activeTypeMatches.length}</span></button>` +
          PROJECT_CATEGORIES.map((c) => {
            const count = softwareSubCounts.get(c.id) || 0;
            return `<button type="button" class="proj-cat-btn${activeSoftwareCategory === c.id ? ' active' : ''}" data-cat="${escapeHtml(c.id)}">${escapeHtml(c.label)} <span class="proj-cat-count">${count}</span></button>`;
          }).join('') +
          `</div>`
        : '';

    let panelBodyHtml = '';
    if (visibleProjects.length > 0) {
      panelBodyHtml = `<div class="proj-grid">${visibleProjects
        .map((p) => renderProjectCard(p, false))
        .join('')}</div>`;
    } else if (!q && totalInActiveType === 0) {
      panelBodyHtml =
        `<div class="proj-empty-type">` +
        `<div class="proj-empty-badge">// ${escapeHtml(activeMeta.shortLabel.toLowerCase())}</div>` +
        `<h3 class="proj-empty-title">${escapeHtml(activeMeta.emptyTitle)}</h3>` +
        `<p class="proj-empty-desc">${escapeHtml(activeMeta.emptyDescription)}</p>` +
        `</div>`;
    } else {
      const otherHits = PROJECT_TYPES.filter((t) => {
        const tid = t.id as ProjectType;
        return tid !== activeType && (matchesByType.get(tid) || []).length > 0;
      });
      const switchBtns = otherHits
        .map((t) => {
          const tid = t.id as ProjectType;
          const cnt = (matchesByType.get(tid) || []).length;
          return `<button type="button" class="proj-reset-btn" data-proj-type="${escapeHtml(tid)}">View ${escapeHtml(t.label)} (${cnt})</button>`;
        })
        .join('');
      panelBodyHtml =
        `<div class="proj-empty">` +
        `No ${escapeHtml(activeMeta.label.toLowerCase())} match your filter.` +
        switchBtns +
        `<button type="button" class="proj-reset-btn" id="projResetFilters">Reset filters</button>` +
        `</div>`;
    }

    const sectionTitle =
      activeType === 'software' && activeSoftwareCategory !== 'all'
        ? `${activeMeta.label} · ${categoryLabel(activeSoftwareCategory)} (${visibleProjects.length})`
        : `${activeMeta.label} (${visibleProjects.length})`;

    bodyEl.innerHTML =
      (showFeatured
        ? `<section class="proj-section">` +
          `<div class="proj-section-head">` +
          `<h2 class="proj-sec-title">Featured Projects</h2>` +
          `<span class="proj-sec-note">Top ${featuredProjects.length} picks &middot; also listed below</span>` +
          `</div>` +
          `<div class="proj-grid proj-grid-featured">${featuredProjects
            .map((p) => renderProjectCard(p, true))
            .join('')}</div>` +
          `</section>`
        : '') +
      typeTabsHtml +
      `<section class="proj-section proj-type-panel" role="tabpanel" id="projTypePanel-${escapeHtml(activeType)}" aria-labelledby="projTypeTab-${escapeHtml(activeType)}">` +
      `<div class="proj-section-head">` +
      `<h2 class="proj-sec-title">${escapeHtml(sectionTitle)}</h2>` +
      `<span class="proj-sec-note">${escapeHtml(activeMeta.description)}</span>` +
      `</div>` +
      softwareSubcatsHtml +
      panelBodyHtml +
      `</section>`;
  }

  function renderExplorer() {
    appRoot.innerHTML =
      `<div class="proj-explorer">` +
      `  <div class="proj-topbar">` +
      `    <div class="proj-topbar-row">` +
      `      <div class="proj-brand">` +
      `        <span class="app-kicker">// projects</span>` +
      `        <h1>Project Explorer</h1>` +
      `      </div>` +
      `      <div class="proj-search-wrap">` +
      `        <input type="search" id="projSearch" class="proj-search" placeholder="Search projects, tech, badges..." value="${escapeHtml(searchQuery)}" aria-label="Search projects" />` +
      `      </div>` +
      `    </div>` +
      `  </div>` +
      `  <div class="proj-scroll" id="projExplorerBody"></div>` +
      `</div>`;

    const bodyEl = appRoot.querySelector('#projExplorerBody') as HTMLElement;
    renderExplorerBody(bodyEl);

    const searchInput = appRoot.querySelector('#projSearch') as HTMLInputElement;
    searchInput.addEventListener(
      'input',
      () => {
        searchQuery = searchInput.value;
        renderExplorerBody(bodyEl);
      },
      { signal }
    );
  }

  function renderDetailTabContent(project: ProjectEntry, tabId: string, screenshots: ResolvedScreenshot[]): string {
    switch (tabId) {
      case 'features':
        return renderFeaturesTab(project);
      case 'gallery':
        return renderGalleryTab(screenshots);
      case 'architecture':
        return renderArchitectureTab(project);
      case 'reference':
        return renderReferenceTab(project, cmdFilter, cmdCat);
      case 'roadmap':
        return renderRoadmapTab(project);
      default:
        return renderOverviewTab(project);
    }
  }

  function renderRelatedFooter(project: ProjectEntry): string {
    const d = rec(project.detailData);
    const rawRelated = arr<string>(d?.relatedProjects);
    const resolved = rawRelated
      .map((name) => findRelatedProject(name, allProjects))
      .filter((p): p is ProjectEntry => Boolean(p && p.slug !== project.slug));
    // Dedupe by slug
    const seen = new Set<string>();
    const unique = resolved.filter((p) => {
      if (seen.has(p.slug)) return false;
      seen.add(p.slug);
      return true;
    });
    if (!unique.length) return '';

    return (
      `<section class="pd-section pd-related">` +
      `<h2 class="pd-sec-title">Related Projects</h2>` +
      `<div class="pd-related-grid">` +
      unique
        .slice(0, 4)
        .map(
          (rp) =>
            `<button type="button" class="pd-related-card" data-open-slug="${escapeHtml(rp.slug)}" style="--p-accent:${rp.theme.accent};--p-accent-2:${rp.theme.accentSecondary};">` +
            `<span class="pd-related-stripe"></span>` +
            `<span class="pd-card-title">${escapeHtml(rp.title)}</span>` +
            `<span class="pd-muted">${escapeHtml(categoryLabel(rp.category))}</span>` +
            `</button>`
        )
        .join('') +
      `</div></section>`
    );
  }

  function getHardwareDetail(project: ProjectEntry): Record<string, unknown> | null {
  return rec(rec(project.detailData)?.hardwareDetail);
}

const HARDWARE_DETAIL_TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'circuit', label: 'Hardware & Circuit' },
  { id: 'firmware', label: 'Firmware & Edge AI' },
  { id: 'challenges', label: 'Challenges & Roadmap' },
];

function renderHardwareHero(project: ProjectEntry, hw: Record<string, unknown>): string {
  const d = rec(project.detailData);
  const tagline = str(hw.tagline);
  const shortDesc = str(d?.shortDescription) || project.description;
  const badgeNorm = project.badge ? project.badge.replace(/[^\w\s-]+/g, '').trim().toLowerCase() : '';
  const badges = arr<Record<string, unknown>>(d?.badges)
    .map((b) => str(b.text))
    .filter((b) => Boolean(b) && b.toLowerCase() !== badgeNorm);
  const telemetry = arr<Record<string, unknown>>(hw.telemetry);

  const badgePills =
    (project.badge ? `<span class="pd-hero-badge">${escapeHtml(project.badge)}</span>` : '') +
    badges
      .slice(0, 4)
      .map((b) => `<span class="pd-chip">${escapeHtml(b)}</span>`)
      .join('');

  return (
    `<header class="pd-hero pd-hero-hardware">` +
    `<div class="pd-hw-hero-main">` +
    `<div class="pd-hero-top">` +
    `<span class="pd-kicker">// hardware project</span>` +
    (badgePills ? `<div class="pd-hero-badges">${badgePills}</div>` : '') +
    `</div>` +
    `<h1 class="pd-title">${escapeHtml(project.title)}</h1>` +
    (tagline ? `<p class="pd-hw-tagline">${escapeHtml(tagline)}</p>` : '') +
    `<p class="pd-lead">${escapeHtml(shortDesc)}</p>` +
    renderActionButtons(project) +
    `</div>` +
    (telemetry.length
      ? `<div class="pd-hw-telemetry">` +
        telemetry
          .map(
            (m) =>
              `<div class="pd-hw-kpi">` +
              `<span class="pd-hw-kpi-lbl">${escapeHtml(str(m.label))}</span>` +
              `<span class="pd-hw-kpi-val">${escapeHtml(str(m.value))}</span>` +
              (str(m.detail) ? `<span class="pd-hw-kpi-sub">${escapeHtml(str(m.detail))}</span>` : '') +
              `</div>`
          )
          .join('') +
        `</div>`
      : '') +
    `</header>`
  );
}

function renderHardwareTabContent(project: ProjectEntry, hw: Record<string, unknown>, tabId: string): string {
  if (tabId === 'architecture') {
    const arch = rec(hw.systemArchitecture);
    const nodes = arr<Record<string, unknown>>(arch?.nodes);
    const stages = arr<Record<string, unknown>>(arch?.stages);
    return (
      `<div class="pd-section">` +
      `<h2 class="pd-sec-title">End-to-End System Architecture</h2>` +
      (str(arch?.intro) ? `<p class="pd-text">${escapeHtml(str(arch?.intro))}</p>` : '') +
      (nodes.length
        ? `<div class="pd-cards-grid pd-hw-nodes">` +
          nodes
            .map(
              (n) =>
                `<div class="pd-card pd-card-highlight">` +
                `<div class="pd-card-title">${escapeHtml(str(n.name))}</div>` +
                `<p class="pd-text pd-hw-mono">${escapeHtml(str(n.detail))}</p>` +
                `</div>`
            )
            .join('') +
          `</div>`
        : '') +
      `<div class="pd-flow-steps">` +
      stages
        .map((st, idx) => {
          const num = st.step !== undefined ? String(st.step) : String(idx + 1);
          const subStages = arr<Record<string, unknown>>(st.subStages);
          return (
            `<div class="pd-flow-step">` +
            `<span class="pd-step-num">${escapeHtml(num)}</span>` +
            `<div class="pd-step-body">` +
            `<div class="pd-card-title">${escapeHtml(str(st.title))}</div>` +
            `<p class="pd-text">${escapeHtml(str(st.description))}</p>` +
            (subStages.length
              ? `<div class="pd-hw-substages">` +
                subStages
                  .map(
                    (ss) =>
                      `<div class="pd-hw-substage">` +
                      `<span class="pd-chip">${escapeHtml(str(ss.stage))}</span>` +
                      `<div class="pd-card-title">${escapeHtml(str(ss.title))}</div>` +
                      `<p class="pd-text">${escapeHtml(str(ss.description))}</p>` +
                      `</div>`
                  )
                  .join('') +
                `</div>`
              : '') +
            `</div></div>`
          );
        })
        .join('') +
      `</div></div>`
    );
  }

  if (tabId === 'circuit') {
    const he = rec(hw.hardwareEngineering);
    const bom = arr<Record<string, unknown>>(he?.bom);
    const spot = rec(he?.circuitSpotlight);
    return (
      `<div class="pd-section">` +
      `<h2 class="pd-sec-title">Bill of Materials &amp; Pinout Map</h2>` +
      `<div class="pd-hw-table-wrap">` +
      `<table class="pd-hw-table">` +
      `<thead><tr><th>Component</th><th>Role</th><th>Pin Mapping</th><th>Key Specs &amp; Electrical Notes</th></tr></thead>` +
      `<tbody>` +
      bom
        .map(
          (row) =>
            `<tr>` +
            `<td><strong>${escapeHtml(str(row.component))}</strong></td>` +
            `<td>${escapeHtml(str(row.role))}</td>` +
            `<td><code class="pd-hw-pin">${escapeHtml(str(row.pinMapping))}</code></td>` +
            `<td>${escapeHtml(str(row.specs))}</td>` +
            `</tr>`
        )
        .join('') +
      `</tbody></table></div></div>` +
      (spot
        ? `<div class="pd-section">` +
          `<h2 class="pd-sec-title">${escapeHtml(str(spot.title))}</h2>` +
          `<div class="pd-card pd-hw-circuit">` +
          `<p class="pd-text">${escapeHtml(str(spot.summary))}</p>` +
          (str(spot.formula)
            ? `<div class="pd-hw-formula"><code>${escapeHtml(str(spot.formula))}</code></div>`
            : '') +
          (str(spot.wiringDiagram)
            ? `<div class="pd-code-block"><div class="pd-code-head"><span>Breadboard UART Divider Schematic</span><span class="pd-chip">5V → 3.33V</span></div><pre><code>${escapeHtml(str(spot.wiringDiagram))}</code></pre></div>`
            : '') +
          (str(spot.electricalNotes)
            ? `<p class="pd-text">${escapeHtml(str(spot.electricalNotes))}</p>`
            : '') +
          `</div></div>`
        : '')
    );
  }

  if (tabId === 'firmware') {
    const modules = arr<Record<string, unknown>>(hw.softwareFirmware);
    return (
      `<div class="pd-section">` +
      `<h2 class="pd-sec-title">Embedded Firmware &amp; Edge-AI Software Architecture</h2>` +
      `<div class="pd-hw-modules">` +
      modules
        .map((mod) => {
          const pts = arr<Record<string, unknown>>(mod.points);
          return (
            `<div class="pd-card">` +
            `<div class="pd-card-top">` +
            `<span class="pd-card-title">${escapeHtml(str(mod.title))}</span>` +
            (str(mod.file) ? `<span class="pd-chip">${escapeHtml(str(mod.file))}</span>` : '') +
            `</div>` +
            (str(mod.badge) ? `<div class="pd-muted">${escapeHtml(str(mod.badge))}</div>` : '') +
            `<p class="pd-text">${escapeHtml(str(mod.intro))}</p>` +
            `<ul class="pd-list">` +
            pts
              .map(
                (pt) =>
                  `<li><strong>${escapeHtml(str(pt.label))}</strong> — ${escapeHtml(str(pt.detail))}</li>`
              )
              .join('') +
            `</ul></div>`
          );
        })
        .join('') +
      `</div></div>`
    );
  }

  if (tabId === 'challenges') {
    const challenges = arr<Record<string, unknown>>(hw.engineeringChallenges);
    const roadmap = rec(hw.roadmap);
    const rmItems = arr<Record<string, unknown>>(roadmap?.items);
    return (
      `<div class="pd-section">` +
      `<h2 class="pd-sec-title">Key Engineering Challenges &amp; Design Decisions (${challenges.length})</h2>` +
      `<div class="pd-feature-stack">` +
      challenges
        .map((ch) => {
          const subs = arr<Record<string, unknown>>(ch.subPoints);
          return (
            `<article class="pd-card">` +
            `<h3 class="pd-card-title">${escapeHtml(str(ch.title))}</h3>` +
            `<p class="pd-text">${escapeHtml(str(ch.description))}</p>` +
            (subs.length
              ? `<div class="pd-hw-subpoints">` +
                subs
                  .map(
                    (sp) =>
                      `<div class="pd-hw-subpoint">` +
                      `<strong>${escapeHtml(str(sp.label))}</strong>` +
                      `<p class="pd-text">${escapeHtml(str(sp.detail))}</p>` +
                      `</div>`
                  )
                  .join('') +
                `</div>`
              : '') +
            `</article>`
          );
        })
        .join('') +
      `</div></div>` +
      (rmItems.length
        ? `<div class="pd-section">` +
          `<h2 class="pd-sec-title">Future Roadmap &amp; Scalability</h2>` +
          (str(roadmap?.intro) ? `<p class="pd-text">${escapeHtml(str(roadmap?.intro))}</p>` : '') +
          `<div class="pd-cards-grid">` +
          rmItems
            .map(
              (it) =>
                `<div class="pd-card pd-card-highlight">` +
                `<div class="pd-card-title">${escapeHtml(str(it.title))}</div>` +
                `<p class="pd-text">${escapeHtml(str(it.description))}</p>` +
                `</div>`
            )
            .join('') +
          `</div></div>`
        : '')
    );
  }

  // Default: 'overview'
  const ov = rec(hw.overview);
  const pillars = arr<Record<string, unknown>>(ov?.pillars);
  return (
    `<div class="pd-section">` +
    `<h2 class="pd-sec-title">Overview &amp; The Problem</h2>` +
    `<div class="pd-card">` +
    `<p class="pd-text pd-text-lg">${escapeHtml(str(ov?.problem))}</p>` +
    (str(ov?.bridgeIntro)
      ? `<p class="pd-text"><strong>${escapeHtml(str(ov?.bridgeIntro))}</strong></p>`
      : '') +
    `</div>` +
    (pillars.length
      ? `<div class="pd-cards-grid">` +
        pillars
          .map(
            (p, idx) =>
              `<div class="pd-card pd-card-highlight">` +
              `<span class="pd-chip">Stage 0${idx + 1}</span>` +
              `<h3 class="pd-card-title">${escapeHtml(str(p.title))}</h3>` +
              `<p class="pd-text">${escapeHtml(str(p.description))}</p>` +
              `</div>`
          )
          .join('') +
        `</div>`
      : '') +
    `</div>` +
    `<div class="pd-section">` +
    `<h2 class="pd-sec-title">Hardware &amp; Edge Tech Stack (${project.tech.length})</h2>` +
    `<div class="pd-pill-wrap">${project.tech
      .map((t) => `<span class="pd-tech-pill">${escapeHtml(t)}</span>`)
      .join('')}</div></div>`
  );
}

function renderSoftwareProjectDetail(project: ProjectEntry, requestedTab: string) {
    const screenshots = resolveScreenshots(project);
    const tabs = getDetailTabs(project, screenshots);
    const activeTab = tabs.some((t) => t.id === requestedTab) ? requestedTab : 'overview';
    view = { type: 'detail', slug: project.slug, tab: activeTab };

    const t = project.theme;
    const pType = projectTypeOf(project);
    const styleVars = `--p-accent:${t.accent};--p-accent-2:${t.accentSecondary};--p-bg:${t.bg};--p-surface:${t.surface};--p-border:${t.border};`;

    appRoot.innerHTML =
      `<div class="proj-detail" data-project-type="${escapeHtml(pType)}" data-layout="${escapeHtml(project.layout)}" data-btn="${escapeHtml(t.buttonStyle)}" style="${styleVars}">` +
      `  <div class="pd-nav">` +
      `    <button type="button" class="pd-back-btn" id="pdBack">&larr; Back</button>` +
      `    <div class="pd-crumb"><span>Projects</span><span>/</span><strong>${escapeHtml(project.title)}</strong></div>` +
      `    <span class="pd-layout-tag">${escapeHtml(project.layout)}</span>` +
      `  </div>` +
      `  <div class="pd-scroll" id="pdScroll">` +
      renderLayoutHero(project, screenshots) +
      (tabs.length > 1
        ? `<div class="pd-tabs" role="tablist">${tabs
            .map(
              (tab) =>
                `<button type="button" class="pd-tab${tab.id === activeTab ? ' active' : ''}" data-pd-tab="${escapeHtml(tab.id)}">${escapeHtml(tab.label)}</button>`
            )
            .join('')}</div>`
        : '') +
      `    <div class="pd-tab-panel" id="pdTabPanel">` +
      renderDetailTabContent(project, activeTab, screenshots) +
      `    </div>` +
      renderRelatedFooter(project) +
      `  </div>` +
      `</div>`;

    wireCommandSearch(project, screenshots);
  }

  /**
   * Hardware project detail renderer.
   * Renders the dedicated hardware case-study view (telemetry KPIs, BOM & Pinout table,
   * voltage divider circuit spotlight, firmware vs. edge-AI split, challenges & roadmap)
   * when `detailData.hardwareDetail` is present; falls back to the software layout otherwise.
   */
  function renderHardwareProjectDetail(project: ProjectEntry, requestedTab: string) {
    const hw = getHardwareDetail(project);
    if (!hw) {
      renderSoftwareProjectDetail(project, requestedTab);
      return;
    }

    const activeTab = HARDWARE_DETAIL_TABS.some((t) => t.id === requestedTab) ? requestedTab : 'overview';
    view = { type: 'detail', slug: project.slug, tab: activeTab };

    const t = project.theme;
    const styleVars = `--p-accent:${t.accent};--p-accent-2:${t.accentSecondary};--p-bg:${t.bg};--p-surface:${t.surface};--p-border:${t.border};`;

    appRoot.innerHTML =
      `<div class="proj-detail" data-project-type="hardware" data-layout="hardware" data-btn="${escapeHtml(t.buttonStyle)}" style="${styleVars}">` +
      `  <div class="pd-nav">` +
      `    <button type="button" class="pd-back-btn" id="pdBack">&larr; Back</button>` +
      `    <div class="pd-crumb"><span>Projects</span><span>/</span><span>Hardware</span><span>/</span><strong>${escapeHtml(project.title)}</strong></div>` +
      `    <span class="pd-layout-tag">hardware</span>` +
      `  </div>` +
      `  <div class="pd-scroll" id="pdScroll">` +
      renderHardwareHero(project, hw) +
      `    <div class="pd-tabs" role="tablist">${HARDWARE_DETAIL_TABS.map(
        (tab) =>
          `<button type="button" class="pd-tab${tab.id === activeTab ? ' active' : ''}" data-pd-tab="${escapeHtml(tab.id)}">${escapeHtml(tab.label)}</button>`
      ).join('')}</div>` +
      `    <div class="pd-tab-panel" id="pdTabPanel">` +
      renderHardwareTabContent(project, hw, activeTab) +
      `    </div>` +
      renderRelatedFooter(project) +
      `  </div>` +
      `</div>`;
  }

  /**
   * Automation project detail renderer.
   * Currently delegates to the software detail layout; will be replaced with
   * automation-specific sections (triggers/crons, workflow graph, integrations, logs) once provided.
   */
  function renderAutomationProjectDetail(project: ProjectEntry, requestedTab: string) {
    renderSoftwareProjectDetail(project, requestedTab);
  }

  function renderDetail(slug: string, requestedTab: string) {
    const project = allProjects.find((p) => p.slug === slug);
    if (!project) {
      view = { type: 'explorer' };
      render();
      return;
    }

    switch (projectTypeOf(project)) {
      case 'hardware':
        renderHardwareProjectDetail(project, requestedTab);
        return;
      case 'automation':
        renderAutomationProjectDetail(project, requestedTab);
        return;
      case 'software':
      default:
        renderSoftwareProjectDetail(project, requestedTab);
    }
  }

  function wireCommandSearch(project: ProjectEntry, screenshots: ResolvedScreenshot[]) {
    const cmdInput = appRoot.querySelector('#pdCmdSearch') as HTMLInputElement | null;
    if (!cmdInput) return;
    cmdInput.addEventListener(
      'input',
      () => {
        cmdFilter = cmdInput.value;
        const pos = cmdInput.selectionStart ?? cmdFilter.length;
        const panel = appRoot.querySelector('#pdTabPanel') as HTMLElement | null;
        if (!panel) return;
        panel.innerHTML = renderDetailTabContent(project, 'reference', screenshots);
        wireCommandSearch(project, screenshots);
        const nextInput = appRoot.querySelector('#pdCmdSearch') as HTMLInputElement | null;
        if (nextInput) {
          nextInput.focus({ preventScroll: true });
          nextInput.setSelectionRange(pos, pos);
        }
      },
      { signal }
    );
  }

  function renderLightbox() {
    const existing = appRoot.querySelector('.proj-lightbox');
    if (existing) existing.remove();
    if (!lightbox || !lightbox.images.length) return;

    const item = lightbox.images[lightbox.index];
    const el = document.createElement('div');
    el.className = 'proj-lightbox';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.innerHTML =
      `<div class="proj-lb-backdrop" data-lb-close="1"></div>` +
      `<div class="proj-lb-dialog">` +
      `  <div class="proj-lb-bar">` +
      `    <span class="proj-lb-counter">${lightbox.index + 1} / ${lightbox.images.length}${
        item.category ? ` &middot; ${escapeHtml(item.category)}` : ''
      }</span>` +
      `    <button type="button" class="proj-lb-close" data-lb-close="1" aria-label="Close lightbox">&times;</button>` +
      `  </div>` +
      `  <div class="proj-lb-stage">` +
      (lightbox.images.length > 1
        ? `<button type="button" class="proj-lb-nav proj-lb-prev" data-lb-step="-1" aria-label="Previous screenshot">&lsaquo;</button>`
        : '') +
      `    <img src="${item.src}" alt="${escapeHtml(item.caption)}" />` +
      (lightbox.images.length > 1
        ? `<button type="button" class="proj-lb-nav proj-lb-next" data-lb-step="1" aria-label="Next screenshot">&rsaquo;</button>`
        : '') +
      `  </div>` +
      `  <div class="proj-lb-caption">` +
      `    <strong>${escapeHtml(item.caption)}</strong>` +
      (item.description ? `<span>${escapeHtml(item.description)}</span>` : '') +
      `  </div>` +
      `</div>`;
    appRoot.appendChild(el);
  }

  function openProject(slug: string) {
    history.push(view);
    cmdFilter = '';
    cmdCat = 'all';
    lightbox = null;
    view = { type: 'detail', slug, tab: 'overview' };
    render();
  }

  function goBack() {
    lightbox = null;
    cmdFilter = '';
    cmdCat = 'all';
    const prev = history.pop();
    view = prev || { type: 'explorer' };
    render();
  }

  function render() {
    if (view.type === 'explorer') {
      renderExplorer();
    } else {
      renderDetail(view.slug, view.tab);
    }
    if (lightbox) renderLightbox();
  }

  // Event delegation across Explorer, Detail, Tabs, Commands, and Lightbox
  appRoot.addEventListener(
    'click',
    (e) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      // Lightbox controls
      if (target.closest('[data-lb-close]')) {
        lightbox = null;
        renderLightbox();
        return;
      }
      const stepBtn = target.closest('[data-lb-step]') as HTMLElement | null;
      if (stepBtn && lightbox) {
        const delta = Number(stepBtn.getAttribute('data-lb-step')) || 0;
        lightbox.index = (lightbox.index + delta + lightbox.images.length) % lightbox.images.length;
        renderLightbox();
        return;
      }

      // Open project card (from Explorer or Related Projects)
      const cardBtn = target.closest('[data-open-slug]') as HTMLElement | null;
      if (cardBtn) {
        const slug = cardBtn.getAttribute('data-open-slug');
        if (slug) openProject(slug);
        return;
      }

      // Back button
      if (target.closest('#pdBack')) {
        goBack();
        return;
      }

      // Project-type section tab switcher (Software / Hardware / Automations)
      const typeTabBtn = target.closest('[data-proj-type]') as HTMLElement | null;
      if (typeTabBtn && view.type === 'explorer') {
        const nextType = typeTabBtn.getAttribute('data-proj-type');
        if (nextType === 'software' || nextType === 'hardware' || nextType === 'automation') {
          activeType = nextType;
          const bodyEl = appRoot.querySelector('#projExplorerBody') as HTMLElement | null;
          if (bodyEl) renderExplorerBody(bodyEl);
        }
        return;
      }

      // Software sub-category filter in Explorer
      const catBtn = target.closest('[data-cat]') as HTMLElement | null;
      if (catBtn && view.type === 'explorer') {
        activeSoftwareCategory = catBtn.getAttribute('data-cat') || 'all';
        const bodyEl = appRoot.querySelector('#projExplorerBody') as HTMLElement | null;
        if (bodyEl) renderExplorerBody(bodyEl);
        return;
      }

      // Reset empty search filters
      if (target.closest('#projResetFilters')) {
        activeSoftwareCategory = 'all';
        searchQuery = '';
        renderExplorer();
        return;
      }

      // Detail section tab switcher
      const tabBtn = target.closest('[data-pd-tab]') as HTMLElement | null;
      if (tabBtn && view.type === 'detail') {
        const nextTab = tabBtn.getAttribute('data-pd-tab') || 'overview';
        const project = allProjects.find((p) => p.slug === (view as { slug: string }).slug);
        if (!project) return;
        view = { type: 'detail', slug: project.slug, tab: nextTab };
        appRoot.querySelectorAll('[data-pd-tab]').forEach((b) => {
          b.classList.toggle('active', b.getAttribute('data-pd-tab') === nextTab);
        });
        const panel = appRoot.querySelector('#pdTabPanel') as HTMLElement | null;
        if (panel) {
          const hw = projectTypeOf(project) === 'hardware' ? getHardwareDetail(project) : null;
          if (hw) {
            panel.innerHTML = renderHardwareTabContent(project, hw, nextTab);
          } else {
            const screenshots = resolveScreenshots(project);
            panel.innerHTML = renderDetailTabContent(project, nextTab, screenshots);
            wireCommandSearch(project, screenshots);
          }
        }
        return;
      }

      // Discord command category pill
      const cmdCatBtn = target.closest('[data-cmd-cat]') as HTMLElement | null;
      if (cmdCatBtn && view.type === 'detail') {
        cmdCat = cmdCatBtn.getAttribute('data-cmd-cat') || 'all';
        const project = allProjects.find((p) => p.slug === (view as { slug: string }).slug);
        if (!project) return;
        const screenshots = resolveScreenshots(project);
        const panel = appRoot.querySelector('#pdTabPanel') as HTMLElement | null;
        if (panel) {
          panel.innerHTML = renderDetailTabContent(project, 'reference', screenshots);
          wireCommandSearch(project, screenshots);
        }
        return;
      }

      // Screenshot click -> open Lightbox
      const shotBtn = target.closest('[data-shot-idx]') as HTMLElement | null;
      if (shotBtn && view.type === 'detail') {
        const project = allProjects.find((p) => p.slug === (view as { slug: string }).slug);
        if (!project) return;
        const shots = resolveScreenshots(project);
        const idx = Number(shotBtn.getAttribute('data-shot-idx')) || 0;
        if (shots.length) {
          lightbox = { images: shots, index: Math.max(0, Math.min(shots.length - 1, idx)) };
          renderLightbox();
        }
        return;
      }

      // External URL button
      const extBtn = target.closest('[data-ext-url]') as HTMLElement | null;
      if (extBtn) {
        const url = extBtn.getAttribute('data-ext-url') || '';
        if (/^https?:\/\//i.test(url)) {
          hooks.openExternal(url);
        }
      }
    },
    { signal }
  );

  // Keyboard navigation for Lightbox
  window.addEventListener(
    'keydown',
    (e) => {
      if (!lightbox) return;
      if (e.key === 'Escape') {
        lightbox = null;
        renderLightbox();
      } else if (e.key === 'ArrowLeft' && lightbox.images.length > 1) {
        lightbox.index = (lightbox.index - 1 + lightbox.images.length) % lightbox.images.length;
        renderLightbox();
      } else if (e.key === 'ArrowRight' && lightbox.images.length > 1) {
        lightbox.index = (lightbox.index + 1) % lightbox.images.length;
        renderLightbox();
      }
    },
    { signal }
  );

  hooks.onApiReady?.({
    openProject: (slug: string) => {
      const target = slug.toLowerCase().trim();
      const matched = allProjects.find((p) => p.slug.toLowerCase() === target);
      if (matched) {
        activeType = projectTypeOf(matched);
        openProject(matched.slug);
      }
    },
  });

  render();

  return () => {
    ac.abort();
  };
}
