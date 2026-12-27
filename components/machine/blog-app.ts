import './blog-app.css';
import { estimateWordCount, getAllBlogPosts } from '@/lib/portfolio/blog';
import type { BlogCodeBlock, BlogPost, BlogSection } from '@/portfolio_data/blog';
import { escapeHtml, renderInlineHtml } from '@/lib/portfolio/legal-inline';
import { SITE_URL } from '@/config/constants';

export interface BlogAppHooks {
  openExternal: (url: string) => void;
  openApp: (appId: string, opts?: Record<string, string>) => void;
  openProject: (slug: string) => void;
  initialPost?: string | null;
}

export interface BlogAppHandle {
  cleanup: () => void;
  openPost: (slug: string) => void;
}

type BlogView =
  | { type: 'index' }
  | { type: 'article'; slug: string };

interface CategoryPalette {
  accent: string;
  accent2: string;
}

const CATEGORY_THEMES: Record<string, CategoryPalette> = {
  'full-stack & .net': { accent: '#6366F1', accent2: '#22D3EE' },
  'hardware & edge ai': { accent: '#F97316', accent2: '#FACC15' },
  'backend & voice ai': { accent: '#1FB5B8', accent2: '#7EDAD8' },
  'compilers & python': { accent: '#F59E0B', accent2: '#60A5FA' },
  'web architecture & seo': { accent: '#3CF28A', accent2: '#A78BFA' },
  'career & craft': { accent: '#F472B6', accent2: '#FBBF24' },
};

const DEFAULT_PALETTE: CategoryPalette = {
  accent: '#A78BFA',
  accent2: '#3CF28A',
};

function paletteFor(category: string): CategoryPalette {
  return CATEGORY_THEMES[category.toLowerCase().trim()] ?? DEFAULT_PALETTE;
}

function formatProse(text: string): string {
  return renderInlineHtml(text, {
    resolveLink: (href, label) => {
      const safeLabel = escapeHtml(label);
      if (/^https?:\/\//i.test(href)) {
        return `<a href="#" data-ext-url="${escapeHtml(href)}">${safeLabel}</a>`;
      }
      if (href.startsWith('/blog/')) {
        const slug = href.replace(/^\/blog\//, '').replace(/\/$/, '');
        return `<a href="#" data-open-post="${escapeHtml(slug)}">${safeLabel}</a>`;
      }
      if (href.startsWith('/projects/')) {
        const slug = href.replace(/^\/projects\//, '').replace(/\/$/, '');
        return `<a href="#" data-open-project="${escapeHtml(slug)}">${safeLabel}</a>`;
      }
      return `<a href="#" data-ext-url="${escapeHtml(SITE_URL + (href.startsWith('/') ? href : '/' + href))}">${safeLabel}</a>`;
    },
  });
}

function formatDate(iso: string): string {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return iso;
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const mo = months[Number(m[2]) - 1];
  if (!mo) return iso;
  return `${mo} ${Number(m[3])}, ${m[1]}`;
}

function renderCodeBlock(block: BlogCodeBlock, codeRegistry: string[]): string {
  const idx = codeRegistry.length;
  codeRegistry.push(block.code);
  return (
    `<figure class="blog-code">` +
    `  <figcaption class="blog-code-bar">` +
    `    <div class="blog-code-left">` +
    `      <span class="blog-code-dots" aria-hidden="true"><span></span><span></span><span></span></span>` +
    `      <span class="blog-code-cap">${escapeHtml(block.caption || 'Code snippet')}</span>` +
    `    </div>` +
    `    <div class="blog-code-right">` +
    `      <span class="blog-code-lang">${escapeHtml(block.language)}</span>` +
    `      <button type="button" class="blog-copy-btn" data-copy-code="${idx}">Copy</button>` +
    `    </div>` +
    `  </figcaption>` +
    `  <pre class="blog-code-pre"><code>${escapeHtml(block.code)}</code></pre>` +
    `</figure>`
  );
}

function renderSection(section: BlogSection, index: number, codeRegistry: string[]): string {
  const num = String(index + 1).padStart(2, '0');

  const paragraphsHtml = section.paragraphs
    .map((p) => `<p class="blog-p">${formatProse(p)}</p>`)
    .join('');

  const stepsHtml =
    section.numberedSteps && section.numberedSteps.length > 0
      ? `<ol class="blog-steps">` +
        section.numberedSteps
          .map(
            (step, sIdx) =>
              `<li class="blog-step-item">` +
              `<span class="blog-step-num">${sIdx + 1}</span>` +
              `<span>${formatProse(step)}</span>` +
              `</li>`
          )
          .join('') +
        `</ol>`
      : '';

  const bulletsHtml =
    section.bullets && section.bullets.length > 0
      ? `<ul class="blog-bullets">` +
        section.bullets.map((b) => `<li>${formatProse(b)}</li>`).join('') +
        `</ul>`
      : '';

  const tableHtml = section.table
    ? `<div class="blog-table-card">` +
      (section.table.caption ? `<div class="blog-table-cap">${escapeHtml(section.table.caption)}</div>` : '') +
      `<div class="blog-table-wrap"><table class="blog-table">` +
      `<thead><tr>${section.table.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr></thead>` +
      `<tbody>${section.table.rows
        .map(
          (row) =>
            `<tr>${row
              .map((cell, cIdx) => `<td${cIdx === 0 ? ' class="blog-td-lead"' : ''}>${formatProse(cell)}</td>`)
              .join('')}</tr>`
        )
        .join('')}</tbody>` +
      `</table></div></div>`
    : '';

  const codeHtml = section.codeBlock ? renderCodeBlock(section.codeBlock, codeRegistry) : '';

  const subsectionsHtml =
    section.subsections && section.subsections.length > 0
      ? section.subsections
          .map(
            (sub) =>
              `<div class="blog-sub">` +
              `  <h3 class="blog-h3">${escapeHtml(sub.heading)}</h3>` +
              sub.paragraphs.map((sp) => `<p class="blog-p">${formatProse(sp)}</p>`).join('') +
              (sub.bullets && sub.bullets.length > 0
                ? `<ul class="blog-bullets">${sub.bullets.map((b) => `<li>${formatProse(b)}</li>`).join('')}</ul>`
                : '') +
              (sub.codeBlock ? renderCodeBlock(sub.codeBlock, codeRegistry) : '') +
              `</div>`
          )
          .join('')
      : '';

  const citationsHtml =
    section.citations && section.citations.length > 0
      ? `<div class="blog-citations">` +
        `<span class="blog-cit-label">Primary sources:</span>` +
        section.citations
          .map(
            (c) =>
              `<button type="button" class="blog-cit-pill" data-ext-url="${escapeHtml(c.url)}">` +
              `<span>${escapeHtml(c.label)}</span><span aria-hidden="true">&nearr;</span>` +
              `</button>`
          )
          .join('') +
        `</div>`
      : '';

  return (
    `<section class="blog-section" data-sec-id="${escapeHtml(section.id)}">` +
    `  <div class="blog-sec-head">` +
    `    <span class="blog-sec-num">SECTION ${num}</span>` +
    `    <h2 class="blog-h2">${escapeHtml(section.heading)}</h2>` +
    `  </div>` +
    `  <div class="blog-direct-answer">` +
    `    <span class="blog-da-kicker">KEY TAKEAWAY</span>` +
    `    <p>${formatProse(section.directAnswer)}</p>` +
    `  </div>` +
    paragraphsHtml +
    stepsHtml +
    bulletsHtml +
    tableHtml +
    codeHtml +
    subsectionsHtml +
    citationsHtml +
    `</section>`
  );
}

function renderFeaturedCard(post: BlogPost): string {
  const pal = paletteFor(post.category);
  const words = estimateWordCount(post);
  const style = `--b-accent:${pal.accent};--b-accent-2:${pal.accent2};`;
  return (
    `<button type="button" class="blog-featured" data-open-post="${escapeHtml(post.slug)}" style="${style}">` +
    `  <div class="blog-card-stripe" aria-hidden="true"></div>` +
    `  <div class="blog-featured-meta">` +
    `    <span class="blog-latest-pill">LATEST ISSUE</span>` +
    `    <span class="blog-cat-pill">${escapeHtml(post.category)}</span>` +
    `    <span class="blog-meta-item">${escapeHtml(formatDate(post.dateModified))}</span>` +
    `    <span class="blog-meta-dot" aria-hidden="true">&middot;</span>` +
    `    <span class="blog-meta-item">${post.readingTimeMinutes} min read</span>` +
    `    <span class="blog-meta-dot" aria-hidden="true">&middot;</span>` +
    `    <span class="blog-meta-item">~${words.toLocaleString()} words</span>` +
    `  </div>` +
    `  <h2 class="blog-featured-title">${escapeHtml(post.title)}</h2>` +
    `  <p class="blog-featured-lead">${formatProse(post.leadAnswer)}</p>` +
    `  <div class="blog-card-tags">` +
    post.keywords
      .slice(0, 6)
      .map((kw) => `<span class="blog-tag">${escapeHtml(kw)}</span>`)
      .join('') +
    `  </div>` +
    `  <div class="blog-card-foot">` +
    `    <span class="blog-card-sec-count">${post.sections.length} deep-dive sections &middot; ${post.references.length} primary sources</span>` +
    `    <span class="blog-card-cta">Read Full Breakdown &rarr;</span>` +
    `  </div>` +
    `</button>`
  );
}

function renderArticleCard(post: BlogPost): string {
  const pal = paletteFor(post.category);
  const words = estimateWordCount(post);
  const style = `--b-accent:${pal.accent};--b-accent-2:${pal.accent2};`;
  return (
    `<button type="button" class="blog-card" data-open-post="${escapeHtml(post.slug)}" style="${style}">` +
    `  <div class="blog-card-stripe" aria-hidden="true"></div>` +
    `  <div class="blog-card-meta">` +
    `    <span class="blog-cat-pill">${escapeHtml(post.category)}</span>` +
    `    <span class="blog-meta-item">${post.readingTimeMinutes} min &middot; ~${words.toLocaleString()}w</span>` +
    `  </div>` +
    `  <h3 class="blog-card-title">${escapeHtml(post.title)}</h3>` +
    `  <p class="blog-card-desc">${formatProse(post.leadAnswer)}</p>` +
    `  <div class="blog-card-tags">` +
    post.keywords
      .slice(0, 4)
      .map((kw) => `<span class="blog-tag">${escapeHtml(kw)}</span>`)
      .join('') +
    `  </div>` +
    `  <div class="blog-card-foot">` +
    `    <span class="blog-card-date">Updated ${escapeHtml(formatDate(post.dateModified))}</span>` +
    `    <span class="blog-card-cta">Read &rarr;</span>` +
    `  </div>` +
    `</button>`
  );
}

export function buildBlogApp(container: HTMLElement, hooks: BlogAppHooks): BlogAppHandle {
  const allPosts = getAllBlogPosts();
  const ac = new AbortController();
  const { signal } = ac;

  const categories = Array.from(new Set(allPosts.map((p) => p.category)));
  const totalWords = allPosts.reduce((sum, p) => sum + estimateWordCount(p), 0);

  let view: BlogView = { type: 'index' };
  const history: BlogView[] = [];
  let activeCategory = 'all';
  let searchQuery = '';
  let activeCodeBlocks: string[] = [];
  let scrollCleanup: (() => void) | null = null;

  function resolvePost(query: string): BlogPost | null {
    const q = query.toLowerCase().trim();
    if (!q) return null;
    const exact = allPosts.find((p) => p.slug.toLowerCase() === q);
    if (exact) return exact;
    return (
      allPosts.find(
        (p) =>
          p.slug.toLowerCase().includes(q) ||
          p.shortTitle.toLowerCase().includes(q) ||
          p.title.toLowerCase().includes(q)
      ) ?? null
    );
  }

  if (hooks.initialPost) {
    const matched = resolvePost(hooks.initialPost);
    if (matched) {
      history.push({ type: 'index' });
      view = { type: 'article', slug: matched.slug };
    }
  }

  const appRoot = document.createElement('div');
  appRoot.className = 'blog-app';
  container.innerHTML = '';
  container.appendChild(appRoot);

  function clearScrollListener() {
    if (scrollCleanup) {
      scrollCleanup();
      scrollCleanup = null;
    }
  }

  function matchesSearch(post: BlogPost, q: string): boolean {
    if (!q) return true;
    const hay = [
      post.title,
      post.shortTitle,
      post.category,
      post.description,
      post.leadAnswer,
      ...post.keywords,
      ...post.sections.map((s) => s.heading),
    ]
      .join(' ')
      .toLowerCase();
    return hay.includes(q);
  }

  function renderIndexBody(bodyEl: HTMLElement) {
    const q = searchQuery.trim().toLowerCase();
    const filtered = allPosts.filter((p) => {
      if (activeCategory !== 'all' && p.category !== activeCategory) return false;
      return matchesSearch(p, q);
    });

    const catPillsHtml =
      `<div class="blog-cats" role="group" aria-label="Filter blog articles by category">` +
      `<button type="button" class="blog-cat-btn${activeCategory === 'all' ? ' active' : ''}" data-blog-cat="all">` +
      `All <span class="blog-cat-count">${allPosts.length}</span></button>` +
      categories
        .map((cat) => {
          const cnt = allPosts.filter((p) => p.category === cat).length;
          const pal = paletteFor(cat);
          return (
            `<button type="button" class="blog-cat-btn${activeCategory === cat ? ' active' : ''}" ` +
            `data-blog-cat="${escapeHtml(cat)}" style="--b-accent:${pal.accent}">` +
            `<span class="blog-cat-dot" aria-hidden="true"></span>` +
            `${escapeHtml(cat)} <span class="blog-cat-count">${cnt}</span></button>`
          );
        })
        .join('') +
      `</div>`;

    let contentHtml = '';
    if (filtered.length === 0) {
      contentHtml =
        `<div class="blog-empty">` +
        `  <div class="blog-empty-kicker">// no matches</div>` +
        `  <p>No engineering articles match "${escapeHtml(searchQuery.trim() || activeCategory)}".</p>` +
        `  <button type="button" class="blog-reset-btn" id="blogResetFilters">Reset Filters</button>` +
        `</div>`;
    } else if (!q && activeCategory === 'all') {
      const [latest, ...rest] = filtered;
      contentHtml =
        renderFeaturedCard(latest) +
        (rest.length > 0
          ? `<div class="blog-sec-divider"><span>More Deep Dives</span><span class="blog-sec-divider-count">${rest.length}</span></div>` +
            `<div class="blog-grid">${rest.map(renderArticleCard).join('')}</div>`
          : '');
    } else {
      contentHtml =
        `<div class="blog-sec-divider"><span>Matching Articles</span><span class="blog-sec-divider-count">${filtered.length}</span></div>` +
        `<div class="blog-grid">${filtered.map(renderArticleCard).join('')}</div>`;
    }

    bodyEl.innerHTML =
      catPillsHtml +
      contentHtml +
      `<footer class="blog-lib-foot">` +
      `  <span class="blog-lib-stats">${allPosts.length} published guides &middot; ~${totalWords.toLocaleString()} words &middot; Zero-JS static &amp; OS unified</span>` +
      `  <div class="blog-lib-links">` +
      `    <button type="button" class="blog-ghost-btn" data-ext-url="${escapeHtml(SITE_URL + '/blog')}">Open /blog &nearr;</button>` +
      `    <button type="button" class="blog-ghost-btn" data-ext-url="${escapeHtml(SITE_URL + '/rss.xml')}">RSS Feed &nearr;</button>` +
      `  </div>` +
      `</footer>`;
  }

  function renderIndex() {
    clearScrollListener();
    activeCodeBlocks = [];

    appRoot.innerHTML =
      `<div class="blog-library">` +
      `  <header class="blog-topbar">` +
      `    <div class="blog-topbar-row">` +
      `      <div class="blog-brand">` +
      `        <span class="app-kicker">// engineering blog</span>` +
      `        <div class="blog-brand-line">` +
      `          <h1>Engineering Journal</h1>` +
      `          <span class="blog-count-pill">${allPosts.length} Guides</span>` +
      `        </div>` +
      `      </div>` +
      `      <div class="blog-search-wrap">` +
      `        <input type="search" class="blog-search" id="blogSearch" ` +
      `          placeholder="Search topics, architecture, keywords..." ` +
      `          value="${escapeHtml(searchQuery)}" aria-label="Search blog articles" />` +
      `      </div>` +
      `    </div>` +
      `  </header>` +
      `  <div class="blog-scroll" id="blogIndexBody"></div>` +
      `</div>`;

    const bodyEl = appRoot.querySelector('#blogIndexBody') as HTMLElement;
    renderIndexBody(bodyEl);

    const searchInput = appRoot.querySelector('#blogSearch') as HTMLInputElement | null;
    if (searchInput) {
      searchInput.addEventListener(
        'input',
        () => {
          searchQuery = searchInput.value;
          renderIndexBody(bodyEl);
        },
        { signal }
      );
    }
  }

  function renderArticle(slug: string) {
    clearScrollListener();
    const post = allPosts.find((p) => p.slug === slug);
    if (!post) {
      view = { type: 'index' };
      renderIndex();
      return;
    }

    activeCodeBlocks = [];
    const pal = paletteFor(post.category);
    const words = estimateWordCount(post);
    const webUrl = `${SITE_URL}/blog/${post.slug}`;
    const style = `--b-accent:${pal.accent};--b-accent-2:${pal.accent2};`;

    const tocItemsHtml = post.sections
      .map(
        (sec, idx) =>
          `<li>` +
          `  <button type="button" class="blog-toc-link${idx === 0 ? ' active' : ''}" data-toc-jump="${escapeHtml(sec.id)}">` +
          `    <span class="blog-toc-idx">${String(idx + 1).padStart(2, '0')}</span>` +
          `    <span class="blog-toc-txt">${escapeHtml(sec.heading)}</span>` +
          `  </button>` +
          `</li>`
      )
      .join('');

    const sectionsHtml = post.sections.map((s, idx) => renderSection(s, idx, activeCodeBlocks)).join('');

    const referencesHtml =
      post.references.length > 0
        ? `<section class="blog-refs">` +
          `  <h2 class="blog-refs-title">Primary Sources &amp; Specifications</h2>` +
          `  <ul class="blog-refs-list">` +
          post.references
            .map(
              (ref) =>
                `<li><button type="button" class="blog-ref-link" data-ext-url="${escapeHtml(ref.url)}">` +
                `<span>${escapeHtml(ref.label)}</span><span aria-hidden="true">&nearr;</span></button></li>`
            )
            .join('') +
          `  </ul>` +
          `</section>`
        : '';

    const relatedProjectsHtml =
      post.relatedProjects.length > 0
        ? `<section class="blog-related-block">` +
          `  <div class="blog-rel-head">` +
          `    <span class="blog-rel-kicker">// RELATED BUILDS</span>` +
          `    <h2>Projects Covered in This Article</h2>` +
          `  </div>` +
          `  <div class="blog-rel-proj-grid">` +
          post.relatedProjects
            .map(
              (rp) =>
                `<button type="button" class="blog-rel-proj-card" data-open-project="${escapeHtml(rp.slug)}">` +
                `  <div class="blog-rel-proj-title">${escapeHtml(rp.label)}</div>` +
                `  <p class="blog-rel-proj-ctx">${escapeHtml(rp.context)}</p>` +
                `  <span class="blog-rel-proj-cta">Open in Projects OS App &rarr;</span>` +
                `</button>`
            )
            .join('') +
          `  </div>` +
          `</section>`
        : '';

    const relatedPostsHtml =
      post.relatedPosts.length > 0
        ? `<div class="blog-foot-card">` +
          `  <span class="blog-rel-kicker">// KEEP READING</span>` +
          `  <h3>Related Articles</h3>` +
          `  <ul class="blog-rel-post-list">` +
          post.relatedPosts
            .map(
              (rp) =>
                `<li><button type="button" class="blog-rel-post-btn" data-open-post="${escapeHtml(rp.slug)}">` +
                `<span class="blog-rel-arrow" aria-hidden="true">&rarr;</span>` +
                `<span>${escapeHtml(rp.label)}</span></button></li>`
            )
            .join('') +
          `  </ul>` +
          `</div>`
        : '';

    const hireCardHtml =
      `<div class="blog-foot-card blog-foot-hire">` +
      `  <span class="blog-rel-kicker">// WORK TOGETHER</span>` +
      `  <h3>Need a backend or applied-AI engineer?</h3>` +
      `  <p>Kazim Abbas (FedxD) is available for remote backend roles and freelance Python, Django, WebSocket, and AI systems work.</p>` +
      `  <div class="blog-foot-actions">` +
      `    <button type="button" class="blog-cta-primary" data-open-app="hire">Open Hire Me &rarr;</button>` +
      `    <button type="button" class="blog-ghost-btn" data-open-app="contact">Contact</button>` +
      `  </div>` +
      `</div>`;

    const backLabel = history.length > 1 ? '&larr; Back' : '&larr; All Articles';

    appRoot.innerHTML =
      `<div class="blog-reader" style="${style}">` +
      `  <header class="blog-reader-bar">` +
      `    <div class="blog-reader-bar-left">` +
      `      <button type="button" class="blog-back-btn" id="blogBack">${backLabel}</button>` +
      `      <span class="blog-bar-crumb" title="${escapeHtml(post.title)}">${escapeHtml(post.shortTitle)}</span>` +
      `    </div>` +
      `    <div class="blog-reader-bar-right">` +
      `      <button type="button" class="blog-bar-btn" data-copy-url="${escapeHtml(webUrl)}">Copy Link</button>` +
      `      <button type="button" class="blog-bar-btn blog-bar-btn-accent" data-ext-url="${escapeHtml(webUrl)}">Web &nearr;</button>` +
      `    </div>` +
      `    <div class="blog-progress-track" aria-hidden="true"><div class="blog-progress-fill" id="blogProgress"></div></div>` +
      `  </header>` +
      `  <div class="blog-reader-scroll" id="blogReaderScroll">` +
      `    <div class="blog-reader-layout">` +
      `      <article class="blog-article-col">` +
      `        <header class="blog-hero">` +
      `          <div class="blog-hero-stripe" aria-hidden="true"></div>` +
      `          <div class="blog-hero-meta">` +
      `            <span class="blog-cat-pill">${escapeHtml(post.category)}</span>` +
      `            <span class="blog-meta-chip">Published ${escapeHtml(formatDate(post.datePublished))} &middot; Updated ${escapeHtml(formatDate(post.dateModified))}</span>` +
      `            <span class="blog-meta-item">${post.readingTimeMinutes} min read &middot; ~${words.toLocaleString()} words</span>` +
      `          </div>` +
      `          <h1 class="blog-h1">${escapeHtml(post.title)}</h1>` +
      `          <div class="blog-lead-box">` +
      `            <p>${formatProse(post.leadAnswer)}</p>` +
      `          </div>` +
      `          <div class="blog-hero-tags">` +
      post.keywords.map((kw) => `<span class="blog-tag">${escapeHtml(kw)}</span>`).join('') +
      `          </div>` +
      `          <div class="blog-byline">` +
      `            <span>By <button type="button" class="blog-byline-link" data-open-app="about">Kazim Abbas (FedxD)</button> &mdash; Backend &amp; Applied-AI Engineer</span>` +
      `            <button type="button" class="blog-byline-hire" data-open-app="hire">Available for work &rarr;</button>` +
      `          </div>` +
      `        </header>` +
      `        <details class="blog-toc-inline">` +
      `          <summary><span>Contents</span><span class="blog-toc-summary-meta">${post.sections.length} sections</span></summary>` +
      `          <ol class="blog-toc-list">${tocItemsHtml}</ol>` +
      `        </details>` +
      `        <div class="blog-sections">${sectionsHtml}</div>` +
      referencesHtml +
      relatedProjectsHtml +
      `        <div class="blog-foot-grid">${relatedPostsHtml}${hireCardHtml}</div>` +
      `      </article>` +
      `      <aside class="blog-toc-rail" aria-label="Article sections">` +
      `        <div class="blog-toc-sticky">` +
      `          <div class="blog-toc-head">` +
      `            <span class="blog-toc-kicker">ON THIS PAGE</span>` +
      `            <span class="blog-toc-read">${post.readingTimeMinutes} min</span>` +
      `          </div>` +
      `          <ol class="blog-toc-list" id="blogRailToc">${tocItemsHtml}</ol>` +
      `          <button type="button" class="blog-top-btn" id="blogScrollTop">&uarr; Back to top</button>` +
      `        </div>` +
      `      </aside>` +
      `    </div>` +
      `  </div>` +
      `</div>`;

    const scrollEl = appRoot.querySelector('#blogReaderScroll') as HTMLElement | null;
    const progressEl = appRoot.querySelector('#blogProgress') as HTMLElement | null;
    if (scrollEl) {
      const sectionEls = Array.from(scrollEl.querySelectorAll('.blog-section')) as HTMLElement[];
      const railLinks = Array.from(scrollEl.querySelectorAll('#blogRailToc .blog-toc-link')) as HTMLElement[];

      const onScroll = () => {
        const maxScroll = Math.max(1, scrollEl.scrollHeight - scrollEl.clientHeight);
        const pct = Math.max(0, Math.min(100, (scrollEl.scrollTop / maxScroll) * 100));
        if (progressEl) progressEl.style.width = pct.toFixed(1) + '%';

        if (sectionEls.length && railLinks.length) {
          const threshold = scrollEl.scrollTop + 96;
          let activeId = sectionEls[0].getAttribute('data-sec-id') || '';
          for (const el of sectionEls) {
            if (el.offsetTop <= threshold) {
              activeId = el.getAttribute('data-sec-id') || activeId;
            }
          }
          for (const link of railLinks) {
            link.classList.toggle('active', link.getAttribute('data-toc-jump') === activeId);
          }
        }
      };

      scrollEl.addEventListener('scroll', onScroll, { passive: true });
      scrollCleanup = () => scrollEl.removeEventListener('scroll', onScroll);
    }
  }

  function render() {
    if (view.type === 'index') {
      renderIndex();
    } else {
      renderArticle(view.slug);
    }
  }

  function openPost(slugOrQuery: string) {
    const matched = resolvePost(slugOrQuery);
    if (!matched) {
      view = { type: 'index' };
      render();
      return;
    }
    if (view.type === 'article' && view.slug === matched.slug) {
      const scrollEl = appRoot.querySelector('#blogReaderScroll') as HTMLElement | null;
      if (scrollEl) scrollEl.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    history.push(view);
    view = { type: 'article', slug: matched.slug };
    render();
  }

  function goBack() {
    const prev = history.pop();
    view = prev || { type: 'index' };
    render();
  }

  function copyText(text: string, btn: HTMLElement, defaultLabel: string) {
    const flash = (msg: string) => {
      btn.textContent = msg;
      btn.classList.add('copied');
      window.setTimeout(() => {
        btn.textContent = defaultLabel;
        btn.classList.remove('copied');
      }, 1600);
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(() => flash('Copied \u2713'))
        .catch(() => flash('Copy failed'));
    } else {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        flash('Copied \u2713');
      } catch {
        flash('Copy failed');
      }
    }
  }

  appRoot.addEventListener(
    'click',
    (e) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      // Back button
      if (target.closest('#blogBack')) {
        goBack();
        return;
      }

      // Scroll to top
      if (target.closest('#blogScrollTop')) {
        const scrollEl = appRoot.querySelector('#blogReaderScroll') as HTMLElement | null;
        if (scrollEl) scrollEl.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      // Open article card or related post
      const postBtn = target.closest('[data-open-post]') as HTMLElement | null;
      if (postBtn) {
        e.preventDefault();
        const slug = postBtn.getAttribute('data-open-post');
        if (slug) openPost(slug);
        return;
      }

      // Category filter pill
      const catBtn = target.closest('[data-blog-cat]') as HTMLElement | null;
      if (catBtn && view.type === 'index') {
        activeCategory = catBtn.getAttribute('data-blog-cat') || 'all';
        const bodyEl = appRoot.querySelector('#blogIndexBody') as HTMLElement | null;
        if (bodyEl) renderIndexBody(bodyEl);
        return;
      }

      // Reset search/category filters
      if (target.closest('#blogResetFilters')) {
        activeCategory = 'all';
        searchQuery = '';
        renderIndex();
        return;
      }

      // TOC section jump
      const tocBtn = target.closest('[data-toc-jump]') as HTMLElement | null;
      if (tocBtn) {
        const secId = tocBtn.getAttribute('data-toc-jump') || '';
        const secEl = appRoot.querySelector(`[data-sec-id="${secId.replace(/"/g, '\\"')}"]`) as HTMLElement | null;
        if (secEl) {
          secEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
          const inlineDetails = tocBtn.closest('details');
          if (inlineDetails) inlineDetails.open = false;
        }
        return;
      }

      // Copy code block
      const copyCodeBtn = target.closest('[data-copy-code]') as HTMLElement | null;
      if (copyCodeBtn) {
        const idx = Number(copyCodeBtn.getAttribute('data-copy-code'));
        const code = activeCodeBlocks[idx];
        if (typeof code === 'string') {
          copyText(code, copyCodeBtn, 'Copy');
        }
        return;
      }

      // Copy canonical blog URL
      const copyUrlBtn = target.closest('[data-copy-url]') as HTMLElement | null;
      if (copyUrlBtn) {
        const url = copyUrlBtn.getAttribute('data-copy-url') || '';
        if (url) copyText(url, copyUrlBtn, 'Copy Link');
        return;
      }

      // Cross-app: open related project in Projects OS app
      const projBtn = target.closest('[data-open-project]') as HTMLElement | null;
      if (projBtn) {
        e.preventDefault();
        const slug = projBtn.getAttribute('data-open-project') || '';
        if (slug) hooks.openProject(slug);
        return;
      }

      // Cross-app: open another FX-01 OS app (about, hire, contact)
      const appBtn = target.closest('[data-open-app]') as HTMLElement | null;
      if (appBtn) {
        e.preventDefault();
        const appId = appBtn.getAttribute('data-open-app') || '';
        if (appId) hooks.openApp(appId);
        return;
      }

      // External URL
      const extBtn = target.closest('[data-ext-url]') as HTMLElement | null;
      if (extBtn) {
        e.preventDefault();
        const url = extBtn.getAttribute('data-ext-url') || '';
        if (/^https?:\/\//i.test(url)) {
          hooks.openExternal(url);
        }
      }
    },
    { signal }
  );

  render();

  return {
    cleanup: () => {
      clearScrollListener();
      ac.abort();
    },
    openPost,
  };
}
