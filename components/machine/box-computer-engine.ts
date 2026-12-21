// @ts-nocheck
//
// This is a direct, deliberately-imperative port of the standalone
// box-computer.html prototype: a canvas text-mode terminal, a synthesized
// audio engine, and a small window manager, none of which map cleanly
// onto declarative React state without a much larger rewrite. React's
// job here is just the mount boundary - it renders the static markup
// once (see box-computer.tsx) and hands the root node to this function,
// which owns everything inside it exactly like the original page did.
// The one thing a permanent standalone page never had to worry about -
// a real unmount - is why every persistent timer/listener below is
// tracked in cleanupFns and torn down in the returned cleanup().
//
// @ts-nocheck because this file is ~1300 lines of untyped DOM
// manipulation carried over verbatim from the prototype; retrofitting
// strict types throughout is a real follow-up, not a rewrite worth
// rushing alongside a straight functional port.

// Personal content lives under `portfolio_data/` and `data/` and is imported
// at module-init time so editing those files propagates without touching the
// engine. The `IDENTITY` block and `mdInline()` helper below are the only
// adapters; everything else is composed inside `initBoxComputer` itself.
import homeJson from '@/portfolio_data/content/home.json';
import aboutRaw from '@/portfolio_data/content/about';
import achievements from '@/portfolio_data/content/achievements.json';
import contact from '@/portfolio_data/content/contact.json';
import education from '@/portfolio_data/content/education.json';
import experience from '@/portfolio_data/content/experience.json';
import skills from '@/portfolio_data/content/skills.json';
import linksMap from '@/portfolio_data/links.json';
import { getSortedProjects } from '@/portfolio_data/projectsData';
import { PRIVACY_POLICY } from '@/portfolio_data/content/privacy';
import { TERMS_OF_SERVICE } from '@/portfolio_data/content/terms';
import { escapeHtml, renderInlineHtml } from '@/lib/portfolio/legal-inline';
import { getAllBlogPosts } from '@/lib/portfolio/blog';
import { buildProjectsApp } from './projects-app';
import { buildBlogApp } from './blog-app';
import emailjs from '@emailjs/browser';

// ponytail: identity literal - the only "who am I" hardcode the engine carries.
// Everything else (name, summary, email, github, projects, skills) flows from
// the imports above; this one is infra (deploy target), not portfolio content.
var BRAND_HOST = 'fedxd.net';

// Markdown -> HTML renderer for portfolio prose (e.g. `portfolio_data/content/about`).
// Handles #, ##, ###, #### headings, grouped <p> paragraphs, > blockquotes,
// nested - / * bullet lists, and inline **bold**, *italic*, `code`, [links](url)
// via the shared `renderInlineHtml()` helper.
function renderMarkdown(text) {
  var lines = String(text || '').split(/\r?\n/);
  var out = [];
  var paraBuf = [];
  var listDepth = 0;

  function flushPara() {
    if (!paraBuf.length) return;
    out.push('<p>' + renderInlineHtml(paraBuf.join(' ')) + '</p>');
    paraBuf = [];
  }
  function closeLists(targetDepth) {
    while (listDepth > targetDepth) {
      out.push('</ul>');
      listDepth--;
    }
  }

  for (var i = 0; i < lines.length; i++) {
    var raw = lines[i];
    var trimmed = raw.trim();

    if (!trimmed) {
      flushPara();
      closeLists(0);
      continue;
    }

    var headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      flushPara();
      closeLists(0);
      var level = headingMatch[1].length;
      var tag = level <= 2 ? 'h2' : level === 3 ? 'h3' : 'h4';
      out.push('<' + tag + '>' + renderInlineHtml(headingMatch[2]) + '</' + tag + '>');
      continue;
    }

    var quoteMatch = trimmed.match(/^>\s*(.+)$/);
    if (quoteMatch) {
      flushPara();
      closeLists(0);
      out.push('<blockquote>' + renderInlineHtml(quoteMatch[1]) + '</blockquote>');
      continue;
    }

    var listMatch = raw.match(/^(\s*)[-*]\s+(.+)$/);
    if (listMatch) {
      flushPara();
      var depth = listMatch[1].length >= 2 ? 2 : 1;
      while (listDepth < depth) { out.push('<ul>'); listDepth++; }
      closeLists(depth);
      out.push('<li>' + renderInlineHtml(listMatch[2].trim()) + '</li>');
      continue;
    }

    closeLists(0);
    paraBuf.push(trimmed);
  }

  flushPara();
  closeLists(0);
  return out.join('\n');
}

// Structured Editorial Neon Bento renderer for `portfolio_data/content/about.ts`.
// Keeps `about.ts` 100% as the single source of truth while turning intro prose
// into a spotlight Story Card, year-led bullets into a glowing vertical Timeline,
// number-led bullets into a Metric Spotlight strip, Core Values into numbered
// Pillars, and `- **Title** — Desc` sections into 2-column Bento cards.
function renderAboutSections(text) {
  var lines = String(text || '').split(/\r?\n/);
  var sections = [];
  var current = { heading: null, lines: [] };

  for (var i = 0; i < lines.length; i++) {
    var hMatch = lines[i].trim().match(/^##\s+(.+)$/);
    if (hMatch) {
      if (current.heading || current.lines.some(function (l) { return l.trim(); })) {
        sections.push(current);
      }
      current = { heading: hMatch[1].trim(), lines: [] };
    } else {
      current.lines.push(lines[i]);
    }
  }
  if (current.heading || current.lines.some(function (l) { return l.trim(); })) {
    sections.push(current);
  }

  return sections.map(function (sec) {
    var body = sec.lines.join('\n').trim();
    if (!body) return '';

    // Opening intro prose -> elevated Editorial Spotlight Story Card
    if (!sec.heading) {
      return '<div class="bio-story">' + renderMarkdown(body) + '</div>';
    }

    var nonEmpty = sec.lines.map(function (l) { return l.trim(); }).filter(Boolean);
    var allBullets = nonEmpty.length > 0 && nonEmpty.every(function (l) { return /^[-*]\s+/.test(l); });

    if (allBullets) {
      var parsed = nonEmpty.map(function (l) {
        var content = l.replace(/^[-*]\s+/, '');
        var pair = content.match(/^\*\*(.+?)\*\*\s*(?:—|–|-|:)\s*(.+)$/);
        if (pair) return { head: pair[1].trim(), tail: pair[2].trim(), sep: true };
        var leadBold = content.match(/^\*\*(.+?)\*\*\s+(.+)$/);
        if (leadBold) return { head: leadBold[1].trim(), tail: leadBold[2].trim(), sep: false };
        return null;
      });

      if (parsed.every(Boolean)) {
        // Year-led items -> Glowing Vertical Journey Timeline
        var isTimeline = parsed.every(function (p) { return /^\d{4}(?:\s*[-–—]\s*(?:\d{4}|Present))?$/i.test(p.head); });
        if (isTimeline) {
          return '<h2>' + escapeHtml(sec.heading) + '</h2><div class="timeline">' +
            parsed.map(function (p) {
              return '<div class="timeline-item">' +
                '<span class="timeline-year">' + escapeHtml(p.head) + '</span>' +
                '<p class="timeline-text">' + renderInlineHtml(p.tail) + '</p>' +
                '</div>';
            }).join('') +
            '</div>';
        }

        // Stat/number-led items -> Metric Spotlight Strip
        var isMetrics = parsed.every(function (p) { return /^[\d,]+[\+%kKmM]*$/.test(p.head); });
        if (isMetrics) {
          return '<h2>' + escapeHtml(sec.heading) + '</h2><div class="metric-strip">' +
            parsed.map(function (p) {
              return '<div class="metric-card">' +
                '<span class="metric-val">' + escapeHtml(p.head) + '</span>' +
                '<p class="metric-desc">' + renderInlineHtml(p.tail) + '</p>' +
                '</div>';
            }).join('') +
            '</div>';
        }

        // Values -> Numbered Pillar Grid
        if (/value/i.test(sec.heading)) {
          return '<h2>' + escapeHtml(sec.heading) + '</h2><div class="pillar-grid">' +
            parsed.map(function (p, idx) {
              var num = (idx < 9 ? '0' : '') + (idx + 1);
              return '<div class="pillar-card">' +
                '<span class="pillar-num">' + num + '</span>' +
                '<div class="pillar-title">' + escapeHtml(p.head) + '</div>' +
                '<p class="pillar-desc">' + renderInlineHtml(p.tail) + '</p>' +
                '</div>';
            }).join('') +
            '</div>';
        }

        // Default structured list -> 2-Column Editorial Neon Bento Grid
        return '<h2>' + escapeHtml(sec.heading) + '</h2><div class="bento-grid">' +
          parsed.map(function (p) {
            return '<div class="bento-card">' +
              '<div class="bento-head"><span class="bento-dot" aria-hidden="true"></span>' +
              '<span class="bento-title">' + escapeHtml(p.head) + '</span></div>' +
              '<p class="bento-desc">' + renderInlineHtml(p.tail) + '</p>' +
              '</div>';
          }).join('') +
          '</div>';
      }
    }

    return '<h2>' + escapeHtml(sec.heading) + '</h2>' + renderMarkdown(body);
  }).join('');
}

var IDENTITY = {
  name: homeJson.header.name,                                                            // "Kazim Abbas"
  handle: String(homeJson.header.name || '').split(/\s+/)[0].toLowerCase() || 'kazim',  // first token, lowercased
  host: BRAND_HOST,                                                                      // fedxd.net
  email: (contact.contactInfo.find(function (c) { return /email/i.test(c.title); }) || {}).value || 'kazim@fedxd.net',
  github: (contact.contactInfo.find(function (c) { return /github/i.test(c.title); }) || {}).value || 'https://github.com/KazimFedxD',
  summary: homeJson.summary,
  typing: homeJson.typingAnimation.sequences.map(function (s) { return s.text; }),
  statsLine: homeJson.stats.map(function (s) { return s.value + ' ' + s.label; }).join(' · '),
  location: (education.formalEducation[0] || {}).location || 'Karachi, Pakistan',
  achievementsLine: achievements.stats.map(function (s) { return s.value + ' ' + s.label; }).join(' · '),
  responseTime: contact.responseTime,
  contactTags: contact.tags,
};

export interface BoxComputerOptions {
  autoPowerOn?: boolean;
  initialApp?: string | null;
  initialProject?: string | null;
  initialPost?: string | null;
}

export function initBoxComputer(root: HTMLElement, bootOpts?: BoxComputerOptions) {
  var cleanupFns = [];
  function onCleanup(fn){ cleanupFns.push(fn); }
  // Every listener directly owned by this function (not per-window/per-app
  // ones, which die naturally with their own DOM node) is registered with
  // this signal, so a single abort() on unmount removes all of them without
  // having to hand-track each one. This matters more than it would on a
  // permanent page: React Strict Mode in dev deliberately runs an effect's
  // setup -> cleanup -> setup again on mount specifically to catch gaps
  // exactly like this one - without it, the second setup call attaches a
  // second, independent copy of every listener (dicon clicks, the desktop
  // click-to-focus handler, etc.) with its own separate `openApps` closure,
  // so a single click on an icon silently opened two windows instead of one.
  var abortController = new AbortController();
  var signal = abortController.signal;
  function runCleanup(){
    abortController.abort();
    cleanupFns.forEach(function(fn){ try { fn(); } catch (e) {} });
    cleanupFns = [];
  }

  // This used to hard-block anything under 900px behind a "come back on
  // desktop" message - which meant the whole site (this sim IS the whole
  // site now) gave every phone visitor a dead end. isSmall() below already
  // drives real responsive behavior (fullscreen windows instead of floating
  // ones, no drag/resize) - it just never used to get a chance to run.
  var canvas = root.querySelector('#crtCanvas');
  var input = root.querySelector('#cmd');
  var screenEl = root.querySelector('#screen');
  var desktop = root.querySelector('#desktop');
  var windowsEl = root.querySelector('#windows');
  var tasklist = root.querySelector('#tasklist');
  var clockEl = root.querySelector('#clock');
  var msbTimeEl = root.querySelector('#msbTime');
  var rootmenu = root.querySelector('#rootmenu');
  var menubtn = root.querySelector('#menubtn');
  var pwr = root.querySelector('#pwr');
  var pwrring = root.querySelector('#pwrring');
  var bootHub = root.querySelector('#bootHub');
  var bootHubPower = root.querySelector('#bootHubPower');
  var pendingApp = bootOpts && bootOpts.initialApp ? bootOpts.initialApp : null;
  var pendingProject = bootOpts && bootOpts.initialProject ? bootOpts.initialProject : null;
  var pendingPost = bootOpts && bootOpts.initialPost ? bootOpts.initialPost : null;
  var shutdownBtn = root.querySelector('#shutdownBtn');
  var fxSplash = root.querySelector('#fxSplash');
  var fxSplashBar = root.querySelector('#fxSplashBar');
  var fxSplashStatus = root.querySelector('#fxSplashStatus');
  var bootSkip = root.querySelector('#bootSkip');

  var powered = false;
  var bootTime = null;
  var mode = 'boot'; // boot | shell | desktop

  function prefersReduced(){ return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function wait(ms){ return new Promise(function(res){ setTimeout(res, prefersReduced() ? Math.min(ms,20) : ms); }); }
  function isSmall(){ return window.innerWidth < 700; }

  /* ================================================================
     SYNTHESIZED AUDIO (one-shot UI/boot sounds + FX-01 startup chord)
     ================================================================ */
  var actx = null;
  var activeStartup = null;
  var activeDriveHum = null;
  function audioCtx(){
    if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume().catch(function(){});
    return actx;
  }
  function unlockAudio(){
    if (actx && actx.state === 'suspended') actx.resume().catch(function(){});
  }
  root.addEventListener('pointerdown', unlockAudio, { signal: signal, passive: true });
  root.addEventListener('keydown', unlockAudio, { signal: signal, passive: true });
  onCleanup(function(){
    stopStartupSound();
    stopDriveHum();
    if (actx) { actx.close().catch(function(){}); }
  });
  function tone(freq, duration, type, startTime, gainVal){
    var c = audioCtx();
    var osc = c.createOscillator(), gain = c.createGain();
    osc.type = type || 'square';
    osc.frequency.setValueAtTime(freq, startTime);
    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(gainVal || 0.12, startTime + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
    osc.connect(gain).connect(c.destination);
    osc.start(startTime); osc.stop(startTime + duration);
  }
  function playSwitchClick(){
    try {
      var c = audioCtx(), t = c.currentTime;
      var n = Math.floor(c.sampleRate * 0.012);
      var buf = c.createBuffer(1, n, c.sampleRate);
      var d = buf.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
      var src = c.createBufferSource(); src.buffer = buf;
      var hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1800;
      var gain = c.createGain(); gain.gain.value = 0.22;
      src.connect(hp).connect(gain).connect(c.destination);
      src.start(t);
      tone(2400, 0.02, 'square', t, 0.05);
    } catch(e) {}
  }
  function playDegauss(){
    try {
      var c = audioCtx(), t = c.currentTime;
      var osc = c.createOscillator(), gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(200, t);
      osc.frequency.exponentialRampToValueAtTime(50, t + 0.5);
      gain.gain.setValueAtTime(0.17, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.6);
      osc.connect(gain).connect(c.destination);
      osc.start(t); osc.stop(t + 0.6);
    } catch(e) {}
  }
  function playCollapseThump(){
    try {
      var c = audioCtx(), t = c.currentTime;
      var osc = c.createOscillator(), gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(900, t);
      osc.frequency.exponentialRampToValueAtTime(40, t + 0.28);
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
      osc.connect(gain).connect(c.destination);
      osc.start(t); osc.stop(t + 0.3);
    } catch(e) {}
  }
  function stopStartupSound(){
    if (!activeStartup) return;
    try {
      var c = actx;
      if (c && activeStartup.master) {
        var now = c.currentTime;
        activeStartup.master.gain.cancelScheduledValues(now);
        activeStartup.master.gain.setValueAtTime(activeStartup.master.gain.value, now);
        activeStartup.master.gain.linearRampToValueAtTime(0.0001, now + 0.14);
      }
      var nodes = activeStartup.nodes || [];
      setTimeout(function(){
        nodes.forEach(function(n){ try { n.stop(); } catch(e) {} });
      }, 170);
    } catch(e) {}
    activeStartup = null;
  }
  // Lush ~2.9s synthesized FX-01 workstation startup chord (Dmaj9 pad bloom +
  // crystalline shimmer arpeggio with damped stereo delay tail).
  function playStartupSound(){
    stopStartupSound();
    try {
      var c = audioCtx();
      var t = c.currentTime + 0.02;
      var nodes = [];

      var master = c.createGain();
      master.gain.setValueAtTime(0.0001, t);
      master.gain.linearRampToValueAtTime(0.75, t + 0.06);
      master.gain.setValueAtTime(0.75, t + 2.35);
      master.gain.exponentialRampToValueAtTime(0.0001, t + 3.05);

      var comp = c.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.knee.value = 16;
      comp.ratio.value = 4;
      master.connect(comp).connect(c.destination);

      // Layer 1: Warm sub-bass bloom (D2 + A2)
      [73.42, 110.0].forEach(function(freq, idx){
        var osc = c.createOscillator();
        var g = c.createGain();
        osc.type = idx === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(idx === 0 ? 0.18 : 0.06, t + 0.45);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 2.75);
        osc.connect(g).connect(master);
        osc.start(t); osc.stop(t + 2.8);
        nodes.push(osc);
      });

      // Layer 2: Detuned velvet Dmaj9 pad through sweeping low-pass filter
      var padFilter = c.createBiquadFilter();
      padFilter.type = 'lowpass';
      padFilter.Q.value = 1.4;
      padFilter.frequency.setValueAtTime(340, t + 0.08);
      padFilter.frequency.exponentialRampToValueAtTime(2200, t + 1.05);
      padFilter.frequency.exponentialRampToValueAtTime(680, t + 2.85);
      padFilter.connect(master);

      var padNotes = [146.83, 220.0, 329.63, 369.99, 554.37];
      padNotes.forEach(function(freq){
        [-6, 6].forEach(function(cents){
          var osc = c.createOscillator();
          var g = c.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(freq, t + 0.08);
          osc.detune.setValueAtTime(cents, t + 0.08);
          g.gain.setValueAtTime(0.0001, t + 0.08);
          g.gain.linearRampToValueAtTime(0.022, t + 0.65);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 2.85);
          osc.connect(g).connect(padFilter);
          osc.start(t + 0.08); osc.stop(t + 2.9);
          nodes.push(osc);
        });
      });

      // Layer 3: Crystalline shimmer arpeggio + damped feedback delay
      var delay = c.createDelay(0.6);
      delay.delayTime.value = 0.19;
      var fb = c.createGain();
      fb.gain.value = 0.32;
      var delayLp = c.createBiquadFilter();
      delayLp.type = 'lowpass';
      delayLp.frequency.value = 3200;
      delay.connect(delayLp).connect(fb).connect(delay);
      delayLp.connect(master);

      var chimes = [
        { freq: 440.0, at: 0.24 },
        { freq: 554.37, at: 0.40 },
        { freq: 659.25, at: 0.58 },
        { freq: 880.0, at: 0.80 },
      ];
      chimes.forEach(function(n){
        var start = t + n.at;
        [1, 2].forEach(function(mult, hIdx){
          var osc = c.createOscillator();
          var g = c.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(n.freq * mult, start);
          g.gain.setValueAtTime(0.0001, start);
          g.gain.linearRampToValueAtTime(hIdx === 0 ? 0.085 : 0.025, start + 0.015);
          g.gain.exponentialRampToValueAtTime(0.0001, start + (hIdx === 0 ? 1.45 : 0.7));
          osc.connect(g);
          g.connect(master);
          g.connect(delay);
          osc.start(start); osc.stop(start + 1.55);
          nodes.push(osc);
        });
      });

      activeStartup = { master: master, nodes: nodes };
    } catch(e) {}
  }
  function playPostBeep(){ try { tone(825, 0.14, 'square', audioCtx().currentTime, 0.11); } catch(e) {} }
  function playKeyClick(){ try { tone(1300 + Math.random()*400, 0.018, 'square', audioCtx().currentTime, 0.018); } catch(e) {} }
  function stopDriveHum(){
    if (!activeDriveHum) return;
    try {
      var c = actx;
      if (c && activeDriveHum.gain) {
        var now = c.currentTime;
        activeDriveHum.gain.gain.cancelScheduledValues(now);
        activeDriveHum.gain.gain.setValueAtTime(activeDriveHum.gain.gain.value, now);
        activeDriveHum.gain.gain.linearRampToValueAtTime(0.0001, now + 0.06);
      }
      var nodes = activeDriveHum.nodes || [];
      setTimeout(function(){
        nodes.forEach(function(n){ try { n.stop(); } catch(e) {} });
      }, 80);
    } catch(e) {}
    activeDriveHum = null;
  }
  function playDriveHum(duration){
    stopDriveHum();
    try {
      var c = audioCtx(), t = c.currentTime;
      var osc = c.createOscillator(), lfo = c.createOscillator(), lfoGain = c.createGain(), gain = c.createGain();
      osc.type = 'sawtooth'; osc.frequency.setValueAtTime(78, t);
      lfo.frequency.value = 5.5; lfoGain.gain.value = 5;
      lfo.connect(lfoGain).connect(osc.frequency);
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.045, t + 0.2);
      gain.gain.setValueAtTime(0.045, t + duration - 0.25);
      gain.gain.linearRampToValueAtTime(0, t + duration);
      osc.connect(gain).connect(c.destination);
      lfo.start(t); osc.start(t); lfo.stop(t + duration); osc.stop(t + duration);
      activeDriveHum = { gain: gain, nodes: [lfo, osc] };
    } catch(e) {}
  }
  function playSeekClick(){
    try {
      var c = audioCtx(), t = c.currentTime;
      var n = Math.floor(c.sampleRate * 0.018);
      var buf = c.createBuffer(1, n, c.sampleRate);
      var d = buf.getChannelData(0);
      for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
      var src = c.createBufferSource(); src.buffer = buf;
      var gain = c.createGain(); gain.gain.value = 0.05;
      src.connect(gain).connect(c.destination);
      src.start(t);
    } catch(e) {}
  }
  // ascending "system ready" chime for startx - original notes, not any real OS's melody
  function playStartxChime(){
    try {
      var c = audioCtx(), t = c.currentTime;
      [392, 494, 587, 784].forEach(function(f, i){ tone(f, 0.22, 'triangle', t + i * 0.11, 0.08); });
    } catch(e) {}
  }

  /* ================================================================
     REUSABLE PIXELATED TEXT-MODE TERMINAL FACTORY
     ================================================================ */
  var PRIMARY = '#3cf28a', DIM = '#1f7a4a', RED = '#3cf28a', WHITE = '#f5e3e0', AMBER = '#e8b23d';

  function createTerm(canvasEl, containerEl, opts){
    opts = opts || {};
    var cctx = canvasEl.getContext('2d');
    var PXSCALE = opts.pxscale || 3;
    var COLS = opts.cols || 78;
    var cellW = 0, cellH = 0, fontPx = 0;
    var lines = [];
    var showPrompt = false;
    var promptLabel = opts.prompt || 'rm> ';
    var cursorOn = true;
    var inputEl = opts.inputEl || null;
    var localBuffer = '';
    var scrollOffset = 0;
    var lastMaxRows = 1, lastVisualLen = 0;
    var cmdHistory = [], histIndex = 0;

    function resize(){
      var rect = containerEl.getBoundingClientRect();
      // Keep the existing canvas buffer intact when a Terminal window is
      // hidden (display:none while minimized), instead of collapsing to 1x1.
      if ((rect.width < 2 || rect.height < 2) && canvasEl.width > 1 && canvasEl.height > 1) return;
      // getBoundingClientRect forces a synchronous layout, so this is
      // never stale - but the very first resize() call (fired from
      // initBoxComputer's mount effect) can genuinely land before the
      // container has a real box yet, especially in dev where extra
      // render passes/HMR add timing noise. Math.max(1, ...) below stopped
      // that from crashing, but a 1px-tall canvas buffer then just stuck
      // forever, since nothing else ever re-triggered a recompute - the
      // ResizeObserver below is what makes this self-healing instead.
      var w = Math.max(1, Math.round(rect.width / PXSCALE));
      var h = Math.max(1, Math.round(rect.height / PXSCALE));
      canvasEl.width = w; canvasEl.height = h;
      fontPx = Math.max(6, Math.floor(w / COLS * 1.62));
      cellW = w / COLS; cellH = fontPx * 1.55;
      cctx.imageSmoothingEnabled = false;
      render();
    }
    var resizeObserver = new ResizeObserver(function(){ resize(); });
    resizeObserver.observe(containerEl);
    function curValue(){ return inputEl ? inputEl.value : localBuffer; }
    function wrapText(text, maxLen){
      // canvas fillText never wraps on its own - a long line just runs
      // off the edge. Real terminals hard-wrap onto a new row at the
      // column width, so that's what this replicates.
      if (text.length <= maxLen) return [text];
      var out = [];
      for (var i = 0; i < text.length; i += maxLen) out.push(text.slice(i, i + maxLen));
      return out;
    }
    function render(){
      cctx.imageSmoothingEnabled = false;
      cctx.fillStyle = '#080510';
      cctx.fillRect(0, 0, canvasEl.width, canvasEl.height);
      cctx.font = fontPx + 'px Consolas, monospace';
      cctx.textBaseline = 'top';
      var padX = cellW * 0.9, padY = cellH * 0.5;
      var charW = cctx.measureText('M').width || cellW || 1;
      var maxChars = Math.max(10, Math.floor((canvasEl.width - padX * 1.6) / charW));

      var visualRows = [];
      for (var li = 0; li < lines.length; li++) {
        var parts = wrapText(lines[li].text, maxChars);
        for (var pi = 0; pi < parts.length; pi++) visualRows.push({ text: parts[pi], color: lines[li].color });
      }

      var promptRows = [], cursorRowIdx = 0, cursorX = padX;
      if (showPrompt) {
        var val = curValue();
        var full = promptLabel + val;
        var wrappedFull = wrapText(full, maxChars);
        for (var wi = 0; wi < wrappedFull.length; wi++) promptRows.push(wrappedFull[wi]);
        cursorRowIdx = wrappedFull.length - 1;
        cursorX = padX + cctx.measureText(wrappedFull[wrappedFull.length - 1]).width;
      }

      var maxRows = Math.max(1, Math.floor((canvasEl.height - padY * 2) / cellH) - promptRows.length);
      lastMaxRows = maxRows; lastVisualLen = visualRows.length;
      var maxOffset = Math.max(0, visualRows.length - maxRows);
      if (scrollOffset > maxOffset) scrollOffset = maxOffset;
      var end = visualRows.length - scrollOffset;
      var visible = visualRows.slice(Math.max(0, end - maxRows), end);
      for (var i = 0; i < visible.length; i++) {
        cctx.fillStyle = visible[i].color || PRIMARY;
        cctx.fillText(visible[i].text, padX, padY + i * cellH);
      }

      if (showPrompt && scrollOffset === 0) {
        var baseRow = visible.length;
        for (var pr = 0; pr < promptRows.length; pr++) {
          var rowText = promptRows[pr];
          var y = padY + (baseRow + pr) * cellH;
          if (pr === 0) {
            var labelPart = rowText.slice(0, Math.min(rowText.length, promptLabel.length));
            var restPart = rowText.slice(labelPart.length);
            cctx.fillStyle = RED; cctx.fillText(labelPart, padX, y);
            cctx.fillStyle = PRIMARY; cctx.fillText(restPart, padX + cctx.measureText(labelPart).width, y);
          } else {
            cctx.fillStyle = PRIMARY; cctx.fillText(rowText, padX, y);
          }
        }
        if (cursorOn) {
          // sized from the *actual* glyph metrics, not the assumed cell
          // grid - that mismatch was making the cursor block huge
          var curH = fontPx * 1.12;
          cctx.fillStyle = PRIMARY;
          cctx.fillRect(cursorX, padY + (baseRow + cursorRowIdx) * cellH + fontPx * 0.06, charW * 0.82, curH);
        }
      }
    }
    function addLine(text, color){ lines.push({ text: text, color: color }); scrollOffset = 0; render(); }
    function replaceLastLine(text, color){ lines[lines.length - 1] = { text: text, color: color }; render(); }
    function clearLines(){ lines = []; scrollOffset = 0; render(); }
    var blinkTimer = setInterval(function(){ cursorOn = !cursorOn; if (showPrompt) render(); }, 530);

    // scrollback: mouse wheel walks scrollOffset back through visualRows;
    // clamped against the bounds render() computed on its last pass
    // scoped to the canvas itself, not containerEl - for the main terminal
    // containerEl is the whole #screen, shared by every window and the
    // desktop, so listening there ate scroll input for the entire sim
    function onWheel(e){
      e.preventDefault();
      var maxOffset = Math.max(0, lastVisualLen - lastMaxRows);
      var rowsPerNotch = 3;
      scrollOffset = Math.min(maxOffset, Math.max(0, scrollOffset + (e.deltaY < 0 ? rowsPerNotch : -rowsPerNotch)));
      render();
    }
    canvasEl.addEventListener('wheel', onWheel, { passive: false });

    function historyPush(cmd){
      if (!cmd) return;
      if (cmdHistory[cmdHistory.length - 1] !== cmd) cmdHistory.push(cmd);
      histIndex = cmdHistory.length;
    }
    function historyUp(){
      if (!cmdHistory.length) return;
      histIndex = Math.max(0, histIndex - 1);
      var v = cmdHistory[histIndex] || '';
      if (inputEl) inputEl.value = v; else localBuffer = v;
      render();
    }
    function historyDown(){
      if (!cmdHistory.length) return;
      histIndex = Math.min(cmdHistory.length, histIndex + 1);
      var v = histIndex < cmdHistory.length ? cmdHistory[histIndex] : '';
      if (inputEl) inputEl.value = v; else localBuffer = v;
      render();
    }

    // interactive mode: while set, the next line the user submits goes to
    // this function instead of runShellCommand - used for small multi-turn
    // terminal games (e.g. `guess`) without needing a whole separate shell
    // mode. Handler returns true to keep going, false/undefined to exit.
    var activeGame = null;

    return {
      resize: resize, render: render, addLine: addLine, replaceLastLine: replaceLastLine, clearLines: clearLines,
      setPrompt: function(p){ promptLabel = p; },
      getLabel: function(){ return promptLabel; },
      historyPush: historyPush, historyUp: historyUp, historyDown: historyDown,
      showPrompt: function(v){ showPrompt = v; render(); },
      isPromptShown: function(){ return showPrompt; },
      typeLocal: function(v){ localBuffer = v; render(); },
      getLocal: function(){ return localBuffer; },
      getGame: function(){ return activeGame; },
      setGame: function(fn){ activeGame = fn; },
      // the cursor-blink interval outlives its DOM element otherwise -
      // every terminal instance (main + each opened Terminal window) needs
      // this called when it goes away, not just when the whole sim unmounts
      destroy: function(){ clearInterval(blinkTimer); canvasEl.removeEventListener('wheel', onWheel); resizeObserver.disconnect(); },
    };
  }

  var main = createTerm(canvas, screenEl, { prompt: 'login: ', inputEl: input });

  /* ================================================================
     BIOS + LINUX BOOT
     Every phase is tagged with the session id that was active when it
     started. `alive(s)` is checked after every await; power off (or a
     fresh power on) bumps `session`, so a stale chain notices on its
     very next step and stops instead of continuing to write to a
     screen that's supposed to be off.
     ================================================================ */
  var session = 0;
  function alive(s){ return powered && session === s; }

  async function biosPhase(s){
    main.addLine('fedxd.net BIOS v4.51PG (C) FEDXD SYSTEMS 2024-2026', RED);
    main.addLine('', DIM);
    await wait(350); if (!alive(s)) return;
    main.addLine('CPU: RM386SX-40  Cache: 64KB', DIM);
    await wait(260); if (!alive(s)) return;
    main.addLine('Press DEL to enter SETUP', DIM);
    await wait(700); if (!alive(s)) return;
    main.addLine('', DIM);
    main.addLine('Memory Test :     0K OK', WHITE);
    await wait(200); if (!alive(s)) return;
    var mem = 0, target = 65536;
    while (mem < target) {
      mem = Math.min(target, mem + 1400 + Math.floor(Math.random() * 2600));
      main.replaceLastLine('Memory Test : ' + mem + 'K OK', WHITE);
      await wait(85); if (!alive(s)) return;
    }
    playPostBeep();
    await wait(350); if (!alive(s)) return;
    main.addLine('640K Base Memory, ' + (target - 640) + 'K Extended Memory', DIM);
    await wait(550); if (!alive(s)) return;
    main.addLine('', DIM);
    main.addLine('Detecting IDE drives ...', DIM);
    if (!prefersReduced()) playDriveHum(1.8);
    await wait(500); if (!alive(s)) return; if (!prefersReduced()) playSeekClick();
    await wait(500); if (!alive(s)) return; if (!prefersReduced()) playSeekClick();
    await wait(700); if (!alive(s)) return;
    main.addLine('  Primary Master  : FX-QUANTUM LPS40S  40MB', PRIMARY);
    await wait(300); if (!alive(s)) return;
    main.addLine('  Primary Slave   : None', DIM);
    await wait(900); if (!alive(s)) return;
    main.addLine('', DIM);
    main.addLine('Booting from hard disk...', WHITE);
    await wait(900); if (!alive(s)) return;
    main.clearLines();
    await kernelPhase(s);
  }

  var KERNEL_LINES = [
    '[    0.000000] Linux version 5.4.0-rm (' + IDENTITY.handle + '@' + IDENTITY.host + ')',
    '[    0.041233] Command line: root=/dev/hda1 ro quiet',
    '[    0.183921] CPU0: RM386SX-40 detected, 65536K memory',
    '[    0.291832] Console: colour VGA+ 80x25',
    '[    0.402011] pci 0000:00:00.0: bridge configuration',
    '[    0.588213] ide0: FX-QUANTUM LPS40S, 40MB',
    '[    0.812233] EXT2-fs: mounted filesystem read-write',
    '[    1.203441] Freeing unused kernel memory: 640K',
    '[    1.402881] Adding 65536K swap',
    '[    1.611200] random: crng init done',
    '[    1.844931] Welcome to FX-Linux 5.4.0-rm',
  ];
  async function kernelPhase(s){
    for (var i = 0; i < KERNEL_LINES.length; i++) {
      main.addLine(KERNEL_LINES[i], i === KERNEL_LINES.length - 1 ? PRIMARY : DIM);
      await wait(120 + Math.random() * 90); if (!alive(s)) return;
    }
    await wait(500); if (!alive(s)) return;
    main.addLine('', DIM);
    await loginPhase(s);
  }

  function setBootSkipVisible(visible){
    if (!bootSkip) return;
    bootSkip.hidden = !visible;
  }

  function resetSplash(){
    if (!fxSplash) return;
    fxSplash.classList.remove('show');
    fxSplash.setAttribute('aria-hidden', 'true');
    if (fxSplashBar) fxSplashBar.style.width = '0%';
    if (fxSplashStatus) fxSplashStatus.textContent = 'Loading desktop environment...';
  }

  function enterDesktop(){
    setBootSkipVisible(false);
    mode = 'desktop';
    desktop.classList.add('show');
    updateClock();
    if (fxSplash) {
      fxSplash.classList.remove('show');
      fxSplash.setAttribute('aria-hidden', 'true');
    }
    if (pendingApp) {
      var appToOpen = pendingApp;
      var projectToOpen = pendingProject;
      var postToOpen = pendingPost;
      pendingApp = null;
      pendingProject = null;
      pendingPost = null;
      var openOpts = undefined;
      if (projectToOpen) openOpts = { project: projectToOpen };
      else if (postToOpen) openOpts = { post: postToOpen };
      openApp(appToOpen, openOpts);
    }
  }

  async function loginPhase(s){
    mode = 'login';
    main.addLine('fedxd.net login: ' + IDENTITY.handle, WHITE);
    await wait(500); if (!alive(s)) return;
    main.addLine('Password: ********', DIM);
    await wait(650); if (!alive(s)) return;
    main.addLine('Last login: Mon Aug 10 22:14:03 on tty1', DIM);
    main.addLine('', DIM);
    main.addLine('', DIM);
    if (!alive(s)) return;
    // Brief beat on the terminal line before transitioning to the Fx splash screen
    main.addLine('Loading desktop environment...', PRIMARY);
    await wait(600); if (!alive(s)) return;
    startxPhase(session);
  }

  async function startxPhase(s){
    main.showPrompt(false);
    setBootSkipVisible(true);
    resetSplash();
    if (fxSplash) {
      fxSplash.setAttribute('aria-hidden', 'false');
      void fxSplash.offsetWidth;
      fxSplash.classList.add('show');
    }
    playStartupSound();

    await wait(80); if (!alive(s)) return;
    if (fxSplashBar) fxSplashBar.style.width = '35%';
    if (fxSplashStatus) fxSplashStatus.textContent = 'Loading desktop environment...';

    await wait(850); if (!alive(s)) return;
    if (fxSplashBar) fxSplashBar.style.width = '72%';
    if (fxSplashStatus) fxSplashStatus.textContent = 'Initializing window manager...';

    await wait(950); if (!alive(s)) return;
    if (fxSplashBar) fxSplashBar.style.width = '100%';
    if (fxSplashStatus) fxSplashStatus.textContent = 'Ready';

    await wait(650); if (!alive(s)) return;
    enterDesktop();
  }

  function skipBoot(){
    if (!powered || mode === 'desktop') return;
    session++; // invalidates any in-flight bios/kernel/login/startx chain
    clearAnimTimer();
    stopStartupSound();
    stopDriveHum();
    playSwitchClick();
    resetSplash();
    main.clearLines();
    main.showPrompt(false);
    screenEl.classList.remove('poweron', 'poweroff');
    screenEl.classList.add('flicker');
    enterDesktop();
  }

  function focusCatcher(){ input.focus({ preventScroll: true }); }

  // A pending setTimeout from the *previous* power toggle was never being
  // cancelled, so mashing the button fast stacked poweron/poweroff classes
  // together (their animations conflict) and let a stale callback fire
  // after a newer one, undoing it. animTimer + resetScreenAnim fix both.
  var animTimer = null;
  function clearAnimTimer(){ if (animTimer) { clearTimeout(animTimer); animTimer = null; } }
  function resetScreenAnim(){
    screenEl.classList.remove('poweron', 'poweroff', 'flicker');
    void screenEl.offsetWidth; // force reflow so a class re-added below actually restarts its animation
  }

  function powerOn(){
    session++; var mySession = session;
    clearAnimTimer();
    powered = true; mode = 'boot'; bootTime = Date.now();
    if (bootHub) bootHub.classList.add('is-powered');
    setBootSkipVisible(true);
    pwrring.classList.add('on');
    playSwitchClick();
    setTimeout(playDegauss, 90);
    stopStartupSound();
    stopDriveHum();
    resetSplash();
    main.clearLines(); main.showPrompt(false);
    desktop.classList.remove('show');
    closeAllApps();
    // resize() reads getBoundingClientRect(), which - unlike a
    // ResizeObserver's box-size tracking - reflects whatever CSS transform
    // happens to be live at that exact instant. Reading it BEFORE
    // resetScreenAnim() clears any still-playing poweroff/poweron/flicker
    // animation class from a previous toggle could catch .screen mid
    // scale-transform, permanently wedging the canvas at a tiny rendered
    // size (nothing ever re-triggers a correction afterward, since the
    // element's real layout box never actually changes). Reset first.
    resetScreenAnim();
    main.resize();
    if (!prefersReduced()) {
      screenEl.classList.add('poweron');
      animTimer = setTimeout(function(){
        animTimer = null;
        if (session !== mySession) return; // powered off again before the flash finished
        screenEl.classList.remove('poweron');
        screenEl.classList.add('flicker');
        // second, belt-and-suspenders resize once the poweron scale
        // animation has fully finished and been removed - by now .screen
        // is guaranteed untransformed (flicker only animates opacity)
        main.resize();
        biosPhase(mySession);
      }, 560);
    } else {
      screenEl.classList.add('flicker');
      main.resize();
      biosPhase(mySession);
    }
  }
  function powerOff(){
    session++; // invalidates any boot/kernel/login/startx chain still in flight
    clearAnimTimer();
    powered = false; mode = 'boot';
    setBootSkipVisible(false);
    if (bootHub) {
      bootHub.classList.remove('is-powered');
      if (bootHubPower) {
        bootHubPower.disabled = false;
        var hubLabel = bootHubPower.querySelector('span:last-child');
        if (hubLabel) hubLabel.textContent = 'Power On FX-01 Desktop';
      }
    }
    rootmenu.classList.remove('show');
    main.showPrompt(false);
    desktop.classList.remove('show');
    closeAllApps();
    pwrring.classList.remove('on');
    playSwitchClick();
    playCollapseThump();
    stopStartupSound();
    stopDriveHum();
    resetSplash();
    resetScreenAnim();
    if (!prefersReduced()) {
      screenEl.classList.add('poweroff');
      animTimer = setTimeout(function(){
        animTimer = null;
        screenEl.classList.remove('poweroff');
        main.clearLines();
      }, 460);
    } else { main.clearLines(); }
  }
  function pressAndRun(cb){
    pwr.classList.add('pressed');
    setTimeout(function(){ pwr.classList.remove('pressed'); }, 110);
    cb();
  }
  pwr.addEventListener('click', function(){ pressAndRun(function(){ powered ? powerOff() : powerOn(); }); }, { signal: signal });
  if (bootHubPower) {
    bootHubPower.addEventListener('click', function(){ if (!powered) pressAndRun(powerOn); }, { signal: signal });
  }
  if (bootSkip) {
    bootSkip.addEventListener('click', function(e){ e.stopPropagation(); skipBoot(); }, { signal: signal });
  }
  onCleanup(function(){ setBootSkipVisible(false); });
  shutdownBtn.addEventListener('click', function(){ rootmenu.classList.remove('show'); pressAndRun(powerOff); }, { signal: signal });

  /* ================================================================
     SHARED SHELL COMMAND SET (used by main console + Terminal windows)
     ================================================================ */
  var HELP = [
    'available commands:',
    '  help            show this list',
    '  whoami          who runs this thing',
    '  about           short bio',
    '  contact         how to reach me',
    '  hire            why you should hire me',
    '  blog [slug]     engineering blog (opens Blog app on desktop)',
    '  privacy         privacy policy (opens Legal on desktop)',
    '  tos             terms of service (opens Legal on desktop)',
    '  github          open the real GitHub profile in a new tab',
    '  guess           guess a number 1-100',
    '  rps <choice>    rock, paper, or scissors vs the CPU',
    '  ls              list home directory',
    '  pwd             print working directory',
    '  date            current date and time',
    '  uname           system info',
    '  uptime          how long this session has run',
    '  neofetch        system summary',
    '  cowsay <text>   a cow says things',
    '  fortune         a random quote',
    '  echo <text>     print text back',
    '  startx          launch the graphical desktop (Files, Games & more)',
    '  clear           clear the screen',
  ];
  function runShellCommand(raw, term, ctx){
    var trimmed = raw.trim();
    var game = term.getGame();
    if (game) {
      term.addLine(term.getLabel() + trimmed, WHITE);
      var cont = game(trimmed, term);
      if (!cont) term.setGame(null);
      return;
    }
    if (!trimmed) return;
    term.addLine(term.getLabel() + trimmed, WHITE);
    var cmd = trimmed.toLowerCase();
    if (cmd === 'help') { HELP.forEach(function(l){ term.addLine(l, DIM); }); term.addLine('', DIM); return; }
    if (cmd === 'whoami') { term.addLine(IDENTITY.name + ' — ' + IDENTITY.summary, WHITE); term.addLine('', DIM); return; }
    if (cmd === 'about') {
      IDENTITY.typing.forEach(function (line) { term.addLine(line, WHITE); });
      term.addLine('', DIM); return;
    }
    if (cmd === 'contact') {
      term.addLine(IDENTITY.email, WHITE);
      term.addLine(IDENTITY.github.replace(/^https?:\/\//, ''), WHITE);
      term.addLine(IDENTITY.responseTime, DIM);
      term.addLine('', DIM); return;
    }
    if (cmd === 'hire') {
      term.addLine(IDENTITY.name + ' — ' + (skills.header && skills.header.subtitle ? skills.header.subtitle : 'available for hire'), WHITE);
      term.addLine(IDENTITY.achievementsLine, WHITE);
      term.addLine('run `contact` to reach out.', DIM);
      term.addLine('', DIM); return;
    }
    if (cmd === 'blog' || cmd.indexOf('blog ') === 0) {
      var blogArg = trimmed.slice(4).trim();
      var posts = getAllBlogPosts();
      if (blogArg) {
        var needle = blogArg.toLowerCase();
        var match = posts.find(function (p) {
          return p.slug.toLowerCase() === needle ||
            p.slug.toLowerCase().indexOf(needle) !== -1 ||
            p.shortTitle.toLowerCase().indexOf(needle) !== -1 ||
            p.title.toLowerCase().indexOf(needle) !== -1;
        });
        if (!match) {
          term.addLine('blog: no article matching "' + blogArg + '"', RED);
          term.addLine('run `blog` to list all published slugs.', DIM);
          term.addLine('', DIM); return;
        }
        term.addLine(match.title, WHITE);
        term.addLine(match.category + ' · ' + match.readingTimeMinutes + ' min read · updated ' + match.dateModified, DIM);
        term.addLine('https://' + IDENTITY.host + '/blog/' + match.slug, DIM);
        if (ctx === 'window') {
          openApp('blog', { post: match.slug });
          term.addLine('opened in Blog app.', PRIMARY);
        } else {
          term.addLine('run `startx` and open Blog to read on desktop.', DIM);
        }
        term.addLine('', DIM); return;
      }
      term.addLine('engineering blog (' + posts.length + ' articles):', WHITE);
      posts.forEach(function (p) {
        term.addLine('  ' + p.slug + '  (' + p.readingTimeMinutes + 'm · ' + p.dateModified + ')', PRIMARY);
        term.addLine('    ' + p.shortTitle + ' — ' + p.category, DIM);
      });
      if (ctx === 'window') {
        openApp('blog');
        term.addLine('opened Blog window. tip: run `blog <slug>` to jump straight to an article.', DIM);
      } else {
        term.addLine('run `startx` and open Blog to read on desktop.', DIM);
      }
      term.addLine('', DIM); return;
    }
    if (cmd === 'privacy' || cmd === 'tos' || cmd === 'terms' || cmd === 'legal') {
      var targetTab = (cmd === 'tos' || cmd === 'terms') ? 'tos' : 'privacy';
      var docObj = targetTab === 'tos' ? TERMS_OF_SERVICE : PRIVACY_POLICY;
      term.addLine(docObj.title + ' (updated ' + docObj.lastUpdated + ')', WHITE);
      term.addLine('https://' + IDENTITY.host + '/' + docObj.slug, DIM);
      if (ctx === 'window') {
        openApp('legal', { tab: targetTab });
        term.addLine('opened Legal window.', DIM);
      } else {
        term.addLine('run `startx` and open Legal to read on desktop.', DIM);
      }
      term.addLine('', DIM); return;
    }
    if (cmd === 'github') {
      // opens through the visitor's own browser tab, not fetched/proxied -
      // this is the only thing the shell can send you to outside the sim
      term.addLine('opening ' + ALLOWED_LINKS.github + ' ...', WHITE);
      term.addLine('', DIM);
      window.open(ALLOWED_LINKS.github, '_blank', 'noopener,noreferrer');
      return;
    }
    if (cmd === 'guess') {
      var target = Math.floor(Math.random() * 100) + 1;
      var tries = 0;
      term.addLine('guess a number 1-100. type a number, or "quit" to give up.', WHITE);
      term.addLine('', DIM);
      term.setGame(function(input, t){
        var v = input.trim().toLowerCase();
        if (v === 'quit') { t.addLine('gave up - it was ' + target + '.', DIM); t.addLine('', DIM); return false; }
        var n = parseInt(v, 10);
        if (isNaN(n) || v === '') { t.addLine('enter a number 1-100, or "quit"', DIM); t.addLine('', DIM); return true; }
        tries++;
        if (n === target) {
          t.addLine('correct! ' + target + ' in ' + tries + ' guess' + (tries === 1 ? '' : 'es') + '.', PRIMARY);
          t.addLine('', DIM);
          playStartxChime();
          return false;
        }
        t.addLine(n < target ? 'higher' : 'lower', DIM);
        t.addLine('', DIM);
        return true;
      });
      return;
    }
    if (cmd.indexOf('rps') === 0) {
      var rpsChoice = trimmed.split(' ')[1] ? trimmed.split(' ')[1].toLowerCase() : '';
      var rpsOpts = ['rock', 'paper', 'scissors'];
      if (rpsOpts.indexOf(rpsChoice) === -1) {
        term.addLine('usage: rps <rock|paper|scissors>', DIM); term.addLine('', DIM); return;
      }
      var rpsCpu = rpsOpts[Math.floor(Math.random() * 3)];
      term.addLine('you: ' + rpsChoice + '   cpu: ' + rpsCpu, WHITE);
      if (rpsCpu === rpsChoice) { term.addLine('draw.', DIM); }
      else if ((rpsChoice === 'rock' && rpsCpu === 'scissors') || (rpsChoice === 'paper' && rpsCpu === 'rock') || (rpsChoice === 'scissors' && rpsCpu === 'paper')) {
        term.addLine('you win!', PRIMARY); playStartxChime();
      } else {
        term.addLine('you lose.', RED); playCollapseThump();
      }
      term.addLine('', DIM);
      return;
    }
    if (cmd === 'ls') {
      term.addLine('about.md  contact.md  hire.md  privacy.md  terms.md  projects/  blog/  games/  .bashrc', DIM);
      term.addLine('', DIM); return;
    }
    if (cmd === 'pwd') { term.addLine('/home/' + IDENTITY.handle, WHITE); term.addLine('', DIM); return; }
    if (cmd === 'date') { term.addLine(new Date().toString(), WHITE); term.addLine('', DIM); return; }
    if (cmd === 'uname' || cmd === 'uname -a') {
      term.addLine('Linux fedxd.net 5.4.0-rm #1 SMP RM386SX-40 GNU/Linux', WHITE);
      term.addLine('', DIM); return;
    }
    if (cmd === 'uptime') {
      var secs = bootTime ? Math.floor((Date.now() - bootTime) / 1000) : 0;
      var m = Math.floor(secs / 60), sRem = secs % 60;
      term.addLine('up ' + m + 'm ' + sRem + 's, 1 user, load average: 0.08, 0.03, 0.01', WHITE);
      term.addLine('', DIM); return;
    }
    if (cmd === 'neofetch') {
      term.addLine(IDENTITY.handle + '@fedxd.net', RED);
      term.addLine('-----------', RED);
      term.addLine('OS: FX-Linux 5.4.0-rm', WHITE);
      term.addLine('Host: fedxd.net', WHITE);
      term.addLine('Kernel: 5.4.0-rm', WHITE);
      term.addLine('Shell: rmsh 2.0', WHITE);
      term.addLine('CPU: RM386SX-40', WHITE);
      term.addLine('Memory: 65536K', WHITE);
      term.addLine('', DIM);
      // real, live numbers from the actual GitHub account - appended once
      // the fetch resolves rather than editing an existing line in place,
      // so it can't race with whatever the user types in the meantime
      fetch('/api/github/stats').then(function(r){ return r.json(); }).then(function(d){
        term.addLine('github: ' + d.public_repos + ' repos, ' + d.followers + ' followers, ' + d.stars + ' stars', DIM);
        term.addLine('', DIM);
      }).catch(function(){});
      return;
    }
    if (cmd.indexOf('cowsay') === 0) {
      var msg = trimmed.slice(6).trim() || 'moo';
      var bar = new Array(msg.length + 3).join('-');
      term.addLine(' ' + bar, DIM);
      term.addLine('< ' + msg + ' >', WHITE);
      term.addLine(' ' + bar, DIM);
      term.addLine('        \\   ^__^', DIM);
      term.addLine('         \\  (oo)\\_______', DIM);
      term.addLine('            (__)\\       )\\/\\', DIM);
      term.addLine('                ||----w |', DIM);
      term.addLine('                ||     ||', DIM);
      term.addLine('', DIM); return;
    }
    if (cmd === 'fortune') {
      var fortunes = [
        'You will find a bug right before deploying.',
        'A clean commit history is its own reward.',
        'sudo will not save you today.',
        'The fix was one character. It always is.',
        'Someone, somewhere, is grepping your code.',
      ];
      term.addLine(fortunes[Math.floor(Math.random() * fortunes.length)], WHITE);
      term.addLine('', DIM); return;
    }
    if (cmd.indexOf('echo') === 0) {
      term.addLine(trimmed.slice(4).trim(), WHITE);
      term.addLine('', DIM); return;
    }
    if (cmd === 'clear') { term.clearLines(); return; }
    if (cmd === 'sudo' || cmd.indexOf('sudo ') === 0) {
      term.addLine('rm is not in the sudoers file. This incident will be reported.', RED);
      term.addLine('', DIM); return;
    }
    if (cmd === 'startx') {
      // startxPhase() needs the current session token (added when the
      // power-toggle race fix was put in) - this call site never passed
      // it, so alive(undefined) failed immediately and startx did nothing
      if (ctx === 'main') { startxPhase(session); } else { term.addLine('startx: display already active', DIM); term.addLine('', DIM); }
      return;
    }
    term.addLine(cmd.split(' ')[0] + ': command not found', RED);
    term.addLine('', DIM);
  }

  // real shell tab-completion, not the browser's native "jump focus to
  // the next element" behavior a bare <input> gives you by default
  var ALL_CMDS = ['help','whoami','about','ls','contact','hire','blog','privacy','tos','legal','github','guess','rps','pwd','date','uname','uptime','neofetch','cowsay','fortune','echo','startx','clear'];
  function tabComplete(inputEl, term){
    var val = inputEl.value.toLowerCase();
    if (!val) return;
    var match = ALL_CMDS.find(function(c){ return c.indexOf(val) === 0; });
    if (match) { inputEl.value = match; term.render(); }
  }

  input.addEventListener('input', function(){ main.render(); }, { signal: signal });
  input.addEventListener('keydown', function(e){
    if (mode !== 'shell') return;
    // showPrompt(false) (e.g. mid-startx) only hides the drawn prompt, it
    // never blurred/disabled the input - so typing "startx" again while the
    // first one was still animating queued a second, overlapping run of it,
    // which read as the boot text firing "3 times". Block shell input
    // entirely while there's no prompt to be typing into.
    if (!main.isPromptShown()) return;
    if (e.key === 'Enter') {
      var v = input.value; input.value = '';
      main.historyPush(v.trim());
      runShellCommand(v, main, 'main');
      main.render();
    } else if (e.key === 'Tab') {
      e.preventDefault();
      tabComplete(input, main);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      main.historyUp();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      main.historyDown();
    } else if (e.key.length === 1) playKeyClick();
  }, { signal: signal });
  screenEl.addEventListener('click', function(e){
    // #screen is an ancestor of every floating window, so this fired on
    // every click anywhere on the desktop - including inside an open
    // Terminal window, right after that window's own click handler had
    // just focused ITS input. This bubbled-up handler then stole focus
    // straight back to the hidden main-console input, so a windowed
    // Terminal could never actually receive keystrokes. Only refocus the
    // main console when the click wasn't inside a window.
    if (powered && mode === 'shell' && !e.target.closest('.win')) focusCatcher();
  }, { signal: signal });

  // Everything the sim can navigate to for real. `<a>` tags inside PAGES
  // html below either carry data-app (jumps to another app inside the sim,
  // handled by openApp) or data-link (opens a real URL in the visitor's
  // own browser via window.open - never fetched/proxied server-side, so
  // "no special network stuff" as requested). Any link not wired to one of
  // those two things is inert by design - the address bar and page content
  // are not a general-purpose way to browse to arbitrary URLs.
  // ponytail: derived from portfolio_data/links.json (project repos) +
  // IDENTITY. Adding a project to portfolio_data/links.json shows up here
  // without an engine edit.
  function repoSlug(name) {
    return String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }
  var ALLOWED_LINKS = (function () {
    var linkedinEntry = contact.contactInfo.find(function (c) { return /linkedin/i.test(c.title); });
    var out = {
      github: IDENTITY.github,
      email: 'mailto:' + IDENTITY.email,
      linkedin: (linkedinEntry && linkedinEntry.link) || 'https://www.linkedin.com/in/kazim-abbas-60b1b5257',
    };
    Object.keys(linksMap).forEach(function (name) {
      out['repo-' + repoSlug(name)] = linksMap[name];
    });
    return out;
  })();

  /* ================================================================
     REAL SITE CONTENT — pulled from the actual fedxd.net
     source (about-page-content.tsx, data/skills.ts),
     not placeholder copy.
     ================================================================ */
  function renderLegalInline(text) {
    return renderInlineHtml(text, {
      resolveLink: function (href, label) {
        var safeLabel = escapeHtml(label);
        if (href.charAt(0) === '#') {
          return '<a href="' + escapeHtml(href) + '">' + safeLabel + '</a>';
        }
        if (href === '/privacy') {
          return '<a href="#" data-legal-tab="privacy">' + safeLabel + '</a>';
        }
        if (href === '/tos') {
          return '<a href="#" data-legal-tab="tos">' + safeLabel + '</a>';
        }
        if (href.indexOf('mailto:') === 0) {
          return '<a href="#" data-link="email">' + safeLabel + '</a>';
        }
        if (href.indexOf('github.com') !== -1) {
          return '<a href="#" data-link="github">' + safeLabel + '</a>';
        }
        if (href.indexOf('linkedin.com') !== -1) {
          return '<a href="#" data-link="linkedin">' + safeLabel + '</a>';
        }
        return null;
      },
    });
  }
  function renderLegalTable(table) {
    return '<div class="legal-table-wrap"><table><thead><tr>' +
      table.headers.map(function (h) { return '<th>' + escapeHtml(h) + '</th>'; }).join('') +
      '</tr></thead><tbody>' +
      table.rows.map(function (row) {
        return '<tr>' + row.map(function (cell) { return '<td>' + renderLegalInline(cell) + '</td>'; }).join('') + '</tr>';
      }).join('') +
      '</tbody></table></div>';
  }
  function renderLegalBlock(block) {
    if (block.type === 'paragraph') return '<p>' + renderLegalInline(block.text) + '</p>';
    if (block.type === 'subheading') return '<p class="legal-subhead">' + renderLegalInline(block.text) + '</p>';
    if (block.type === 'list') {
      var tag = block.ordered ? 'ol' : 'ul';
      return '<' + tag + '>' + block.items.map(function (it) { return '<li>' + renderLegalInline(it) + '</li>'; }).join('') + '</' + tag + '>';
    }
    if (block.type === 'table') return renderLegalTable(block);
    if (block.type === 'callout') {
      return '<div class="app-card app-card-accent">' +
        (block.title ? '<div class="app-card-title">' + escapeHtml(block.title) + '</div>' : '') +
        '<p class="app-card-desc">' + renderLegalInline(block.text) + '</p></div>';
    }
    return '';
  }
  function renderLegalDocHtml(doc) {
    var tabsHtml =
      '<div class="legal-tabs" role="tablist">' +
      '  <button type="button" class="legal-tab' + (doc.slug === 'privacy' ? ' active' : '') + '" data-legal-tab="privacy">Privacy Policy</button>' +
      '  <button type="button" class="legal-tab' + (doc.slug === 'tos' ? ' active' : '') + '" data-legal-tab="tos">Terms of Service</button>' +
      '</div>';
    var tocHtml =
      '<div class="app-card"><div class="app-card-title">Contents</div><ul class="legal-toc">' +
      doc.sections.map(function (s) {
        return '<li><a href="#' + escapeHtml(s.id) + '">' + escapeHtml(s.number + '. ' + s.title) + '</a></li>';
      }).join('') +
      '</ul></div>';
    var sectionsHtml = doc.sections.map(function (s) {
      var badge = s.audience ? ' <span class="pill">' + escapeHtml(s.audience) + '</span>' : '';
      var bodyHtml = s.blocks.map(renderLegalBlock).join('');
      var subsHtml = (s.subsections || []).map(function (sub) {
        return '<h3 id="' + escapeHtml(sub.id) + '">' + escapeHtml(sub.number + ' ' + sub.title) + '</h3>' +
          sub.blocks.map(renderLegalBlock).join('');
      }).join('');
      return '<hr><h2 id="' + escapeHtml(s.id) + '">' + escapeHtml(s.number + '. ' + s.title) + badge + '</h2>' + bodyHtml + subsHtml;
    }).join('');

    return tabsHtml +
      '<div class="app-hero">' +
      '  <span class="app-kicker">// legal &middot; ' + escapeHtml(doc.slug) + '</span>' +
      '  <h1>' + escapeHtml(doc.title) + '</h1>' +
      '  <p class="legal-meta">Last updated: ' + escapeHtml(doc.lastUpdated) + ' &middot; Effective: ' + escapeHtml(doc.effectiveDate) + '</p>' +
      '</div>' +
      doc.intro.map(function (p) { return '<p>' + renderLegalInline(p) + '</p>'; }).join('') +
      (doc.notice ? '<div class="app-card app-card-accent"><div class="app-card-title">' + escapeHtml(doc.notice.title) + '</div><p class="app-card-desc">' + renderLegalInline(doc.notice.text) + '</p></div>' : '') +
      (doc.overviewTable ? renderLegalTable(doc.overviewTable) : '') +
      tocHtml +
      sectionsHtml +
      '<hr><p>Related: <a href="#" data-legal-tab="' + escapeHtml(doc.relatedDoc.appTab) + '">' + escapeHtml(doc.relatedDoc.label) + ' &rarr;</a></p>';
  }
  var LEGAL_DOCS = {
    privacy: {
      addr: 'http://' + IDENTITY.host + '/privacy',
      html: renderLegalDocHtml(PRIVACY_POLICY),
    },
    tos: {
      addr: 'http://' + IDENTITY.host + '/tos',
      html: renderLegalDocHtml(TERMS_OF_SERVICE),
    },
  };

  var statsGridHtml =
    '<div class="stat-grid">' +
    (homeJson.stats || []).map(function (s) {
      return '<div class="stat-tile"><span class="stat-val">' + escapeHtml(s.value) + '</span><span class="stat-lbl">' + escapeHtml(s.label) + '</span></div>';
    }).join('') +
    '</div>';

  var skillStatsHtml =
    '<div class="stat-grid">' +
    (skills.stats || []).map(function (s) {
      return '<div class="stat-tile"><span class="stat-val">' + escapeHtml(s.value) + '</span><span class="stat-lbl">' + escapeHtml(s.label) + '</span></div>';
    }).join('') +
    '</div>';

  function skillTierLabel(pct) {
    if (pct >= 90) return 'Expert';
    if (pct >= 80) return 'Advanced';
    if (pct >= 70) return 'Proficient';
    return 'Core';
  }

  var PAGES = {
    about: {
      title: 'About Me',
      addr: 'http://' + IDENTITY.host + '/about.html',
      html:
        '<div class="app-hero">' +
        '  <div class="app-hero-top">' +
        '    <span class="app-kicker">// about</span>' +
        '    <span class="app-status-pill">Open to Remote Backend Roles</span>' +
        '  </div>' +
        '  <h1>' + escapeHtml(IDENTITY.name) + '</h1>' +
        '  <p class="app-lead">' + escapeHtml(IDENTITY.summary) + '</p>' +
        statsGridHtml +
        '</div>' +
        renderAboutSections(aboutRaw) +
        '<h2>Experience</h2><div class="app-stack">' +
        experience.experiences.map(function (e) {
          var currentPill = e.current ? '<span class="app-live-dot">Current</span>' : '';
          var techHtml = (e.tech && e.tech.length)
            ? '<div class="app-pills">' + e.tech.map(function (t) { return '<span class="pill">' + escapeHtml(t) + '</span>'; }).join('') + '</div>'
            : '';
          return '<div class="app-card">' +
            '<div class="app-card-head"><div class="app-card-title">' + escapeHtml(e.role) + ' &mdash; ' + escapeHtml(e.company) + ' ' + currentPill + '</div>' +
            '<span class="app-card-meta">' + escapeHtml(e.period) + ' &middot; ' + escapeHtml(e.location) + '</span></div>' +
            '<p class="app-card-desc">' + escapeHtml(e.description) + '</p>' +
            techHtml +
            '</div>';
        }).join('') +
        '</div>' +
        '<h2>Highlights &amp; Awards</h2><div class="app-stack">' +
        achievements.achievements.map(function (a) {
          var bullets = (a.highlights && a.highlights.length)
            ? '<ul class="app-card-list">' + a.highlights.slice(0, 3).map(function (h) { return '<li>' + escapeHtml(h) + '</li>'; }).join('') + '</ul>'
            : '';
          return '<div class="app-card app-card-accent">' +
            '<div class="app-card-head"><div class="app-card-title">' + escapeHtml(a.title) + '</div>' +
            '<span class="app-badge">' + escapeHtml(a.position) + ' &middot; ' + escapeHtml(a.year) + '</span></div>' +
            '<p class="app-card-desc">' + escapeHtml(a.description) + '</p>' +
            bullets +
            '</div>';
        }).join('') +
        '</div>' +
        '<hr><div class="app-actions">' +
        '  <a href="#" class="app-btn app-btn-primary" data-app="projects">Explore Projects &rarr;</a>' +
        '  <a href="#" class="app-btn" data-app="contact">Get In Touch</a>' +
        '</div>',
    },
    contact: {
      title: 'Contact',
      addr: 'http://' + IDENTITY.host + '/contact.html',
      html:
        '<div class="app-hero">' +
        '  <div class="app-hero-top">' +
        '    <span class="app-kicker">// contact</span>' +
        '    <span class="app-status-pill">' + escapeHtml(IDENTITY.responseTime) + '</span>' +
        '  </div>' +
        '  <h1>Get In Touch</h1>' +
        '  <p class="app-lead">' + escapeHtml(contact.header && contact.header.subtitle ? contact.header.subtitle : 'Open to opportunities.') + '</p>' +
        '</div>' +
        '<div class="contact-grid">' +
        contact.contactInfo.map(function (c) {
          var kind = /email/i.test(c.title) ? 'email' : /github/i.test(c.title) ? 'github' : /linkedin/i.test(c.title) ? 'linkedin' : null;
          var iconCls = kind === 'email' ? 'icon-mail' : kind === 'github' ? 'icon-code' : 'icon-user';
          var anchor = kind
            ? '<a href="#" data-link="' + kind + '">' + escapeHtml(c.title) + ' &nearr;</a>'
            : '<a href="' + escapeHtml(c.link) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(c.title) + ' &nearr;</a>';
          return '<div class="app-card contact-card">' +
            '<span class="contact-icon-badge" aria-hidden="true"><span class="icon-mask ' + iconCls + '"></span></span>' +
            '<div class="app-card-title">' + anchor + '</div>' +
            '<span class="app-card-meta">' + escapeHtml(c.value) + '</span>' +
            '</div>';
        }).join('') +
        '</div>' +
        '<h2>Send a Message</h2>' +
        '<form class="contact-form" id="contactForm" novalidate>' +
          '<div class="form-row">' +
            '<div class="contact-field"><label for="cfName">Name</label><input id="cfName" type="text" name="user_name" placeholder="Your name" required /></div>' +
            '<div class="contact-field"><label for="cfEmail">Email</label><input id="cfEmail" type="email" name="email" placeholder="you@example.com" required /></div>' +
          '</div>' +
          '<div class="contact-field"><label for="cfSubj">Subject</label><input id="cfSubj" type="text" name="subject" placeholder="Role, project, or collaboration (optional)" /></div>' +
          '<div class="contact-field"><label for="cfMsg">Message</label><textarea id="cfMsg" name="message" placeholder="Tell me about the role, project, or idea..." rows="5" required></textarea></div>' +
          '<div class="form-actions">' +
            '<button type="submit" class="app-btn app-btn-primary">Send Message &rarr;</button>' +
            '<span class="form-status" id="contactStatus" aria-live="polite"></span>' +
          '</div>' +
        '</form>' +
        '<h2>Open To</h2>' +
        '<div class="app-pills">' +
        IDENTITY.contactTags.map(function (t) { return '<span class="pill">' + escapeHtml(t) + '</span>'; }).join('') +
        '</div>' +
        '<hr><p class="legal-meta">Based in ' + escapeHtml(IDENTITY.location) + ' &middot; ' + escapeHtml(IDENTITY.responseTime) + '</p>',
    },
    hire: {
      title: 'Hire Me',
      addr: 'http://' + IDENTITY.host + '/hire.html',
      html:
        '<div class="app-hero">' +
        '  <div class="app-hero-top">' +
        '    <span class="app-kicker">// hire</span>' +
        '    <span class="app-status-pill">Available for Hire</span>' +
        '  </div>' +
        '  <h1>Skills &amp; Toolkit</h1>' +
        '  <p class="app-lead">' + escapeHtml(skills.header && skills.header.subtitle ? skills.header.subtitle : IDENTITY.summary) + '</p>' +
        skillStatsHtml +
        '  <div class="app-actions">' +
        '    <a class="app-btn app-btn-primary" href="/resume.pdf" download rel="noopener noreferrer">Download resume.pdf</a>' +
        '    <a class="app-btn" href="#" data-app="contact">Contact Me &rarr;</a>' +
        '  </div>' +
        '</div>' +
        skills.categories.map(function (cat) {
          return '<h2>' + escapeHtml(cat.title) + ' <span class="sec-count">' + cat.skills.length + '</span></h2><div class="skill-grid">' +
            cat.skills.map(function (s) {
              var pct = Math.max(0, Math.min(100, Number(s.level) || 0));
              var ico = s.icon ? '<span class="skill-ico" aria-hidden="true">' + escapeHtml(s.icon) + '</span>' : '';
              return '<div class="skill-item">' +
                '<div class="skill-head"><span class="skill-name-wrap">' + ico + '<span>' + escapeHtml(s.name) + '</span></span>' +
                '<span class="skill-right"><span class="skill-tier">' + skillTierLabel(pct) + '</span><span class="skill-pct">' + pct + '%</span></span></div>' +
                '<div class="skill-bar"><div class="skill-fill" style="width:' + pct + '%"></div></div>' +
                '</div>';
            }).join('') +
            '</div>';
        }).join('') +
        '<hr><div class="app-pills">' +
        IDENTITY.contactTags.map(function (t) { return '<span class="pill">' + escapeHtml(t) + '</span>'; }).join('') +
        '</div>',
    },
    legal: {
      title: 'Legal',
      addr: LEGAL_DOCS.privacy.addr,
      html: LEGAL_DOCS.privacy.html,
    },
  };

  /* ================================================================
     FILE MANAGER (virtual filesystem browsing the same content)
     ================================================================ */
  var FS_TREE = {
    name: IDENTITY.handle, type: 'dir', children: [
      { name: 'about.md', type: 'file', app: 'about' },
      { name: 'contact.md', type: 'file', app: 'contact' },
      { name: 'hire.md', type: 'file', app: 'hire' },
      { name: 'privacy.md', type: 'file', app: 'legal', tab: 'privacy' },
      { name: 'terms.md', type: 'file', app: 'legal', tab: 'tos' },
      { name: 'projects', type: 'dir', children: [
        { name: 'readme.md', type: 'file', app: 'projects' },
      ] },
      { name: 'blog', type: 'dir', children: getAllBlogPosts().map(function (p) {
        return { name: p.slug + '.md', type: 'file', app: 'blog', post: p.slug };
      }) },
      { name: 'games', type: 'dir', children: [
        { name: 'minesweeper', type: 'file', app: 'minesweeper' },
        { name: 'snake', type: 'file', app: 'snake' },
        { name: 'tictactoe', type: 'file', app: 'tictactoe' },
        { name: '2048', type: 'file', app: '2048' },
        { name: 'pong', type: 'file', app: 'pong' },
        { name: 'memory', type: 'file', app: 'memory' },
        { name: 'simon', type: 'file', app: 'simon' },
      ] },
    ],
  };

  /* ================================================================
     CONTACT FORM (EmailJS: notify owner + confirm visitor)
     ponytail: imperative DOM mirror of the old React Contact.jsx
     submission. EmailJS service/template IDs and the public key come
     straight from contact.json's form.emailJs block - no env-var
     indirection, the keys are public-by-EmailJS-contract.
     ================================================================ */
  function wireContactForm(body, pageStatusEl){
    var cfg = (contact && contact.form && contact.form.emailJs) || {};
    var form = body.querySelector('#contactForm');
    if (!form) return;
    var submitBtn = form.querySelector('button[type="submit"]');
    var statusEl = form.querySelector('#contactStatus');
    var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    function setStatus(msg, isErr){
      if (statusEl) {
        statusEl.textContent = msg;
        statusEl.classList.toggle('err', !!isErr);
      }
      if (pageStatusEl) pageStatusEl.textContent = msg || 'Done';
    }

    form.addEventListener('submit', function(e){
      e.preventDefault();
      var fd = new FormData(form);
      var name = String(fd.get('user_name') || '').trim();
      var email = String(fd.get('email') || '').trim();
      var subject = String(fd.get('subject') || '').trim();
      var message = String(fd.get('message') || '').trim();

      if (!name || !email || !message) { setStatus('Please fill in name, email, and message.', true); return; }
      if (!EMAIL_RE.test(email)) { setStatus('Enter a valid email.', true); return; }

      submitBtn.disabled = true;
      setStatus('Sending…');

      var payload = {
        user_name: name,
        email: email,
        subject: subject || 'Portfolio Contact',
        message: message,
        timestamp: new Date().toLocaleString(),
      };
      var opts = { publicKey: cfg.publicKey || '' };
      Promise.all([
        emailjs.send(cfg.serviceId, cfg.templates.notification, payload, opts),
        emailjs.send(cfg.serviceId, cfg.templates.confirmation, payload, opts),
      ]).then(function(){
        setStatus('Message sent.');
        form.reset();
      }).catch(function(){
        setStatus('Couldn’t send. Try ' + (cfg.fallbackEmail || IDENTITY.email) + '.', true);
      }).then(function(){
        submitBtn.disabled = false;
      });
    });
  }

  function buildFileManager(body){
    var stack = [FS_TREE];
    function draw(){
      var node = stack[stack.length - 1];
      var pathStr = '/home/' + stack.map(function(n){ return n.name; }).join('/');
      body.innerHTML =
        '<div class="filemgr">' +
        '  <div class="filemgr-toolbar">' +
        '    <button id="fmUp"' + (stack.length <= 1 ? ' disabled' : '') + '>&uarr; Up</button>' +
        '    <span class="filemgr-path">' + pathStr + '</span>' +
        '  </div>' +
        '  <div class="filemgr-list" id="fmList"></div>' +
        '</div>';
      var list = body.querySelector('#fmList');
      var FILE_ICON_MAP = {
        about: 'icon-user',
        projects: 'icon-code',
        blog: 'icon-blog',
        contact: 'icon-mail',
        hire: 'icon-briefcase',
        legal: 'icon-legal',
        minesweeper: 'icon-bomb',
        snake: 'icon-snake',
        tictactoe: 'icon-grid-3x3',
        '2048': 'icon-grid-2x2',
        pong: 'icon-target',
        memory: 'icon-card',
        simon: 'icon-repeat',
      };
      (node.children || []).forEach(function(child){
        var item = document.createElement('div');
        item.className = 'filemgr-item' + (child.type === 'dir' ? ' is-dir' : '');
        var iconCls = child.type === 'dir' ? 'icon-folder' : (FILE_ICON_MAP[child.app] || 'icon-code');
        item.innerHTML = '<div class="glyph"><span class="icon-mask ' + iconCls + '"></span></div><span>' + escapeHtml(child.name) + '</span>';
        item.addEventListener('click', function(){
          if (child.type === 'dir') { stack.push(child); draw(); }
          else {
            var nextOpts = undefined;
            if (child.post) nextOpts = { post: child.post };
            else if (child.tab) nextOpts = { tab: child.tab };
            openApp(child.app, nextOpts);
          }
        });
        list.appendChild(item);
      });
      var up = body.querySelector('#fmUp');
      if (up) up.addEventListener('click', function(){ stack.pop(); draw(); });
    }
    draw();
  }

  /* ================================================================
     MINESWEEPER
     ================================================================ */
  function buildMinesweeper(body){
    var COLS = 9, ROWS = 9, MINES = 10;
    var grid, revealed, flags, over, first;
    var NUMCOLOR = ['', '#5b9bd5', '#4fdc7a', '#3cf28a', '#a463f2', '#e8b23d', '#4fdc7a', '#dff5e6', '#8a8574'];

    function init(){
      grid = [];
      for (var r = 0; r < ROWS; r++) {
        var row = [];
        for (var c = 0; c < COLS; c++) row.push({ mine: false, revealed: false, flagged: false, adj: 0 });
        grid.push(row);
      }
      revealed = 0; flags = 0; over = false; first = true;
    }
    function placeMines(ar, ac){
      var placed = 0;
      while (placed < MINES) {
        var r = Math.floor(Math.random() * ROWS), c = Math.floor(Math.random() * COLS);
        if (grid[r][c].mine || (Math.abs(r - ar) <= 1 && Math.abs(c - ac) <= 1)) continue;
        grid[r][c].mine = true; placed++;
      }
      for (var r2 = 0; r2 < ROWS; r2++) for (var c2 = 0; c2 < COLS; c2++) {
        if (grid[r2][c2].mine) continue;
        var n = 0;
        for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) {
          var rr = r2 + dr, cc = c2 + dc;
          if (rr >= 0 && rr < ROWS && cc >= 0 && cc < COLS && grid[rr][cc].mine) n++;
        }
        grid[r2][c2].adj = n;
      }
    }
    function reveal(r, c){
      if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return;
      var cell = grid[r][c];
      if (cell.revealed || cell.flagged) return;
      cell.revealed = true; revealed++;
      if (cell.adj === 0 && !cell.mine) {
        for (var dr = -1; dr <= 1; dr++) for (var dc = -1; dc <= 1; dc++) if (dr || dc) reveal(r + dr, c + dc);
      }
    }
    function renderBoard(){
      var html = '';
      for (var r = 0; r < ROWS; r++) {
        html += '<div class="mrow">';
        for (var c = 0; c < COLS; c++) {
          var cell = grid[r][c];
          var cls = 'mcell' + (cell.revealed ? ' rev' : '');
          var content = '';
          if (cell.revealed) {
            if (cell.mine) content = '&#128163;';
            else if (cell.adj > 0) content = '<span style="color:' + NUMCOLOR[cell.adj] + '">' + cell.adj + '</span>';
          } else if (cell.flagged) content = '&#9873;';
          html += '<div class="' + cls + '" data-r="' + r + '" data-c="' + c + '">' + content + '</div>';
        }
        html += '</div>';
      }
      return html;
    }

    init();
    body.innerHTML =
      '<div class="msweep">' +
      '  <div class="msweep-bar"><span id="msFlags"></span><button id="msReset">&#128512; reset</button><span id="msStatus"></span></div>' +
      '  <div class="mgrid" id="mGrid"></div>' +
      '</div>';
    var gridEl = body.querySelector('#mGrid');
    var flagsEl = body.querySelector('#msFlags');
    var statusEl = body.querySelector('#msStatus');

    function update(){
      gridEl.innerHTML = renderBoard();
      flagsEl.textContent = 'MINES: ' + (MINES - flags);
    }

    body.querySelector('#msReset').addEventListener('click', function(){ init(); statusEl.textContent = ''; update(); });
    gridEl.addEventListener('click', function(e){
      var cellEl = e.target.closest('.mcell'); if (!cellEl || over) return;
      var r = +cellEl.getAttribute('data-r'), c = +cellEl.getAttribute('data-c');
      var cell = grid[r][c];
      if (cell.flagged) return;
      if (first) { placeMines(r, c); first = false; }
      if (cell.mine) {
        cell.revealed = true; over = true;
        for (var rr = 0; rr < ROWS; rr++) for (var cc = 0; cc < COLS; cc++) if (grid[rr][cc].mine) grid[rr][cc].revealed = true;
        statusEl.textContent = 'BOOM';
        playCollapseThump();
        update();
        return;
      }
      playKeyClick();
      reveal(r, c);
      if (revealed === ROWS * COLS - MINES) { over = true; statusEl.textContent = 'CLEARED'; playStartxChime(); }
      update();
    });
    gridEl.addEventListener('contextmenu', function(e){
      e.preventDefault();
      var cellEl = e.target.closest('.mcell'); if (!cellEl || over) return;
      var r = +cellEl.getAttribute('data-r'), c = +cellEl.getAttribute('data-c');
      var cell = grid[r][c];
      if (cell.revealed) return;
      cell.flagged = !cell.flagged;
      playSeekClick();
      flags += cell.flagged ? 1 : -1;
      update();
    });
    update();
  }

  /* ================================================================
     SNAKE
     ================================================================ */
  function buildSnake(body){
    var COLS = 20, ROWS = 15;
    body.innerHTML =
      '<div class="snake-wrap" tabindex="0">' +
      '  <div class="snake-bar"><span id="snScore">SCORE: 0</span><button id="snReset">&#8635; restart</button><span id="snStatus"></span></div>' +
      '  <canvas class="snake-canvas"></canvas>' +
      '</div>';
    var wrap = body.querySelector('.snake-wrap');
    var canvas = body.querySelector('canvas');
    var ctx = canvas.getContext('2d');
    var scoreEl = body.querySelector('#snScore');
    var statusEl = body.querySelector('#snStatus');
    var cell = 16, snake, dir, nextDir, food, score, over, timer;

    function resizeCanvas(){
      var rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      cell = Math.max(6, Math.floor(Math.min(rect.width / COLS, rect.height / ROWS)));
      canvas.width = cell * COLS;
      canvas.height = cell * ROWS;
      draw();
    }
    function randFood(){
      var pos;
      do { pos = { x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * ROWS) }; }
      while (snake.some(function(s){ return s.x === pos.x && s.y === pos.y; }));
      return pos;
    }
    function draw(){
      ctx.fillStyle = '#0b0f0a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#3cf28a';
      ctx.fillRect(food.x * cell, food.y * cell, cell, cell);
      for (var i = 0; i < snake.length; i++) {
        ctx.fillStyle = i === 0 ? '#f5e3e0' : '#8e85a8';
        ctx.fillRect(snake[i].x * cell + 1, snake[i].y * cell + 1, cell - 2, cell - 2);
      }
    }
    function tick(){
      if (over) return;
      dir = nextDir;
      var head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
      var hit = head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS ||
        snake.some(function(s){ return s.x === head.x && s.y === head.y; });
      if (hit) {
        over = true; statusEl.textContent = 'GAME OVER'; playCollapseThump();
        return;
      }
      snake.unshift(head);
      if (head.x === food.x && head.y === food.y) {
        score += 10; scoreEl.textContent = 'SCORE: ' + score;
        food = randFood(); playKeyClick();
      } else {
        snake.pop();
      }
      draw();
    }
    function reset(){
      snake = [{ x: 8, y: 8 }, { x: 7, y: 8 }, { x: 6, y: 8 }];
      dir = { x: 1, y: 0 }; nextDir = { x: 1, y: 0 };
      score = 0; over = false;
      food = randFood();
      statusEl.textContent = ''; scoreEl.textContent = 'SCORE: 0';
      draw();
    }

    wrap.addEventListener('keydown', function(e){
      var k = e.key;
      if ((k === 'ArrowUp' || k === 'w') && dir.y === 0) { nextDir = { x: 0, y: -1 }; e.preventDefault(); }
      else if ((k === 'ArrowDown' || k === 's') && dir.y === 0) { nextDir = { x: 0, y: 1 }; e.preventDefault(); }
      else if ((k === 'ArrowLeft' || k === 'a') && dir.x === 0) { nextDir = { x: -1, y: 0 }; e.preventDefault(); }
      else if ((k === 'ArrowRight' || k === 'd') && dir.x === 0) { nextDir = { x: 1, y: 0 }; e.preventDefault(); }
    });
    wrap.addEventListener('click', function(){ wrap.focus(); });
    body.querySelector('#snReset').addEventListener('click', reset);

    reset();
    var ro = new ResizeObserver(function(){ resizeCanvas(); });
    ro.observe(canvas);
    requestAnimationFrame(function(){ wrap.focus(); });
    timer = setInterval(tick, 130);

    return function cleanup(){ clearInterval(timer); ro.disconnect(); };
  }

  /* ================================================================
     TIC-TAC-TOE (minimax CPU — never loses)
     ================================================================ */
  function buildTicTacToe(body){
    body.innerHTML =
      '<div class="ttt">' +
      '  <div class="ttt-bar"><span id="tStatus">Your turn (X)</span><button id="tReset">&#8635; restart</button></div>' +
      '  <div class="ttt-board-wrap"><div class="ttt-grid" id="tGrid"></div></div>' +
      '</div>';
    var gridEl = body.querySelector('#tGrid');
    var statusEl = body.querySelector('#tStatus');
    var WINS = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    var board, over;

    function winner(b){
      for (var i = 0; i < WINS.length; i++) {
        var w = WINS[i];
        if (b[w[0]] && b[w[0]] === b[w[1]] && b[w[1]] === b[w[2]]) return b[w[0]];
      }
      if (b.every(function(c){ return c; })) return 'draw';
      return null;
    }
    function minimax(b, player){
      var win = winner(b);
      if (win === 'X') return { score: -1 };
      if (win === 'O') return { score: 1 };
      if (win === 'draw') return { score: 0 };
      var moves = [];
      for (var i = 0; i < 9; i++) {
        if (!b[i]) {
          var b2 = b.slice(); b2[i] = player;
          moves.push({ index: i, score: minimax(b2, player === 'O' ? 'X' : 'O').score });
        }
      }
      var best = moves[0];
      moves.forEach(function(m){
        if (player === 'O' ? m.score > best.score : m.score < best.score) best = m;
      });
      return best;
    }
    function render(){
      gridEl.innerHTML = '';
      board.forEach(function(v, i){
        var c = document.createElement('div');
        c.className = 'ttt-cell';
        c.textContent = v || '';
        if (v === 'X') c.style.color = '#f5e3e0';
        if (v === 'O') c.style.color = '#3cf28a';
        c.addEventListener('click', function(){ play(i); });
        gridEl.appendChild(c);
      });
    }
    function finish(w){
      over = true;
      if (w === 'draw') statusEl.textContent = 'DRAW';
      else if (w === 'X') { statusEl.textContent = 'YOU WIN'; playStartxChime(); }
      else { statusEl.textContent = 'CPU WINS'; playCollapseThump(); }
    }
    function play(i){
      if (over || board[i]) return;
      board[i] = 'X'; playKeyClick();
      var w = winner(board);
      render();
      if (w) { finish(w); return; }
      setTimeout(function(){
        var mv = minimax(board.slice(), 'O');
        if (mv && mv.index !== undefined) board[mv.index] = 'O';
        var w2 = winner(board);
        render();
        if (w2) finish(w2);
      }, 260);
    }
    function reset(){
      board = new Array(9).fill(null);
      over = false;
      statusEl.textContent = 'Your turn (X)';
      render();
    }

    body.querySelector('#tReset').addEventListener('click', reset);
    reset();
  }

  /* ================================================================
     2048
     ================================================================ */
  function build2048(body){
    var SIZE = 4;
    body.innerHTML =
      '<div class="g2048-wrap" tabindex="0">' +
      '  <div class="g2048-bar"><span id="g2Score">SCORE: 0</span><button id="g2Reset">&#8635; restart</button><span id="g2Status"></span></div>' +
      '  <div class="g2048-board" id="g2Board"></div>' +
      '</div>';
    var wrap = body.querySelector('.g2048-wrap');
    var boardEl = body.querySelector('#g2Board');
    var scoreEl = body.querySelector('#g2Score');
    var statusEl = body.querySelector('#g2Status');
    var grid, score, over;

    function emptyCells(){
      var out = [];
      for (var r = 0; r < SIZE; r++) for (var c = 0; c < SIZE; c++) if (!grid[r][c]) out.push({ r: r, c: c });
      return out;
    }
    function spawn(){
      var cells = emptyCells();
      if (!cells.length) return;
      var cell = cells[Math.floor(Math.random() * cells.length)];
      grid[cell.r][cell.c] = Math.random() < 0.9 ? 2 : 4;
    }
    function reset(){
      grid = [];
      for (var r = 0; r < SIZE; r++) grid.push([0, 0, 0, 0]);
      score = 0; over = false;
      spawn(); spawn();
      statusEl.textContent = ''; scoreEl.textContent = 'SCORE: 0';
      render();
    }
    function render(){
      boardEl.innerHTML = '';
      for (var r = 0; r < SIZE; r++) for (var c = 0; c < SIZE; c++) {
        var v = grid[r][c];
        var cell = document.createElement('div');
        cell.className = 'g2048-cell' + (v ? ' v' + Math.min(v, 2048) : '');
        cell.textContent = v || '';
        boardEl.appendChild(cell);
      }
    }
    function slideLine(line){
      var vals = line.filter(function(v){ return v; });
      var merged = [], gained = 0;
      for (var i = 0; i < vals.length; i++) {
        if (i < vals.length - 1 && vals[i] === vals[i + 1]) {
          var m = vals[i] * 2;
          merged.push(m); gained += m; i++;
        } else merged.push(vals[i]);
      }
      while (merged.length < SIZE) merged.push(0);
      return { line: merged, gained: gained };
    }
    function move(dir){
      if (over) return;
      var newGrid = [];
      for (var i = 0; i < SIZE; i++) newGrid.push([0, 0, 0, 0]);
      var gained = 0;
      function getLine(i){
        var line = [];
        for (var j = 0; j < SIZE; j++) line.push(dir === 'left' || dir === 'right' ? grid[i][j] : grid[j][i]);
        if (dir === 'right' || dir === 'down') line.reverse();
        return line;
      }
      function setLine(i, line){
        if (dir === 'right' || dir === 'down') line.reverse();
        for (var j = 0; j < SIZE; j++) {
          if (dir === 'left' || dir === 'right') newGrid[i][j] = line[j]; else newGrid[j][i] = line[j];
        }
      }
      for (var i = 0; i < SIZE; i++) {
        var result = slideLine(getLine(i));
        gained += result.gained;
        setLine(i, result.line);
      }
      var moved = false;
      for (var r = 0; r < SIZE; r++) for (var c = 0; c < SIZE; c++) if (newGrid[r][c] !== grid[r][c]) moved = true;
      if (!moved) return;
      grid = newGrid;
      score += gained;
      scoreEl.textContent = 'SCORE: ' + score;
      if (gained > 0) playSeekClick(); else playKeyClick();
      spawn();
      render();
      checkOver();
    }
    function canMove(){
      if (emptyCells().length) return true;
      for (var r = 0; r < SIZE; r++) for (var c = 0; c < SIZE; c++) {
        var v = grid[r][c];
        if (c < SIZE - 1 && grid[r][c + 1] === v) return true;
        if (r < SIZE - 1 && grid[r + 1][c] === v) return true;
      }
      return false;
    }
    function checkOver(){
      var has2048 = grid.some(function(row){ return row.some(function(v){ return v >= 2048; }); });
      if (has2048) { over = true; statusEl.textContent = 'YOU WIN'; playStartxChime(); return; }
      if (!canMove()) { over = true; statusEl.textContent = 'GAME OVER'; playCollapseThump(); }
    }

    wrap.addEventListener('keydown', function(e){
      var map = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', a: 'left', d: 'right', w: 'up', s: 'down' };
      if (map[e.key]) { e.preventDefault(); move(map[e.key]); }
    });
    wrap.addEventListener('click', function(){ wrap.focus(); });
    body.querySelector('#g2Reset').addEventListener('click', reset);
    reset();
    requestAnimationFrame(function(){ wrap.focus(); });
  }

  /* ================================================================
     PONG (vs a deliberately-imperfect CPU)
     ================================================================ */
  function buildPong(body){
    body.innerHTML =
      '<div class="pong-wrap" tabindex="0">' +
      '  <div class="pong-bar"><span id="pgScore">0 : 0</span><button id="pgReset">&#8635; restart</button><span id="pgStatus"></span></div>' +
      '  <canvas class="pong-canvas"></canvas>' +
      '</div>';
    var wrap = body.querySelector('.pong-wrap');
    var canvas = body.querySelector('canvas');
    var ctx = canvas.getContext('2d');
    var scoreEl = body.querySelector('#pgScore');
    var statusEl = body.querySelector('#pgStatus');
    var PADH = 60, PADW = 8, BALLR = 6;
    var W = 0, H = 0, playerY = 0, cpuY = 0, ballX = 0, ballY = 0, ballVX = 0, ballVY = 0;
    var playerScore = 0, cpuScore = 0, over = false, keys = {};

    function resizeCanvas(){
      var rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      canvas.width = rect.width; canvas.height = rect.height;
      W = canvas.width; H = canvas.height;
    }
    function serve(dir){
      ballX = W / 2; ballY = H / 2;
      var ang = Math.random() * 0.6 - 0.3;
      ballVX = dir * 4;
      ballVY = 4 * Math.sin(ang);
    }
    function reset(){
      playerY = H / 2 - PADH / 2; cpuY = playerY;
      playerScore = 0; cpuScore = 0; over = false;
      statusEl.textContent = ''; scoreEl.textContent = '0 : 0';
      serve(Math.random() < 0.5 ? -1 : 1);
    }
    function draw(){
      ctx.fillStyle = '#0b0f0a'; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#2a2a26'; ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#f5e3e0'; ctx.fillRect(10, playerY, PADW, PADH);
      ctx.fillStyle = '#3cf28a'; ctx.fillRect(W - 10 - PADW, cpuY, PADW, PADH);
      ctx.beginPath(); ctx.arc(ballX, ballY, BALLR, 0, Math.PI * 2); ctx.fillStyle = '#f5e3e0'; ctx.fill();
    }
    function checkWin(){
      if (playerScore >= 7) { over = true; statusEl.textContent = 'YOU WIN'; playStartxChime(); }
      else if (cpuScore >= 7) { over = true; statusEl.textContent = 'CPU WINS'; playCollapseThump(); }
    }
    function tick(){
      if (!W) return;
      if (over) { draw(); return; }
      if (keys.up) playerY -= 6;
      if (keys.down) playerY += 6;
      playerY = Math.max(0, Math.min(H - PADH, playerY));
      var target = ballY - PADH / 2 + (Math.random() * 10 - 5);
      cpuY += Math.max(-4.2, Math.min(4.2, (target - cpuY) * 0.12));
      cpuY = Math.max(0, Math.min(H - PADH, cpuY));

      ballX += ballVX; ballY += ballVY;
      if (ballY < BALLR || ballY > H - BALLR) ballVY *= -1;
      if (ballX - BALLR < 10 + PADW && ballY > playerY && ballY < playerY + PADH && ballVX < 0) {
        ballVX *= -1.05; ballVY += Math.random() * 2 - 1; playKeyClick();
      }
      if (ballX + BALLR > W - 10 - PADW && ballY > cpuY && ballY < cpuY + PADH && ballVX > 0) {
        ballVX *= -1.05; ballVY += Math.random() * 2 - 1; playKeyClick();
      }
      if (ballX < 0) { cpuScore++; scoreEl.textContent = playerScore + ' : ' + cpuScore; checkWin(); if (!over) serve(1); }
      else if (ballX > W) { playerScore++; scoreEl.textContent = playerScore + ' : ' + cpuScore; checkWin(); if (!over) serve(-1); }
      draw();
    }

    wrap.addEventListener('keydown', function(e){
      if (e.key === 'ArrowUp' || e.key === 'w') { keys.up = true; e.preventDefault(); }
      else if (e.key === 'ArrowDown' || e.key === 's') { keys.down = true; e.preventDefault(); }
    });
    wrap.addEventListener('keyup', function(e){
      if (e.key === 'ArrowUp' || e.key === 'w') keys.up = false;
      else if (e.key === 'ArrowDown' || e.key === 's') keys.down = false;
    });
    wrap.addEventListener('pointermove', function(e){
      var rect = canvas.getBoundingClientRect();
      playerY = e.clientY - rect.top - PADH / 2;
    });
    wrap.addEventListener('click', function(){ wrap.focus(); });
    body.querySelector('#pgReset').addEventListener('click', function(){ resizeCanvas(); reset(); });

    var ro = new ResizeObserver(function(){ resizeCanvas(); });
    ro.observe(canvas);
    requestAnimationFrame(function(){ resizeCanvas(); reset(); wrap.focus(); });
    var timer = setInterval(tick, 1000 / 60);

    return function cleanup(){ clearInterval(timer); ro.disconnect(); };
  }

  /* ================================================================
     MEMORY MATCH
     ================================================================ */
  function buildMemory(body){
    var SYMS = ['&#9733;', '&#9829;', '&#9670;', '&#9824;', '&#9827;', '&#9728;', '&#9834;', '&#9760;'];
    body.innerHTML =
      '<div class="mem-wrap">' +
      '  <div class="mem-bar"><span id="memMoves">MOVES: 0</span><button id="memReset">&#8635; restart</button><span id="memStatus"></span></div>' +
      '  <div class="mem-grid" id="memGrid"></div>' +
      '</div>';
    var gridEl = body.querySelector('#memGrid');
    var movesEl = body.querySelector('#memMoves');
    var statusEl = body.querySelector('#memStatus');
    var cards, flipped, matched, moves, busy, flipTimer;

    function shuffle(arr){
      for (var i = arr.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
      }
      return arr;
    }
    function render(){
      gridEl.innerHTML = '';
      cards.forEach(function(sym, i){
        var el = document.createElement('div');
        var isUp = flipped.indexOf(i) !== -1 || matched.indexOf(i) !== -1;
        el.className = 'mem-card' + (isUp ? ' up' : '') + (matched.indexOf(i) !== -1 ? ' matched' : '');
        el.innerHTML = isUp ? sym : '';
        el.addEventListener('click', function(){ flip(i); });
        gridEl.appendChild(el);
      });
    }
    function flip(i){
      if (busy || matched.indexOf(i) !== -1 || flipped.indexOf(i) !== -1) return;
      flipped.push(i);
      playKeyClick();
      render();
      if (flipped.length === 2) {
        moves++;
        movesEl.textContent = 'MOVES: ' + moves;
        busy = true;
        var a = flipped[0], b = flipped[1];
        if (cards[a] === cards[b]) {
          matched.push(a, b);
          flipped = [];
          busy = false;
          render();
          if (matched.length === cards.length) { statusEl.textContent = 'CLEARED in ' + moves; playStartxChime(); }
          else playSeekClick();
        } else {
          try { tone(200, 0.16, 'square', audioCtx().currentTime, 0.08); } catch (e) {}
          flipTimer = setTimeout(function(){ flipped = []; busy = false; flipTimer = null; render(); }, 700);
        }
      }
    }
    function reset(){
      if (flipTimer) { clearTimeout(flipTimer); flipTimer = null; }
      cards = shuffle(SYMS.concat(SYMS));
      flipped = []; matched = []; moves = 0; busy = false;
      movesEl.textContent = 'MOVES: 0';
      statusEl.textContent = '';
      render();
    }
    body.querySelector('#memReset').addEventListener('click', reset);
    reset();

    return function cleanup(){ if (flipTimer) clearTimeout(flipTimer); };
  }

  /* ================================================================
     SIMON SAYS
     ================================================================ */
  function buildSimon(body){
    var COLORS = ['g', 'r', 'y', 'b'];
    body.innerHTML =
      '<div class="simon-wrap">' +
      '  <div class="simon-bar"><span id="smScore">ROUND: 0</span><button id="smReset">&#8635; restart</button><span id="smStatus">watch...</span></div>' +
      '  <div class="simon-pad">' +
      '    <div class="simon-btn g" data-c="g"></div><div class="simon-btn r" data-c="r"></div>' +
      '    <div class="simon-btn y" data-c="y"></div><div class="simon-btn b" data-c="b"></div>' +
      '  </div>' +
      '</div>';
    var scoreEl = body.querySelector('#smScore');
    var statusEl = body.querySelector('#smStatus');
    var btns = {};
    COLORS.forEach(function(c){ btns[c] = body.querySelector('.simon-btn.' + c); });
    var seq, playerPos, accepting, round, timers = [];

    function clearTimers(){ timers.forEach(clearTimeout); timers = []; }
    function flash(c){
      return new Promise(function(resolve){
        btns[c].classList.add('lit');
        var t1 = setTimeout(function(){
          btns[c].classList.remove('lit');
          var t2 = setTimeout(resolve, 150);
          timers.push(t2);
        }, 380);
        timers.push(t1);
      });
    }
    function playSeq(){
      accepting = false;
      statusEl.textContent = 'watch...';
      return new Promise(function(r){ var t = setTimeout(r, 400); timers.push(t); })
        .then(function(){
          var chain = Promise.resolve();
          seq.forEach(function(c){ chain = chain.then(function(){ return flash(c); }); });
          return chain;
        })
        .then(function(){
          accepting = true;
          playerPos = 0;
          statusEl.textContent = 'your turn';
        });
    }
    function nextRound(){
      round++;
      scoreEl.textContent = 'ROUND: ' + round;
      seq.push(COLORS[Math.floor(Math.random() * 4)]);
      playSeq();
    }
    function reset(){
      clearTimers();
      seq = []; round = 0; accepting = false; playerPos = 0;
      scoreEl.textContent = 'ROUND: 0';
      statusEl.textContent = '';
      nextRound();
    }
    function press(c){
      if (!accepting) return;
      btns[c].classList.add('lit');
      var t = setTimeout(function(){ btns[c].classList.remove('lit'); }, 150);
      timers.push(t);
      playKeyClick();
      if (c !== seq[playerPos]) {
        accepting = false;
        statusEl.textContent = 'GAME OVER (round ' + round + ')';
        playCollapseThump();
        return;
      }
      playerPos++;
      if (playerPos === seq.length) {
        accepting = false;
        var t2 = setTimeout(nextRound, 500);
        timers.push(t2);
      }
    }
    COLORS.forEach(function(c){ btns[c].addEventListener('click', function(){ press(c); }); });
    body.querySelector('#smReset').addEventListener('click', reset);
    reset();

    return function cleanup(){ clearTimers(); };
  }

  /* ================================================================
     WINDOW MANAGER
     ================================================================ */
  var openApps = {};
  var activeAppId = null;
  var zTop = 10;

  function updateClock(){
    var t = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
    clockEl.textContent = t;
    msbTimeEl.textContent = t;
  }
  var clockTimer = setInterval(updateClock, 15000);
  onCleanup(function(){ clearInterval(clockTimer); });

  function appIconClass(id){
    if (id === 'term') return 'icon-terminal';
    if (id === 'about') return 'icon-user';
    if (id === 'projects') return 'icon-code';
    if (id === 'blog') return 'icon-blog';
    if (id === 'contact') return 'icon-mail';
    if (id === 'hire') return 'icon-briefcase';
    if (id === 'resume') return 'icon-resume';
    if (id === 'legal') return 'icon-legal';
    if (id === 'files') return 'icon-folder';
    if (id === 'minesweeper') return 'icon-bomb';
    if (id === 'snake') return 'icon-snake';
    if (id === 'tictactoe') return 'icon-grid-3x3';
    if (id === '2048') return 'icon-grid-2x2';
    if (id === 'pong') return 'icon-target';
    if (id === 'memory') return 'icon-card';
    if (id === 'simon') return 'icon-repeat';
    return 'icon-folder';
  }

  function makeWinChrome(title){
    var win = document.createElement('div');
    win.className = 'win';
    win.innerHTML =
      '<div class="win-title"><span class="t">' + title + '</span>' +
      '<div class="win-actions">' +
        '<button type="button" class="win-btn wmin" aria-label="Minimize" title="Minimize"><span class="icon-mask icon-minimize"></span></button>' +
        '<button type="button" class="win-btn wmax" aria-label="Maximize" title="Maximize"><span class="icon-mask icon-maximize"></span></button>' +
        '<button type="button" class="win-btn wclose" aria-label="Close" title="Close"><span class="icon-mask icon-close"></span></button>' +
      '</div></div>' +
      '<div class="win-body"></div>' +
      '<div class="win-resize" aria-hidden="true"></div>';
    return win;
  }
  function bringToFront(win){ zTop++; win.style.zIndex = zTop; }
  function findTopVisibleApp(){
    var bestId = null;
    var bestZ = -1;
    Object.keys(openApps).forEach(function(id){
      var app = openApps[id];
      if (!app || app.minimized) return;
      var z = parseInt(app.win.style.zIndex || '0', 10) || 0;
      if (z >= bestZ) { bestZ = z; bestId = id; }
    });
    return bestId;
  }
  function syncFocusedClasses(){
    Object.keys(openApps).forEach(function(id){
      var app = openApps[id];
      if (!app) return;
      app.win.classList.toggle('is-focused', !app.minimized && id === activeAppId);
    });
  }
  function clampFloatingRect(win){
    if (isSmall()) return;
    var areaW = windowsEl.clientWidth || window.innerWidth;
    var areaH = windowsEl.clientHeight || Math.max(240, window.innerHeight - 34);
    var w = parseFloat(win.style.width) || win.offsetWidth || 480;
    var h = parseFloat(win.style.height) || win.offsetHeight || 360;
    var clampedW = Math.min(w, Math.max(320, areaW));
    var clampedH = Math.min(h, Math.max(240, areaH));
    win.style.width = clampedW + 'px';
    win.style.height = clampedH + 'px';
    var l = parseFloat(win.style.left);
    var t = parseFloat(win.style.top);
    if (!isNaN(l)) {
      var minLeft = -Math.max(0, clampedW - 100);
      var maxLeft = Math.max(0, areaW - 100);
      win.style.left = Math.min(Math.max(minLeft, l), maxLeft) + 'px';
    }
    if (!isNaN(t)) {
      var maxTop = Math.max(0, areaH - 36);
      win.style.top = Math.min(Math.max(0, t), maxTop) + 'px';
    }
  }
  function updateMaxButton(app){
    var maxBtn = app.win.querySelector('.wmax');
    if (!maxBtn) return;
    var icon = maxBtn.querySelector('.icon-mask');
    if (app.maximized) {
      maxBtn.setAttribute('aria-label', 'Restore');
      maxBtn.setAttribute('title', 'Restore');
      if (icon) { icon.classList.remove('icon-maximize'); icon.classList.add('icon-restore'); }
    } else {
      maxBtn.setAttribute('aria-label', 'Maximize');
      maxBtn.setAttribute('title', 'Maximize');
      if (icon) { icon.classList.remove('icon-restore'); icon.classList.add('icon-maximize'); }
    }
  }
  function canAnimateWin(win){
    return !prefersReduced() && win && typeof win.animate === 'function';
  }
  function cancelWinAnim(app){
    if (!app) return;
    if (app.anim) {
      app.anim.onfinish = null;
      app.anim.oncancel = null;
      try { app.anim.cancel(); } catch (e) {}
      app.anim = null;
    }
    app.win.classList.remove('is-animating', 'is-minimizing');
  }
  function getTaskTargetRect(id){
    var btn = tasklist.querySelector('.taskbtn[data-app="' + id.replace(/"/g, '\\"') + '"]');
    var listRect = tasklist.getBoundingClientRect();
    if (btn) {
      var btnRect = btn.getBoundingClientRect();
      var icon = btn.querySelector('.ticon');
      var iconRect = icon ? icon.getBoundingClientRect() : btnRect;
      var cx = iconRect.left + iconRect.width / 2;
      var cy = iconRect.top + iconRect.height / 2;
      if (listRect.width > 0) {
        cx = Math.min(Math.max(listRect.left + 12, cx), listRect.right - 12);
      }
      return {
        cx: cx,
        cy: cy,
        width: Math.max(24, btnRect.width),
        height: Math.max(18, btnRect.height),
      };
    }
    var panelRect = (tasklist.parentElement || desktop).getBoundingClientRect();
    return {
      cx: panelRect.left + 80,
      cy: panelRect.top + panelRect.height / 2,
      width: 110,
      height: 24,
    };
  }
  function computeRectTransform(baseRect, targetRect){
    var bw = Math.max(1, baseRect.width);
    var bh = Math.max(1, baseRect.height);
    var baseCx = baseRect.left + bw / 2;
    var baseCy = baseRect.top + bh / 2;
    var targetCx = targetRect.left + targetRect.width / 2;
    var targetCy = targetRect.top + targetRect.height / 2;
    return {
      dx: targetCx - baseCx,
      dy: targetCy - baseCy,
      sx: Math.max(0.05, targetRect.width / bw),
      sy: Math.max(0.05, targetRect.height / bh),
    };
  }
  function computeConvergeTransform(baseRect, taskTarget){
    var bw = Math.max(1, baseRect.width);
    var bh = Math.max(1, baseRect.height);
    var baseCx = baseRect.left + bw / 2;
    var baseCy = baseRect.top + bh / 2;
    var sx = Math.min(0.28, Math.max(0.08, taskTarget.width / bw));
    var sy = Math.min(0.18, Math.max(0.045, taskTarget.height / bh));
    return {
      dx: taskTarget.cx - baseCx,
      dy: taskTarget.cy - baseCy,
      sx: sx,
      sy: sy,
    };
  }
  function formatTransform(t){
    return 'translate(' + t.dx.toFixed(2) + 'px, ' + t.dy.toFixed(2) + 'px) scale(' + t.sx.toFixed(4) + ', ' + t.sy.toFixed(4) + ')';
  }
  function runWinAnim(app, keyframes, opts, onDone){
    cancelWinAnim(app);
    app.win.classList.add('is-animating');
    var anim = app.win.animate(keyframes, opts);
    app.anim = anim;
    var finish = function(completed){
      if (app.anim !== anim) return;
      app.anim = null;
      app.win.classList.remove('is-animating', 'is-minimizing');
      if (completed && onDone) onDone();
      try { anim.cancel(); } catch (e) {}
    };
    anim.onfinish = function(){ finish(true); };
    anim.oncancel = function(){
      if (app.anim === anim) {
        app.anim = null;
        app.win.classList.remove('is-animating', 'is-minimizing');
      }
    };
    return anim;
  }
  function animateFlip(app, firstRect, fromRadius, toRadius, duration){
    if (!canAnimateWin(app.win) || !firstRect || firstRect.width < 2 || firstRect.height < 2) return;
    var lastRect = app.win.getBoundingClientRect();
    if (lastRect.width < 2 || lastRect.height < 2) return;
    var start = computeRectTransform(lastRect, firstRect);
    if (Math.abs(start.dx) < 1 && Math.abs(start.dy) < 1 && Math.abs(start.sx - 1) < 0.01 && Math.abs(start.sy - 1) < 0.01) return;
    runWinAnim(app, [
      { transform: formatTransform(start), borderRadius: fromRadius },
      { transform: 'translate(0px, 0px) scale(1, 1)', borderRadius: toRadius },
    ], {
      duration: duration,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    });
  }
  function focusApp(id, opts){
    var app = openApps[id];
    if (!app) return;
    var skipAnim = !!(opts && opts.skipAnim);
    var wasMinimized = app.minimized;
    var midMinimizeRect = null;
    var midMinimizeOpacity = 0;
    if (wasMinimized) {
      if (app.win.classList.contains('is-minimizing')) {
        midMinimizeRect = app.win.getBoundingClientRect();
        midMinimizeOpacity = parseFloat(getComputedStyle(app.win).opacity || '0.4') || 0.4;
      }
      cancelWinAnim(app);
      app.minimized = false;
      app.win.classList.remove('is-minimized');
      if (!app.maximized) clampFloatingRect(app.win);
    }
    bringToFront(app.win);
    activeAppId = id;
    syncFocusedClasses();
    syncTaskbar();
    if (wasMinimized && app.term) {
      app.term.resize();
      requestAnimationFrame(function(){ if (openApps[id] && openApps[id].term) openApps[id].term.resize(); });
    }
    if (wasMinimized && !skipAnim && canAnimateWin(app.win)) {
      var lastRect = app.win.getBoundingClientRect();
      if (lastRect.width >= 2 && lastRect.height >= 2) {
        var fromT = midMinimizeRect && midMinimizeRect.width >= 2
          ? computeRectTransform(lastRect, midMinimizeRect)
          : computeConvergeTransform(lastRect, getTaskTargetRect(id));
        var startOpacity = midMinimizeRect ? midMinimizeOpacity : 0;
        runWinAnim(app, [
          { transform: formatTransform(fromT), opacity: startOpacity, offset: 0 },
          { opacity: Math.max(0.75, startOpacity), offset: 0.35 },
          { transform: 'translate(0px, 0px) scale(1, 1)', opacity: 1, offset: 1 },
        ], {
          duration: 250,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        });
      }
    }
  }
  function minimizeApp(id){
    var app = openApps[id];
    if (!app || app.minimized) return;
    var liveRect = app.win.getBoundingClientRect();
    var hadAnim = !!app.anim;
    var liveOpacity = hadAnim ? (parseFloat(getComputedStyle(app.win).opacity || '1') || 1) : 1;
    cancelWinAnim(app);
    var baseRect = app.win.getBoundingClientRect();
    app.minimized = true;
    app.win.classList.remove('is-focused');
    if (document.activeElement && app.win.contains(document.activeElement)) {
      try { document.activeElement.blur(); } catch (e) {}
    }
    if (activeAppId === id) {
      activeAppId = findTopVisibleApp();
    }
    syncFocusedClasses();
    syncTaskbar();
    if (!canAnimateWin(app.win) || baseRect.width < 2 || baseRect.height < 2) {
      app.win.classList.add('is-minimized');
      return;
    }
    var fromT = hadAnim && liveRect.width >= 2
      ? computeRectTransform(baseRect, liveRect)
      : { dx: 0, dy: 0, sx: 1, sy: 1 };
    var toT = computeConvergeTransform(baseRect, getTaskTargetRect(id));
    runWinAnim(app, [
      { transform: formatTransform(fromT), opacity: liveOpacity, offset: 0 },
      { opacity: Math.min(liveOpacity, 0.65), offset: 0.6 },
      { transform: formatTransform(toT), opacity: 0, offset: 1 },
    ], {
      duration: 230,
      easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
      fill: 'forwards',
    }, function(){
      if (openApps[id] === app && app.minimized) {
        app.win.classList.add('is-minimized');
      }
    });
    app.win.classList.add('is-minimizing');
  }
  function toggleMaximizeApp(id){
    if (isSmall()) return;
    var app = openApps[id];
    if (!app) return;
    var wasMinimized = app.minimized;
    if (wasMinimized) {
      focusApp(id, { skipAnim: true });
    }
    var firstRect = app.win.getBoundingClientRect();
    cancelWinAnim(app);
    var wasMaximized = app.maximized;
    if (!wasMaximized) {
      app.restoreRect = {
        left: app.win.style.left,
        top: app.win.style.top,
        width: app.win.style.width,
        height: app.win.style.height,
      };
      app.maximized = true;
      app.win.classList.add('is-maximized');
    } else {
      app.maximized = false;
      app.win.classList.remove('is-maximized');
      if (app.restoreRect) {
        app.win.style.left = app.restoreRect.left;
        app.win.style.top = app.restoreRect.top;
        app.win.style.width = app.restoreRect.width;
        app.win.style.height = app.restoreRect.height;
      }
      clampFloatingRect(app.win);
    }
    updateMaxButton(app);
    focusApp(id, { skipAnim: true });
    if (app.term) {
      app.term.resize();
      requestAnimationFrame(function(){ if (openApps[id] && openApps[id].term) openApps[id].term.resize(); });
    }
    if (!wasMinimized) {
      animateFlip(
        app,
        firstRect,
        wasMaximized ? '0px' : '10px',
        wasMaximized ? '10px' : '0px',
        wasMaximized ? 230 : 240
      );
    }
  }
  function closeAllApps(){
    Object.keys(openApps).forEach(function(id){
      if (openApps[id]) {
        cancelWinAnim(openApps[id]);
        if (openApps[id].cleanup) {
          try { openApps[id].cleanup(); } catch (e) {}
        }
      }
    });
    windowsEl.innerHTML = '';
    tasklist.innerHTML = '';
    openApps = {};
    activeAppId = null;
    zTop = 10;
  }
  function makeDraggable(win, handle, id){
    var dragging = false, ox = 0, oy = 0;
    handle.addEventListener('pointerdown', function(e){
      if (isSmall()) return;
      // setPointerCapture on the handle redirects the eventual click to
      // the handle too (per spec, capture retargets the compat mouse
      // events derived from this pointer) - if that capture were taken
      // unconditionally, clicking the window buttons inside the title bar
      // would never actually fire *their* click. Bail before capturing.
      if (e.target.closest('.win-btn')) return;
      focusApp(id);
      if (openApps[id] && openApps[id].maximized) return;
      cancelWinAnim(openApps[id]);
      dragging = true; handle.setPointerCapture(e.pointerId);
      ox = e.clientX - win.offsetLeft; oy = e.clientY - win.offsetTop;
    });
    handle.addEventListener('pointermove', function(e){
      if (!dragging) return;
      var areaW = windowsEl.clientWidth || window.innerWidth;
      var areaH = windowsEl.clientHeight || Math.max(240, window.innerHeight - 34);
      var minLeft = -Math.max(0, win.offsetWidth - 100);
      var maxLeft = Math.max(0, areaW - 100);
      var maxTop = Math.max(0, areaH - 36);
      win.style.left = Math.min(Math.max(minLeft, e.clientX - ox), maxLeft) + 'px';
      win.style.top = Math.min(Math.max(0, e.clientY - oy), maxTop) + 'px';
    });
    handle.addEventListener('pointerup', function(){ dragging = false; });
    handle.addEventListener('pointercancel', function(){ dragging = false; });
  }
  function makeResizable(win, handle, termApi, id){
    var resizing = false, sx = 0, sy = 0, sw = 0, sh = 0;
    handle.addEventListener('pointerdown', function(e){
      if (isSmall()) return;
      if (openApps[id] && openApps[id].maximized) return;
      cancelWinAnim(openApps[id]);
      resizing = true; handle.setPointerCapture(e.pointerId);
      sx = e.clientX; sy = e.clientY; sw = win.offsetWidth; sh = win.offsetHeight;
      focusApp(id);
      e.stopPropagation();
    });
    handle.addEventListener('pointermove', function(e){
      if (!resizing) return;
      win.style.width = Math.max(320, sw + (e.clientX - sx)) + 'px';
      win.style.height = Math.max(240, sh + (e.clientY - sy)) + 'px';
      if (termApi) termApi.resize();
    });
    handle.addEventListener('pointerup', function(){ resizing = false; });
    handle.addEventListener('pointercancel', function(){ resizing = false; });
  }

  function appTitle(id){
    if (id === 'term') return 'Terminal — ' + IDENTITY.handle + '@fedxd.net';
    if (id === 'projects') return 'Projects';
    if (id === 'blog') return 'Blog';
    if (id === 'files') return 'My Files';
    if (id === 'resume') return 'Resume';
    if (id === 'minesweeper') return 'Minesweeper';
    if (id === 'snake') return 'Snake';
    if (id === 'tictactoe') return 'Tic-Tac-Toe';
    if (id === '2048') return '2048';
    if (id === 'pong') return 'Pong';
    if (id === 'memory') return 'Memory Match';
    if (id === 'simon') return 'Simon Says';
    return PAGES[id].title;
  }
  function openApp(id, opts){
    if (openApps[id]) {
      focusApp(id);
      if (id === 'legal' && opts && opts.tab && openApps[id].setLegalTab) {
        openApps[id].setLegalTab(opts.tab);
      }
      if (id === 'blog' && opts && opts.post && openApps[id].openBlogPost) {
        openApps[id].openBlogPost(opts.post);
      }
      if (id === 'projects' && opts && opts.project && openApps[id].openProjectSlug) {
        openApps[id].openProjectSlug(opts.project);
      }
      return;
    }
    var isTerm = id === 'term';
    var win = makeWinChrome(appTitle(id));
    var small = isSmall();
    var n = Object.keys(openApps).length;
    var isWideApp = id === 'projects' || id === 'blog';
    var areaW = windowsEl.clientWidth || window.innerWidth;
    var areaH = windowsEl.clientHeight || Math.max(300, window.innerHeight - 34);
    var defaultW = isWideApp
      ? Math.min(880, Math.max(460, areaW - 110))
      : Math.min(760, Math.max(420, areaW - 150));
    var defaultH = isWideApp
      ? Math.min(580, Math.max(360, areaH - 48))
      : Math.min(540, Math.max(320, areaH - 64));
    defaultW = Math.min(defaultW, Math.max(320, areaW - 16));
    defaultH = Math.min(defaultH, Math.max(240, areaH - 16));
    var baseLeft = (isWideApp ? 86 : 112) + (n % 6) * 28;
    var baseTop = 22 + (n % 6) * 24;
    var spawnLeft = Math.max(8, Math.min(baseLeft, Math.max(8, areaW - defaultW - 8)));
    var spawnTop = Math.max(8, Math.min(baseTop, Math.max(8, areaH - defaultH - 8)));
    win.style.left = small ? '0px' : spawnLeft + 'px';
    win.style.top = small ? '0px' : spawnTop + 'px';
    win.style.width = small ? '100%' : defaultW + 'px';
    win.style.height = small ? '100%' : defaultH + 'px';
    windowsEl.appendChild(win);

    var body = win.querySelector('.win-body');
    var termApi = null;
    var cleanup = null;
    var setLegalTab = null;
    var openBlogPost = null;
    var openProjectSlug = null;
    if (isTerm) {
      body.innerHTML = '<div class="win-term"><canvas></canvas>' +
        '<input class="typecatcher" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Terminal input" /></div>';
      var c = body.querySelector('canvas'), holder = body.querySelector('.win-term');
      var winInput = body.querySelector('input');
      termApi = createTerm(c, holder, { prompt: IDENTITY.handle + '@fedxd.net:~$ ', inputEl: winInput });
      cleanup = function(){ termApi.destroy(); };
      termApi.resize();
      termApi.addLine('Last login: just now', DIM);
      termApi.addLine('', DIM);
      termApi.showPrompt(true);
      requestAnimationFrame(function(){
        if (openApps[id] && openApps[id].term) openApps[id].term.resize();
      });
      holder.addEventListener('click', function(){ winInput.focus({ preventScroll: true }); });
      winInput.addEventListener('input', function(){ termApi.render(); });
      winInput.addEventListener('keydown', function(e){
        if (e.key === 'Enter') {
          var v = winInput.value; winInput.value = '';
          termApi.historyPush(v.trim());
          runShellCommand(v, termApi, 'window');
          termApi.render();
        } else if (e.key === 'Tab') {
          e.preventDefault();
          tabComplete(winInput, termApi);
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          termApi.historyUp();
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          termApi.historyDown();
        } else if (e.key.length === 1) playKeyClick();
      });
    } else if (id === 'projects') {
      cleanup = buildProjectsApp(body, {
        initialProject: opts && opts.project ? opts.project : null,
        onApiReady: function (api) {
          openProjectSlug = api.openProject;
        },
        openExternal: function (url) {
          if (/^https?:\/\//i.test(url)) {
            window.open(url, '_blank', 'noopener,noreferrer');
          }
        },
      });
    } else if (id === 'blog') {
      var blogHandle = buildBlogApp(body, {
        initialPost: opts && opts.post ? opts.post : null,
        openExternal: function (url) {
          if (/^https?:\/\//i.test(url)) {
            window.open(url, '_blank', 'noopener,noreferrer');
          }
        },
        openApp: function (targetApp, targetOpts) {
          openApp(targetApp, targetOpts);
        },
        openProject: function (slug) {
          openApp('projects', { project: slug });
        },
      });
      cleanup = blogHandle.cleanup;
      openBlogPost = blogHandle.openPost;
    } else if (id === 'files') {
      buildFileManager(body);
    } else if (id === 'minesweeper') {
      buildMinesweeper(body);
    } else if (id === 'snake') {
      cleanup = buildSnake(body);
    } else if (id === 'tictactoe') {
      buildTicTacToe(body);
    } else if (id === '2048') {
      build2048(body);
    } else if (id === 'pong') {
      cleanup = buildPong(body);
    } else if (id === 'memory') {
      cleanup = buildMemory(body);
    } else if (id === 'simon') {
      cleanup = buildSimon(body);
    } else {
      var page = PAGES[id];
      var initialTab = (id === 'legal' && opts && opts.tab && LEGAL_DOCS[opts.tab]) ? opts.tab : 'privacy';
      var activeHtml = id === 'legal' ? LEGAL_DOCS[initialTab].html : page.html;
      body.innerHTML =
        '<div class="app-view">' +
        '  <div class="app-scroll">' + activeHtml + '</div>' +
        '</div>';

      var pageEl = body.querySelector('.app-scroll');
      if (id === 'legal') {
        setLegalTab = function (tab) {
          var next = LEGAL_DOCS[tab] || LEGAL_DOCS.privacy;
          pageEl.innerHTML = next.html;
          pageEl.scrollTop = 0;
        };
      }
      // Links inside page content: data-app jumps to another window inside the
      // sim, data-legal-tab switches Legal tabs, #anchor scrolls within the
      // active view, download links pass through, and data-link opens a real
      // URL restricted to ALLOWED_LINKS.
      pageEl.addEventListener('click', function(e){
        var tabTrigger = e.target.closest('[data-legal-tab]');
        if (tabTrigger && setLegalTab) {
          e.preventDefault();
          setLegalTab(tabTrigger.getAttribute('data-legal-tab'));
          return;
        }
        var link = e.target.closest('a');
        if (!link) return;
        if (link.hasAttribute('download')) return;
        e.preventDefault();
        var href = link.getAttribute('href') || '';
        if (href.charAt(0) === '#' && href.length > 1) {
          var anchorId = href.slice(1);
          var target = pageEl.querySelector('[id="' + anchorId.replace(/"/g, '\\"') + '"]');
          if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
        var appId = link.getAttribute('data-app');
        if (appId) { openApp(appId); return; }
        var linkKey = link.getAttribute('data-link');
        if (linkKey && ALLOWED_LINKS[linkKey]) {
          window.open(ALLOWED_LINKS[linkKey], '_blank', 'noopener,noreferrer');
        }
      });
      if (id === 'contact') wireContactForm(body, null);
    }

    var titleEl = win.querySelector('.win-title');
    win.querySelector('.wmin').addEventListener('click', function(e){ e.stopPropagation(); minimizeApp(id); });
    win.querySelector('.wmax').addEventListener('click', function(e){ e.stopPropagation(); toggleMaximizeApp(id); });
    win.querySelector('.wclose').addEventListener('click', function(e){ e.stopPropagation(); closeApp(id); });
    titleEl.addEventListener('dblclick', function(e){
      if (e.target.closest('.win-btn')) return;
      toggleMaximizeApp(id);
    });
    win.addEventListener('pointerdown', function(e){
      if (e.target.closest('.win-btn')) return;
      focusApp(id);
    });
    makeDraggable(win, titleEl, id);
    makeResizable(win, win.querySelector('.win-resize'), termApi, id);

    openApps[id] = {
      id: id,
      win: win,
      term: termApi,
      cleanup: cleanup,
      setLegalTab: setLegalTab,
      openBlogPost: openBlogPost,
      openProjectSlug: openProjectSlug,
      minimized: false,
      maximized: false,
      restoreRect: null,
      anim: null,
    };
    focusApp(id);
  }
  function closeApp(id){
    if (!openApps[id]) return;
    cancelWinAnim(openApps[id]);
    if (openApps[id].cleanup) openApps[id].cleanup();
    openApps[id].win.remove();
    delete openApps[id];
    if (activeAppId === id) {
      activeAppId = findTopVisibleApp();
    }
    syncFocusedClasses();
    syncTaskbar();
  }
  function syncTaskbar(){
    tasklist.innerHTML = '';
    Object.keys(openApps).forEach(function(id){
      var app = openApps[id];
      if (!app) return;
      var isActive = !app.minimized && activeAppId === id;
      var title = appTitle(id);
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'taskbtn' + (isActive ? ' active' : '') + (app.minimized ? ' minimized' : '');
      b.setAttribute('data-app', id);
      b.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      b.title = app.minimized ? ('Restore ' + title) : (isActive ? ('Minimize ' + title) : ('Focus ' + title));
      var icon = document.createElement('span');
      icon.className = 'ticon icon-mask ' + appIconClass(id);
      icon.setAttribute('aria-hidden', 'true');
      var label = document.createElement('span');
      label.className = 'tlabel';
      label.textContent = title;
      var x = document.createElement('span');
      x.className = 'tclose';
      x.textContent = '×';
      x.setAttribute('aria-label', 'Close ' + title);
      x.title = 'Close ' + title;
      b.appendChild(icon);
      b.appendChild(label);
      b.appendChild(x);
      b.addEventListener('click', function(e){
        if (e.target === x || (e.target.closest && e.target.closest('.tclose'))) {
          closeApp(id);
          return;
        }
        if (app.minimized) {
          focusApp(id);
        } else if (activeAppId === id) {
          minimizeApp(id);
        } else {
          focusApp(id);
        }
      });
      tasklist.appendChild(b);
    });
  }

  // ponytail: Resume dicon triggers the PDF download instead of opening a
  // window - matches what the user actually wants from this tile.
  function downloadResume(){
    var a = document.createElement('a');
    a.href = '/resume.pdf';
    a.download = '';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a); a.click(); a.remove();
  }
  function isPlainLeftClick(e){
    return !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && (e.button === 0 || e.button === undefined);
  }
  root.querySelectorAll('.dicon').forEach(function(el){
    var app = el.getAttribute('data-app');
    var isAnchor = el.tagName === 'A';
    if (app === 'resume') {
      el.addEventListener('click', function(e){
        if (isAnchor && !isPlainLeftClick(e)) return;
        if (isAnchor) e.preventDefault();
        downloadResume();
      }, { signal: signal });
      if (!isAnchor) el.addEventListener('keydown', function(e){ if (e.key === 'Enter') downloadResume(); }, { signal: signal });
      return;
    }
    el.addEventListener('click', function(e){
      // Preserve Cmd/Ctrl/Shift/middle-click on real <a href> tiles so users
      // can open standalone SEO pages in a new tab while plain left-click
      // launches the in-OS window (D17).
      if (isAnchor && !isPlainLeftClick(e)) return;
      if (isAnchor) e.preventDefault();
      openApp(app);
    }, { signal: signal });
    if (!isAnchor) el.addEventListener('keydown', function(e){ if (e.key === 'Enter') openApp(app); }, { signal: signal });
  });
  rootmenu.querySelectorAll('button[data-app]').forEach(function(el){
    el.addEventListener('click', function(){
      rootmenu.classList.remove('show');
      var app = el.getAttribute('data-app');
      if (app === 'resume') downloadResume();
      else openApp(app);
    }, { signal: signal });
  });
  menubtn.addEventListener('click', function(){ rootmenu.classList.toggle('show'); }, { signal: signal });
  function onOutsideClick(e){
    if (!rootmenu.contains(e.target) && e.target !== menubtn) rootmenu.classList.remove('show');
  }
  document.addEventListener('click', onOutsideClick);
  onCleanup(function(){ document.removeEventListener('click', onOutsideClick); });

  function onMainResize(){
    if (powered) main.resize();
    Object.keys(openApps).forEach(function(id){
      var app = openApps[id];
      if (!app || app.minimized) return;
      if (!app.maximized) clampFloatingRect(app.win);
      if (app.term) app.term.resize();
    });
  }
  window.addEventListener('resize', onMainResize);
  onCleanup(function(){ window.removeEventListener('resize', onMainResize); });

  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !prefersReduced()) {
    var onTiltMove = function(e){
      var x = (e.clientX / window.innerWidth - 0.5) * 4;
      var y = (e.clientY / window.innerHeight - 0.5) * -4;
      screenEl.style.transform = 'rotateY(' + x + 'deg) rotateX(' + y + 'deg)';
    };
    document.addEventListener('mousemove', onTiltMove);
    onCleanup(function(){ document.removeEventListener('mousemove', onTiltMove); });
  }

  main.resize();
  if (bootOpts && bootOpts.autoPowerOn) {
    pressAndRun(powerOn);
  }
  onCleanup(function(){ main.destroy(); });
  onCleanup(function(){
    // close any still-open app windows and their own timers/listeners
    // (Snake's game loop etc.) rather than leaving them running detached
    Object.keys(openApps).forEach(function(id){ if (openApps[id].cleanup) openApps[id].cleanup(); });
  });

  return runCleanup;
}