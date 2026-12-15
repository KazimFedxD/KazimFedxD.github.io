// ============================================================
// PROJECTS REGISTRY — SINGLE SOURCE OF TRUTH
// ============================================================
//
// HOW TO ADD A NEW PROJECT (2 steps — no engine edits needed):
//   1. (Optional) Drop your detailed case-study module in
//      `portfolio_data/<slug>-data.js` and import it below,
//      and put any screenshots under `public/screenshots/<Dir>/`.
//   2. Add one entry to `projectsData` below with:
//        - order: number (positive = front, negative = end, e.g. -1 last)
//        - slug: URL-safe unique id (e.g. 'my-project')
//        - title, description, tech[], github, features[]
//        - category: 'ai-voice' | 'fullstack-web' | 'languages-libs' | 'discord-bots'
//        - featured: boolean (at most MAX_FEATURED_PROJECTS = 2 render in Featured;
//          featured projects ALSO appear in their category)
//        - badge: string | null
//        - liveDemo: string | null (live URL / PyPI / docs)
//        - screenshotDir: folder name under /public/screenshots/ | null
//        - layout: 'showcase' | 'dashboard' | 'terminal' | 'discord'
//        - theme: { accent, accentSecondary, bg, surface, border, buttonStyle }
//        - detailData: imported *-data.js object | null
//
// Everything in the Projects OS app (Featured section, Category filters,
// Search, Equal-height cards, Themed detail page, Tabs, Screenshots, Links)
// automatically picks up new entries from this file.
// ============================================================

import { teachbackData } from './teachback-data.js';
import { fedxdDataContainerData } from './fedxd-data-container-data.js';
import { fxpyData } from './fxpy-data.js';
import { fullStackTemplateData } from './fullstack-template-data.js';
import { fincoreData } from './fincore-data.js';
import { fexobotData } from './fexobot-data.js';
import { fxquestData } from './fxquest-data.js';
import { portfolioWebsiteData } from './portfolio-website-data.js';
import { voiceMatterData } from './voicematter-data.js';

export const MAX_FEATURED_PROJECTS = 2;

export const PROJECT_CATEGORIES = [
  { id: 'ai-voice', label: 'AI & Voice', description: 'Voice pipelines, applied AI systems, and Linux dictation tooling' },
  { id: 'fullstack-web', label: 'Full-Stack & Web', description: 'Django + React production apps, templates, and web platforms' },
  { id: 'languages-libs', label: 'Languages & Libraries', description: 'Custom lexers, parsers, interpreters, and Python packages' },
  { id: 'discord-bots', label: 'Discord Bots', description: 'Community, moderation, economy, and multi-game Discord bots' },
];

export const projectsData = [
  // ============================================================
  // ORDER 1: SKILLSWAP - FEATURED #1 (AI ASSISTED SKILL EXCHANGE)
  // ============================================================
  {
    order: 1,
    slug: 'skillswap',
    title: 'SkillSwap',
    category: 'fullstack-web',
    featured: true,
    badge: '🚧 Active — CSC 113',
    description: 'Peer-to-peer skill exchange where students trade skills instead of money, with an AI-evaluated Favor Points economy, proof-of-work verification, a community leaderboard and an auto-generated verified portfolio.',
    tech: ['C#', 'ASP.NET Core (.NET 10)', 'Entity Framework Core', 'SQLite', 'React 19', 'TypeScript', 'Vite', 'JWT bearer auth'],
    github: 'https://github.com/KazimFedxD/SkillSwap',
    liveDemo: null,
    screenshotDir: null,
    layout: 'dashboard',
    theme: {
      accent: '#6366F1',
      accentSecondary: '#22D3EE',
      bg: '#0B1020',
      surface: 'rgba(23, 32, 66, 0.78)',
      border: 'rgba(99, 102, 241, 0.30)',
      buttonStyle: 'rounded',
    },
    detailData: null,
    features: [
      '🔁 Dual-balance profiles — spendable Favor Points next to a lifetime reputation score',
      '🤖 AI skill valuation — an LLM scores every exchange 1-10 with a rule-based fallback',
      '🧾 Proof-of-work verification — delivered work is confirmed before points clear',
      '🏆 Leaderboard and a verified portfolio generated from completed exchanges',
    ],
  },

  // ============================================================
  // ORDER 2: BIOREGEN FIELD SHIFT (NASA SPACE APPS 2026)
  // ============================================================
  {
    order: 2,
    slug: 'bioregen-field-shift',
    title: 'BioRegen Field Shift',
    category: 'fullstack-web',
    featured: false,
    badge: '🚀 NASA Space Apps 2026',
    description: 'Farmer decision-support app for regenerative farms: deterministic crop planning from published agronomy rules and NASA POWER climate data, with no LLM, no API key and no cloud model at runtime.',
    tech: ['Python 3.12', 'FastAPI', 'React', 'TypeScript', 'Vite', 'nginx', 'Docker Compose', 'SQLite'],
    github: 'https://github.com/KazimFedxD',
    liveDemo: null,
    screenshotDir: null,
    layout: 'dashboard',
    theme: {
      accent: '#2DD4BF',
      accentSecondary: '#84CC16',
      bg: '#071410',
      surface: 'rgba(10, 38, 32, 0.78)',
      border: 'rgba(45, 212, 191, 0.30)',
      buttonStyle: 'rounded',
    },
    detailData: null,
    features: [
      '🌱 Deterministic plan engine — published FAO, IPCC, ICRISAT and SoilGrids coefficients',
      '🌍 NASA POWER climate plus NEX-GDDP-CMIP6 future scenarios as the forcing',
      '📊 Yearly soil carbon, N, P, K, pH, yield and a soil health score for every plan',
      '🔁 Test, diagnose and improve loop — the farmer plan is compared against the suggested and the improved plan',
    ],
  },

  // ============================================================
  // ORDER 3: CARPOOL (DAILY COMMUTE SHARING)
  // ============================================================
  {
    order: 3,
    slug: 'carpool',
    title: 'CarPool',
    category: 'fullstack-web',
    featured: false,
    badge: '🚧 In development',
    description: 'Daily commute and local city carpooling platform that connects CNIC-verified commuters with advanced-verified drivers on nearby routes, with transparent fuel-based cost sharing.',
    tech: ['Django 5.2', 'React 19', 'PostgreSQL 16', 'Redis 7', 'Celery', 'Docker Compose', 'Nginx'],
    github: 'https://github.com/KazimFedxD',
    liveDemo: null,
    screenshotDir: null,
    layout: 'dashboard',
    theme: {
      accent: '#38BDF8',
      accentSecondary: '#818CF8',
      bg: '#07111E',
      surface: 'rgba(12, 32, 58, 0.78)',
      border: 'rgba(56, 189, 248, 0.30)',
      buttonStyle: 'rounded',
    },
    detailData: null,
    features: [
      '🪪 Mandatory CNIC verification for every user before booking or driving',
      '🧭 Route and time-window matching with comparable estimated seat costs',
      '🔒 Ride lock on approval with cancellation support and full trip details',
      '⛽ System-calculated seat price from the vehicle fuel average',
    ],
  },

  // ============================================================
  // ORDER 4: ANTI-THEFT AI SYSTEM (EDGE + HARDWARE)
  // ============================================================
  {
    order: 4,
    slug: 'anti-theft-ai-system',
    title: 'Anti-Theft AI System',
    category: 'ai-voice',
    featured: false,
    badge: '🧪 Experiment',
    description: 'Edge anti-theft system built as two halves: a Python vision engine that watches and decides, and a C++ Arduino hub that handles the hardware side in real time.',
    tech: ['Python', 'C++', 'Arduino'],
    github: 'https://github.com/KazimFedxD',
    liveDemo: null,
    screenshotDir: null,
    layout: 'terminal',
    theme: {
      accent: '#F97316',
      accentSecondary: '#FACC15',
      bg: '#140B06',
      surface: 'rgba(46, 22, 8, 0.78)',
      border: 'rgba(249, 115, 22, 0.30)',
      buttonStyle: 'sharp',
    },
    detailData: null,
    features: [
      '👁️ Vision engine in Python feeding decisions, not raw frames',
      '⚙️ C++ Arduino hub running the hardware loop on its own',
      '🧩 Split engine and hub so either half can be tested alone',
    ],
  },

  // ============================================================
  // ORDER 5: AI OPD (OUTPATIENT CARE ASSISTANT)
  // ============================================================
  {
    order: 5,
    slug: 'ai-opd',
    title: 'AI OPD',
    category: 'ai-voice',
    featured: false,
    badge: '⏸️ Paused',
    description: 'AI outpatient care assistant where patients describe symptoms, upload images of visible issues and run short self-assessment tests that feed back into the model so its guidance improves over time.',
    tech: ['Django 5.2', 'React 19', 'PostgreSQL', 'Redis', 'Celery', 'Docker Compose', 'Nginx'],
    github: 'https://github.com/KazimFedxD',
    liveDemo: null,
    screenshotDir: null,
    layout: 'dashboard',
    theme: {
      accent: '#14B8A6',
      accentSecondary: '#38BDF8',
      bg: '#061312',
      surface: 'rgba(8, 40, 38, 0.78)',
      border: 'rgba(20, 184, 166, 0.30)',
      buttonStyle: 'rounded',
    },
    detailData: null,
    features: [
      '🩺 Symptom description plus image upload for visible conditions',
      '🧪 Short self-assessment tests whose results go back into the model',
      '🔐 Cookie-JWT auth with role-aware account flows',
    ],
  },

  // ============================================================
  // ORDER 6: FXMAIL (SELF-HOSTED MAIL PLATFORM)
  // ============================================================
  {
    order: 6,
    slug: 'fxmail',
    title: 'FxMail',
    category: 'fullstack-web',
    featured: false,
    badge: '🌐 Live',
    description: 'Self-hostable email client and platform: bring your own custom domains, create mailboxes, then use them from the built-in web client or from any external client over SMTP and IMAP.',
    tech: ['Django 5.2', 'React 19', 'PostgreSQL', 'Redis', 'Celery', 'Docker Compose', 'Nginx'],
    github: 'https://github.com/KazimFedxD',
    liveDemo: 'https://mail.fedxd.net',
    screenshotDir: null,
    layout: 'dashboard',
    theme: {
      accent: '#0EA5E9',
      accentSecondary: '#8B5CF6',
      bg: '#050D18',
      surface: 'rgba(10, 30, 54, 0.78)',
      border: 'rgba(14, 165, 233, 0.30)',
      buttonStyle: 'rounded',
    },
    detailData: null,
    features: [
      '✉️ Custom domains with mailbox scaffolding and a patch feed',
      '📮 SMTP and IMAP so external clients work out of the box',
      '🧾 Full account lifecycle — registration, verification, password reset, deletion',
    ],
  },

  // ============================================================
  // ORDER 7: JARVIS OPENCLAW (VOICE DESKTOP WIDGET)
  // ============================================================
  {
    order: 7,
    slug: 'jarvis-openclaw',
    title: 'Jarvis OpenClaw',
    category: 'ai-voice',
    featured: false,
    badge: '✅ v1 shipped',
    description: 'Frameless desktop push-to-talk widget for OpenClaw: hold the key to talk, the agent answers aloud and shows its full execution trace in an on-demand chat panel.',
    tech: ['Python 3.12', 'PySide6', 'QML', 'python-evdev', 'Deepgram STT', 'MiniMax TTS', 'WebSocket gateway'],
    github: 'https://github.com/KazimFedxD',
    liveDemo: null,
    screenshotDir: null,
    layout: 'terminal',
    theme: {
      accent: '#22D3EE',
      accentSecondary: '#818CF8',
      bg: '#04121A',
      surface: 'rgba(6, 34, 48, 0.78)',
      border: 'rgba(34, 211, 238, 0.30)',
      buttonStyle: 'sharp',
    },
    detailData: null,
    features: [
      '🎙️ Hold-to-talk hotkey on Linux through python-evdev',
      '🔊 STT in, spoken reply out, full agent trace on screen',
      '🪟 Two frameless windows, one daemon, a position that survives restarts',
    ],
  },

  // ============================================================
  // ORDER 8: CAMPUS COMPANION (OFFLINE-FIRST STUDENT TRACKER)
  // ============================================================
  {
    order: 8,
    slug: 'campus-companion',
    title: 'Campus Companion',
    category: 'fullstack-web',
    featured: false,
    badge: '📦 v1.0 — 28 features',
    description: 'Offline-first attendance, GPA and course-review tracker for university students. One local SQLite file, no cloud, no SaaS and no account to set up.',
    tech: ['Python', 'FastAPI', 'Jinja2', 'SQLite', 'Local-first'],
    github: 'https://github.com/KazimFedxD/campus-companion',
    liveDemo: null,
    screenshotDir: null,
    layout: 'showcase',
    theme: {
      accent: '#818CF8',
      accentSecondary: '#34D399',
      bg: '#0A0A18',
      surface: 'rgba(24, 24, 54, 0.78)',
      border: 'rgba(129, 140, 248, 0.30)',
      buttonStyle: 'rounded',
    },
    detailData: null,
    features: [
      '📊 Attendance per class with target percentage and holiday planning',
      '🎓 GPA calculation plus a personal review for every course finished',
      '💾 Local-first — backup is copying the SQLite file',
      '🔌 Optional pluggable AI and an optional app lock',
    ],
  },

  // ============================================================
  // ORDER 9: SKILLS-MANAGER (AI SKILL SELECTION LAYER)
  // ============================================================
  {
    order: 9,
    slug: 'skills-manager',
    title: 'skills-manager',
    category: 'languages-libs',
    featured: false,
    badge: '🧪 Tooling',
    description: 'Selection layer that gives an AI agent only the skills a task actually needs, instead of the whole installed catalog in every prompt.',
    tech: ['Python', 'SQLite', 'XML', 'LLM selection'],
    github: 'https://github.com/KazimFedxD/skills-manager',
    liveDemo: null,
    screenshotDir: null,
    layout: 'terminal',
    theme: {
      accent: '#A78BFA',
      accentSecondary: '#34D399',
      bg: '#0D0A18',
      surface: 'rgba(30, 22, 54, 0.78)',
      border: 'rgba(167, 139, 250, 0.30)',
      buttonStyle: 'sharp',
    },
    detailData: null,
    features: [
      '🗜️ Token economy — skill metadata is indexed locally, not re-sent every turn',
      '🎯 Precision over recall — the selector returns zero skills when none are needed',
      '🔄 Freshness — the skill folder is its own Git repo, so change detection is a git status away',
    ],
  },

  // ============================================================
  // ORDER 10: MAILFLARE (CLOUDFLARE EMAIL INBOX)
  // ============================================================
  {
    order: 10,
    slug: 'mailflare',
    title: 'Mailflare',
    category: 'fullstack-web',
    featured: false,
    badge: '☁️ Cloudflare',
    description: 'Self-hosted email inbox for custom domains, built on Cloudflare: connect domains, set up Email Routing from the dashboard and create personal or shared mailboxes with delegated access.',
    tech: ['Cloudflare Workers', 'TypeScript', 'Email Routing', 'D1'],
    github: 'https://github.com/KazimFedxD',
    liveDemo: null,
    screenshotDir: null,
    layout: 'dashboard',
    theme: {
      accent: '#F59E0B',
      accentSecondary: '#FBBF24',
      bg: '#140D04',
      surface: 'rgba(46, 26, 6, 0.78)',
      border: 'rgba(245, 158, 11, 0.30)',
      buttonStyle: 'rounded',
    },
    detailData: null,
    features: [
      '☁️ Runs on Cloudflare Workers with Email Routing at the edge',
      '📥 Attachments, rich formatting, signatures and automatic replies',
      '👥 Shared mailboxes with delegated access',
    ],
  },

  // ============================================================
  // ORDER 11: FXARCHIVE (RESEARCH ARCHIVE SERVICE)
  // ============================================================
  {
    order: 11,
    slug: 'fxarchive',
    title: 'FxArchive',
    category: 'fullstack-web',
    featured: false,
    badge: '🔒 Private archive',
    description: 'Password-protected research archive where every investigation gets its own folder, its own static website and one permanent entry in the index.',
    tech: ['Python 3', 'markdown-it-py', 'sqlite3', 'HTTP server', 'Cookie session auth'],
    github: 'https://github.com/KazimFedxD',
    liveDemo: null,
    screenshotDir: null,
    layout: 'terminal',
    theme: {
      accent: '#94A3B8',
      accentSecondary: '#A78BFA',
      bg: '#0A0C12',
      surface: 'rgba(22, 26, 38, 0.78)',
      border: 'rgba(148, 163, 184, 0.30)',
      buttonStyle: 'sharp',
    },
    detailData: null,
    features: [
      '🔒 Password-protected browse UI over a compiled research corpus',
      '🗂️ One folder and one static site per investigation',
      '🧭 A single index that the folder scan keeps in sync',
    ],
  },

  // ============================================================
  // ORDER 12: FEDXD AI (THE AGENT HARNESS)
  // ============================================================
  {
    order: 12,
    slug: 'fedxd-ai',
    title: 'FedxD AI',
    category: 'ai-voice',
    featured: false,
    badge: '🤖 Always on',
    description: 'The self-hosted agent harness behind FedxD AI: a workspace with skills, long-term memory, scheduled jobs and live WhatsApp, Discord and Telegram channels.',
    tech: ['Python', 'TypeScript', 'Node.js', 'SQLite', 'WebSocket gateway'],
    github: 'https://github.com/KazimFedxD',
    liveDemo: null,
    screenshotDir: null,
    layout: 'terminal',
    theme: {
      accent: '#3CF28A',
      accentSecondary: '#A78BFA',
      bg: '#07080C',
      surface: 'rgba(14, 20, 16, 0.80)',
      border: 'rgba(60, 242, 138, 0.28)',
      buttonStyle: 'sharp',
    },
    detailData: null,
    features: [
      '🧠 Workspace memory, skills and scheduled jobs that survive restarts',
      '📱 Live channels on WhatsApp, Discord and Telegram, one agent behind all of them',
      '🧰 Reusable skills so repeated work runs the same way every time',
    ],
  },

  // ============================================================
  // ORDER 1: TEACHBACK — FEATURED #1 (AI PRENEUR '26 WINNER)
  // ============================================================
  {
    order: 13,
    slug: 'teachback',
    title: 'TeachBack',
    category: 'ai-voice',
    featured: true,
    badge: "🏆 Best Use Of AI - AI Preneur '26",
    description: 'Revolutionary learning platform where students learn by teaching AI. Explain topics verbally, get interrupted with questions, and receive detailed evaluations on your understanding.',
    tech: ['React 19', 'Django 5.2', 'Django Channels', 'WebSockets', 'PostgreSQL', 'Redis', 'Deepgram', 'Groq', 'ElevenLabs'],
    github: 'https://github.com/KazimFedxD/TeachBack',
    liveDemo: null,
    screenshotDir: 'TeachBack',
    layout: 'showcase',
    theme: {
      accent: '#1FB5B8',
      accentSecondary: '#7EDAD8',
      bg: '#071828',
      surface: 'rgba(11, 42, 68, 0.72)',
      border: 'rgba(31, 181, 184, 0.30)',
      buttonStyle: 'pill',
    },
    detailData: teachbackData,
    features: [
      '🎤 Voice-First Learning — Explain topics verbally with real-time speech-to-text',
      '🧠 AI as Student — AI listens, interrupts, and asks clarifying questions',
      '💬 Real-Time Dialogue — Live WebSocket-based conversation with AI',
      '📊 Multi-Dimensional Evaluation — Scores on clarity, structure, coverage',
      '🔊 Natural Text-to-Speech — AI responds with natural voice',
      '🔄 Real-Time Teaching Flow — Voice → AI → Voice loop',
    ],
  },

  // ============================================================
  // ORDER 2: SKYNTEL — NASA SPACE APPS 2ND PLACE
  // ============================================================
  {
    order: 14,
    slug: 'skyntel',
    title: 'Skyntel',
    category: 'ai-voice',
    featured: false,
    badge: '🏆 2nd Place - NASA Space Apps Challenge 2025',
    description: 'Interactive weather app with AI query support, personalized alerts, daily email subscriptions, and live weather reports from users.',
    tech: ['Django REST Framework', 'Celery', 'PostgreSQL', 'Redis', 'Docker', 'Nginx', 'Groq AI'],
    github: 'https://github.com/KazimFedxD/Skyntel',
    liveDemo: null,
    screenshotDir: null,
    layout: 'showcase',
    theme: {
      accent: '#38BDF8',
      accentSecondary: '#F59E0B',
      bg: '#071324',
      surface: 'rgba(13, 31, 56, 0.74)',
      border: 'rgba(56, 189, 248, 0.28)',
      buttonStyle: 'pill',
    },
    detailData: null,
    features: [
      'AI-powered weather queries using Groq AI',
      'Personalized weather alerts and notifications',
      'Daily email subscriptions with weather updates',
      'Live weather reports from community users',
      'Backend powered by Django REST Framework with Celery automation',
      'Deployed using Docker and Nginx reverse proxy',
    ],
  },

  // ============================================================
  // ORDER 3: FxDC — FEATURED #2 (LIVE PYPI DATA CONTAINER)
  // ============================================================
  {
    order: 15,
    slug: 'fedxd-data-container-fxdc',
    title: 'FedxD Data Container (FxDC)',
    category: 'languages-libs',
    featured: false,
    badge: '📦 Live on PyPI',
    description: 'Open-source Python library that converts Python objects into a readable .fxdc format and restores them to their original classes.',
    tech: ['Python', 'Lexer', 'Parser', 'Custom Object System', 'Decorators'],
    github: 'https://github.com/KazimFedxD/FedxD-Data-Container',
    liveDemo: 'https://pypi.org/project/fxdc/',
    screenshotDir: 'FedxD-Data-Container-FxDC',
    layout: 'terminal',
    theme: {
      accent: '#F59E0B',
      accentSecondary: '#60A5FA',
      bg: '#0B0F17',
      surface: 'rgba(20, 26, 38, 0.78)',
      border: 'rgba(245, 158, 11, 0.28)',
      buttonStyle: 'sharp',
    },
    detailData: fedxdDataContainerData,
    features: [
      'Custom lexer and parser implementation',
      'Converts Python objects to .fxdc format',
      'Restores objects to original classes',
      'Support for user-defined classes with decorators',
      'Built entirely with core Python',
    ],
  },

  // ============================================================
  // ORDER 4: FxPy — INTERPRETED PROGRAMMING LANGUAGE
  // ============================================================
  {
    order: 16,
    slug: 'fxpy',
    title: 'FxPy',
    category: 'languages-libs',
    featured: false,
    badge: null,
    description: 'Custom dynamically-typed, interpreted programming language with Python-like syntax, featuring functions, control flow, and imports.',
    tech: ['Python', 'Lexer', 'Parser', 'Interpreter', 'AST'],
    github: 'https://github.com/KazimFedxD/FxPy',
    liveDemo: null,
    screenshotDir: 'FxPy',
    layout: 'terminal',
    theme: {
      accent: '#8B5CF6',
      accentSecondary: '#84CC16',
      bg: '#0C0F1C',
      surface: 'rgba(22, 24, 42, 0.78)',
      border: 'rgba(139, 92, 246, 0.30)',
      buttonStyle: 'sharp',
    },
    detailData: fxpyData,
    features: [
      'Custom lexer and parser implementation',
      'Support for functions with variadic arguments',
      'Control flow (if/elif/else, for, while)',
      'Data types (numbers, strings, lists, dictionaries)',
      'Interactive REPL and file execution',
      'Built-in functions and operations',
    ],
  },

  // ============================================================
  // ORDER 5: FULL-STACK TEMPLATE
  // ============================================================
  {
    order: 17,
    slug: 'fullstack-template',
    title: 'Full-Stack Template',
    category: 'fullstack-web',
    featured: false,
    badge: null,
    description: 'Production-ready full-stack template with Django REST Framework backend and React frontend, featuring JWT auth and Docker deployment.',
    tech: ['Django 5.2', 'React 19', 'PostgreSQL', 'Redis', 'Nginx', 'Docker', 'Celery'],
    github: 'https://github.com/KazimFedxD/FullStack-Template',
    liveDemo: null,
    screenshotDir: 'Full-Stack-Template',
    layout: 'dashboard',
    theme: {
      accent: '#3B82F6',
      accentSecondary: '#06B6D4',
      bg: '#091121',
      surface: 'rgba(16, 27, 48, 0.76)',
      border: 'rgba(59, 130, 246, 0.30)',
      buttonStyle: 'rounded',
    },
    detailData: fullStackTemplateData,
    features: [
      'JWT authentication with refresh tokens',
      'Email verification system with templates',
      'Celery task queue for async operations',
      'Docker Compose for easy deployment',
      'Nginx reverse proxy configuration',
      'Production and development environments',
    ],
  },

  // ============================================================
  // ORDER 6: FINCORE — PERSONAL & ISLAMIC FINANCE
  // ============================================================
  {
    order: 18,
    slug: 'fincore',
    title: 'FinCore',
    category: 'fullstack-web',
    featured: false,
    badge: '🚧 In Development',
    description: 'Personal finance and Islamic wealth management system for tracking income, expenses, and assets with Khums and Zakat calculations.',
    tech: ['Django 5.2', 'React 19', 'PostgreSQL', 'Redis', 'Celery', 'Docker', 'Tailwind CSS'],
    github: 'https://github.com/KazimFedxD/FinCore',
    liveDemo: null,
    screenshotDir: 'FinCore',
    layout: 'dashboard',
    theme: {
      accent: '#10B981',
      accentSecondary: '#F59E0B',
      bg: '#061812',
      surface: 'rgba(11, 36, 27, 0.76)',
      border: 'rgba(16, 185, 129, 0.30)',
      buttonStyle: 'rounded',
    },
    detailData: fincoreData,
    features: [
      'Income and expense tracking with categories',
      'Islamic finance integration (Khums & Zakat)',
      'Real-time financial reports and analytics',
      'Category management with parent/child hierarchy',
      'JWT authentication with Celery task queue',
      'Dockerized full-stack architecture',
    ],
  },

  // ============================================================
  // ORDER 7: FeXoBot — ALL-IN-ONE DISCORD BOT
  // ============================================================
  {
    order: 19,
    slug: 'fexobot',
    title: 'FeXoBot',
    category: 'discord-bots',
    featured: false,
    badge: null,
    description: 'Feature-rich Discord bot with moderation, games, utilities, API integrations, leveling system, and support tickets.',
    tech: ['Python 3.12', 'Discord.py 2.0', 'SQLite', 'Celery', 'Multiple APIs'],
    github: 'https://github.com/KazimFedxD/FeXoBot',
    liveDemo: null,
    screenshotDir: 'FeXoBot',
    layout: 'discord',
    theme: {
      accent: '#5865F2',
      accentSecondary: '#00D4FF',
      bg: '#0F111A',
      surface: 'rgba(30, 33, 48, 0.80)',
      border: 'rgba(88, 101, 242, 0.34)',
      buttonStyle: 'rounded',
    },
    detailData: fexobotData,
    features: [
      'Comprehensive moderation tools (warnings, bans, mutes)',
      'Multiple games (Hangman, Tic-Tac-Toe, Pokémon, Trivia)',
      'Advanced leveling system with role rewards',
      'Support ticket system with transcripts',
      'API integrations (NASA, ChatGPT, PokeAPI)',
      'Advanced math calculator and utilities',
    ],
  },

  // ============================================================
  // ORDER 8: FxQuest — DISCORD GAMING & ECONOMY BOT
  // ============================================================
  {
    order: 20,
    slug: 'fxquest',
    title: 'FxQuest',
    category: 'discord-bots',
    featured: false,
    badge: null,
    description: 'Advanced Discord gaming bot with economy system, Minecraft-inspired mining, interactive games, and comprehensive leveling mechanics.',
    tech: ['Python 3.12', 'Discord.py 2.0', 'SQLite', 'PyPokerEngine', 'Discord UI'],
    github: 'https://github.com/KazimFedxD/FxQuest',
    liveDemo: null,
    screenshotDir: 'FxQuest',
    layout: 'discord',
    theme: {
      accent: '#F59E0B',
      accentSecondary: '#C084FC',
      bg: '#140D24',
      surface: 'rgba(31, 22, 54, 0.78)',
      border: 'rgba(245, 158, 11, 0.30)',
      buttonStyle: 'rounded',
    },
    detailData: fxquestData,
    features: [
      '8+ interactive games (UNO, Poker, Blackjack, Hangman)',
      'Economy system with virtual currency',
      'Minecraft mining and crafting mechanics',
      'Gambling commands (Coinflip, Dice)',
      'Automated chat games with rewards',
      'Advanced XP and leveling system',
    ],
  },

  // ============================================================
  // ORDER 9: FxChange — DEMO STOCK/CRYPTO EXCHANGE
  // ============================================================
  {
    order: 21,
    slug: 'fxchange',
    title: 'FxChange',
    category: 'fullstack-web',
    featured: false,
    badge: null,
    description: 'Demo stock and crypto exchange where users can trade with virtual currency, track portfolios, and grow their profiles.',
    tech: ['Django', 'SQLite', 'JavaScript', 'External APIs', 'Email Verification'],
    github: 'https://github.com/KazimFedxD',
    liveDemo: null,
    screenshotDir: null,
    layout: 'dashboard',
    theme: {
      accent: '#2DD4BF',
      accentSecondary: '#818CF8',
      bg: '#08171C',
      surface: 'rgba(13, 35, 42, 0.76)',
      border: 'rgba(45, 212, 191, 0.28)',
      buttonStyle: 'rounded',
    },
    detailData: null,
    features: [
      'Virtual currency trading for stocks and crypto',
      'Portfolio tracking and profile growth system',
      'Custom admin panels for management',
      'Live graphs with real-time data',
      'Secure email verification',
      'API integrations for market data',
    ],
  },

  // ============================================================
  // ORDER 10: WEBSTORE — E-COMMERCE PLATFORM
  // ============================================================
  {
    order: 22,
    slug: 'webstore',
    title: 'Webstore',
    category: 'fullstack-web',
    featured: false,
    badge: null,
    description: 'Complete e-commerce platform featuring inventory control, discounts, carts, and checkout systems with real-time calculations.',
    tech: ['Django', 'SQLite', 'JavaScript', 'Admin Panels', 'Email Verification'],
    github: 'https://github.com/KazimFedxD',
    liveDemo: null,
    screenshotDir: null,
    layout: 'dashboard',
    theme: {
      accent: '#F43F5E',
      accentSecondary: '#FB923C',
      bg: '#180A12',
      surface: 'rgba(38, 16, 28, 0.76)',
      border: 'rgba(244, 63, 94, 0.30)',
      buttonStyle: 'rounded',
    },
    detailData: null,
    features: [
      'Inventory control and management',
      'Discount system and cart functionality',
      'Checkout with real-time calculations',
      'Custom admin panels',
      'Email verification for security',
      'Search system for smooth UX',
    ],
  },

  // ============================================================
  // ORDER 11: VOICEMATTER — LINUX VOICE DICTATION DAEMON
  // ============================================================
  {
    order: 23,
    slug: 'voicematter',
    title: 'VoiceMatter',
    category: 'ai-voice',
    featured: false,
    badge: '🚧 Alpha — v0.1.0',
    description: 'Press-to-record Linux voice dictation daemon: Deepgram STT + Anthropic-compatible LLM formatter, with a frameless PySide6 overlay and auto-paste via ydotool.',
    tech: ['Python 3.11+', 'PySide6 (Qt 6)', 'sounddevice (PortAudio)', 'NumPy', 'Deepgram Nova-3 SDK', 'Anthropic SDK', 'wl-copy (Wayland clipboard)', 'ydotool (synthetic input)', 'PipeWire + WirePlumber', 'Unix domain sockets (AF_UNIX)', 'python-dotenv', 'uv package manager'],
    github: 'https://github.com/KazimFedxD',
    liveDemo: null,
    screenshotDir: null,
    layout: 'terminal',
    theme: {
      accent: '#EC4899',
      accentSecondary: '#22D3EE',
      bg: '#110A1A',
      surface: 'rgba(30, 16, 44, 0.78)',
      border: 'rgba(236, 72, 153, 0.30)',
      buttonStyle: 'sharp',
    },
    detailData: voiceMatterData,
    features: [
      '🎤 Press-to-record hotkey daemon — KDE-bound F8/F9/Esc survive alt-tab and reboots',
      '📝 Deepgram Nova-3 transcription — fast multi-lingual STT with smart_format',
      '🤖 LLM-powered formatter — editor-not-writer prompt that drops filler + fixes grammar',
      '📋 Auto-copy + auto-paste — wl-copy to clipboard, ydotool for synthetic Ctrl+V',
      '🎨 Floating PySide6 overlay — frameless pill with live audio meter, 6 visual states',
      '⌨️ KDE global hotkeys — absolute-path CLI subcommands: trigger / pause / cancel / stop',
    ],
  },

  // ============================================================
  // ORDER -2: PORTFOLIO WEBSITE (META PROJECT)
  // ============================================================
  {
    order: -2,
    slug: 'portfolio-website',
    title: 'Portfolio Website',
    category: 'fullstack-web',
    featured: false,
    badge: '🎨 This Website',
    description: 'Modern, responsive portfolio website built with React 19, Tailwind CSS, and Framer Motion showcasing award-winning projects and professional experience.',
    tech: ['React 19', 'Tailwind CSS', 'Framer Motion', 'EmailJS', 'React Router', 'GitHub Pages'],
    github: 'https://github.com/KazimFedxD/KazimFedxD.github.io',
    liveDemo: 'https://fedxd.net',
    screenshotDir: null,
    layout: 'showcase',
    theme: {
      accent: '#3CF28A',
      accentSecondary: '#A78BFA',
      bg: '#100C1B',
      surface: 'rgba(25, 19, 44, 0.76)',
      border: 'rgba(60, 242, 138, 0.28)',
      buttonStyle: 'pill',
    },
    detailData: portfolioWebsiteData,
    features: [
      'Modern SPA with smooth page transitions',
      'Dynamic project showcase with detailed pages',
      'Interactive contact form with EmailJS',
      'GitHub stats integration with live data',
      'Responsive mobile-first design',
      'Custom animation system with 60 FPS performance',
    ],
  },

  // ============================================================
  // ORDER -1: FedxD-PiPy — PYTHON UTILITIES PACKAGE
  // ============================================================
  {
    order: -1,
    slug: 'fedxd-pipy',
    title: 'FedxD-PiPy',
    category: 'languages-libs',
    featured: false,
    badge: null,
    description: 'Quality of life Python package providing converters, utilities, and integrations for openpyxl, discord.py, and pygame.',
    tech: ['Python', 'openpyxl', 'discord.py', 'pygame'],
    github: 'https://github.com/KazimFedxD/FedxD-pypackage',
    liveDemo: null,
    screenshotDir: null,
    layout: 'terminal',
    theme: {
      accent: '#FACC15',
      accentSecondary: '#38BDF8',
      bg: '#0A1222',
      surface: 'rgba(18, 28, 48, 0.78)',
      border: 'rgba(250, 204, 21, 0.28)',
      buttonStyle: 'sharp',
    },
    detailData: null,
    features: [
      'Color converters (RGB, Hex)',
      'Unit converters (time, temperature, weight, length)',
      'Excel utilities (cell formatting, protection)',
      'Discord.py helpers (swear detection)',
      'Pygame utilities (collision, rendering)',
      'Random generators (dates, names, facts)',
    ],
  },
];

// Helper function to get sorted projects
// Supports negative indexing: -1 = last, -2 = second last, etc.
export const getSortedProjects = () => {
  const totalProjects = projectsData.length;

  return [...projectsData].sort((a, b) => {
    const orderA = a.order < 0 ? totalProjects + a.order + 1 : a.order;
    const orderB = b.order < 0 ? totalProjects + b.order + 1 : b.order;
    return orderA - orderB;
  });
};

// Strictly capped at MAX_FEATURED_PROJECTS (2) — featured items also remain in their categories
export const getFeaturedProjects = () => {
  return getSortedProjects()
    .filter((p) => p.featured)
    .slice(0, MAX_FEATURED_PROJECTS);
};

// Helper function to get total project count
export const getTotalProjects = () => {
  return projectsData.length;
};

// Get featured projects label
export const getFeaturedLabel = () => {
  return `${getTotalProjects()} Featured Projects`;
};

// Auto-derived list of project titles with detailed *-data.js bundles
export const projectsWithDetails = projectsData
  .filter((p) => Boolean(p.detailData))
  .map((p) => p.title);

// Helper to check if a project has detailed data
export const hasProjectDetails = (projectTitle) => {
  return projectsWithDetails.includes(projectTitle);
};
