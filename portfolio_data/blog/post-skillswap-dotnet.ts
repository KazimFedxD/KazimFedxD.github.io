import type { BlogPost } from "./types"

export const skillswapDotnetPost: BlogPost = {
  slug: "zero-csharp-to-fullstack-saas-skillswap",
  title: "From Zero C# to a Full-Stack SaaS in Under a Week: How I Built SkillSwap",
  shortTitle: "Zero C# to .NET 10 SaaS: SkillSwap",
  description:
    "How Kazim Abbas (FedxD) went from zero C# to shipping SkillSwap on .NET 10 and React: custom JSON DataManager, escrow economy, and AI proof grading.",
  leadAnswer:
    "Going from zero C# to a full-stack .NET 10 and React SaaS in seven days did not come from reading documentation cover to cover. By mapping ASP.NET Core onto familiar Django mental models, building a thread-safe JSON storage engine, enforcing strict DTO boundaries, and pairing AI proof grading with partner verification, SkillSwap shipped fast and cleanly.",
  category: "Full-Stack & .NET",
  datePublished: "2026-12-21",
  dateModified: "2026-12-21",
  readingTimeMinutes: 10,
  keywords: [
    "C#",
    ".NET 10",
    "ASP.NET Core",
    "React",
    "TypeScript",
    "TanStack Query",
    "System.Text.Json",
    "SaaS Architecture",
    "SkillSwap",
    "Kazim Abbas",
  ],
  ogImage: "/og/blog/zero-csharp-to-fullstack-saas-skillswap.png",
  relatedProjects: [
    {
      slug: "skillswap",
      label: "SkillSwap case study",
      context:
        "The peer-to-peer AI-evaluated skill exchange and Favour Points economy built on .NET 10 and React 19.",
    },
    {
      slug: "fullstack-template",
      label: "Full-Stack Template (Django 5.2 + React 19)",
      context:
        "The Python/Django backend mental model and React frontend discipline that accelerated the .NET transition.",
    },
    {
      slug: "fincore",
      label: "FinCore Financial Ledger",
      context:
        "Transactional ledger design, escrow invariants, and strict backend validation patterns.",
    },
  ],
  relatedPosts: [
    {
      slug: "offline-ai-intrusion-detection-arduino-esp8266",
      label:
        "Building an Offline, AI-Verified Intrusion Detection System with Arduino, ESP8266, and CPU-Only Vision",
    },
    {
      slug: "dual-surface-nextjs-static-export-portfolio",
      label:
        "Engineering a Dual-Surface Portfolio: Interactive Retro-OS Canvas and Zero-JS Static HTML in Next.js 16",
    },
  ],
  sections: [
    {
      id: "what-is-skillswap",
      heading: "What Is SkillSwap?",
      directAnswer:
        "Traditional freelance marketplaces demand upfront cash and platform fees, while informal bartering breaks down under the Double Coincidence of Wants and leaves zero proof of work. SkillSwap solves all three with dual-balance profiles, direct skill exchanges, escrowed favours with anti-farming multipliers, AI proof grading, and auto-generated verified portfolios.",
      paragraphs: [
        "Seven days ago, I had never written a single line of C# or opened an ASP.NET Core project. My comfort zone was Python and Django—a world of `models.py`, Django ORM migrations, and PostgreSQL. Today, I have a full-stack SaaS platform running on **.NET 10** and **React + TypeScript**, complete with JWT refresh-token rotation, a dual-currency skill economy, an escrow workflow, anti-farming guardrails, AI-graded proof of work, templated transactional emails, and an auto-generated verified portfolio.",
        "Most freelance marketplaces create a frustrating barrier for people who have real skills to offer but limited cash: you have to pay upfront and eat platform commission fees. On the other hand, informal skill bartering breaks down because of the classic **\"Double Coincidence of Wants\"**—I might need a React developer, and you might be one, but if you do not need my Python scripting right now, no trade happens. Even when people do trade favors over DMs, there is no objective way to judge fairness and no structured proof left behind to build a portfolio.",
        "**SkillSwap** tackles all three problems with an AI-assisted peer-to-peer skill exchange and favor economy:",
      ],
      bullets: [
        "**Dual-Balance Profiles:** Every account tracks two separate balances—spendable **FavourPoints** (your wallet) and lifetime **ReputationScore** (total points earned across completed work), so spending points on favors never drops your leaderboard rank.",
        "**Direct Skill Exchanges:** Two users negotiate and trade custom deliverables (`Offered` -> `Countered` / `Accepted` / `Rejected` / `Canceled`), check off deliverables, submit proof of work, and mutually verify completion before payouts unlock.",
        "**Draft-First Favours (with Escrow & Multipliers):** When a direct barter does not line up, you draft a Favour, see the AI's complexity valuation, optionally add extra bonus points, and escrow your FavourPoints upon submission. Completing a Favour rewards the provider with **1.5x FavourPoints** and **2.0x ReputationScore**, backed by an **Anti-Farming guardrail** that drops repeat pair bonuses back to `1.0x` if the same two accounts run boosted favours too frequently within a 30-day window.",
        "**AI Valuation & Proof Grading:** An LLM evaluates proposed tasks and grades submitted Proof of Work on a `0.0–100.0%` completeness scale, scaling the final payout by that percentage and rejecting lazy submissions below `50%`.",
        "**Verified Portfolio & Community Leaderboard:** Every completed, mutually verified Exchange or Favour automatically publishes a public portfolio card—complete with the AI summary, completeness score, partner badge, and clickable proof links—while feeding a real-time LINQ-powered leaderboard.",
      ],
    },
    {
      id: "translating-aspnet-core-through-django",
      heading: "The Learning Shortcut: Translating ASP.NET Core Through Django",
      directAnswer:
        "Instead of grinding through ten hours of beginner C# tutorials, mapping every ASP.NET Core primitive directly onto an existing Django concept unlocked Day-1 productivity. Dropping premature Docker and Nginx setup in favor of Kestrel, Vite, and Scalar OpenAPI let business logic take center stage immediately.",
      paragraphs: [
        "The biggest unlock on Day 1 was realizing that ASP.NET Core is not a foreign planet—it is the exact same web architecture I already knew from Django, just wearing strongly typed C# clothes. Instead of watching ten hours of beginner syntax videos, I anchored everything to a quick mental translation map:",
        "Coming from Python, two early habits almost slowed me down. First, I assumed PostgreSQL might not play nicely with C# the way it does with Django (spoiler: it has first-class support via Npgsql). Second, I almost fell into the trap of wiring up Docker and Nginx on Day 1 before writing a single business rule. Dropping premature DevOps and running ASP.NET's built-in Kestrel server alongside Vite's dev server—with **Scalar** (`/scalar`) serving an interactive OpenAPI UI automatically—cut setup friction to zero.",
        "Where ASP.NET Core immediately clicked for me was its layered backend architecture. Rather than stuffing business logic into route handlers, I organized `SkillSwap` cleanly into **Controllers** (thin HTTP layer), **Scoped Services** (using C# 12 primary constructors for Dependency Injection), **DTOs** (keeping internal fields and password hashes completely out of API responses), and a dedicated **Data** layer.",
      ],
      table: {
        caption: "Mental translation map from Python/Django to ASP.NET Core (.NET 10)",
        headers: ["What I Knew (Django)", "What I Learned (ASP.NET Core / .NET 10)"],
        rows: [
          ["`models.py`", "C# entity classes in `Models/`"],
          ["Django ORM", "Entity Framework Core (`DbContext`) + LINQ"],
          ["`views.py` + `urls.py`", "Controllers with `[Route]` and `[HttpGet]` / `[HttpPost]` attributes"],
          ["`settings.py`", "`Program.cs` + `appsettings.json`"],
          ["`python manage.py runserver`", "`dotnet watch run`"],
          ["`makemigrations` / `migrate`", "`dotnet ef migrations add` / `dotnet ef database update`"],
        ],
      },
      citations: [
        {
          label: "Microsoft Learn — ASP.NET Core Fundamentals",
          url: "https://learn.microsoft.com/en-us/aspnet/core/fundamentals/",
        },
        {
          label: "Scalar OpenAPI UI for .NET",
          url: "https://guides.scalar.com/scalar/scalar-api-references/integrations/net-aspnet-core/integration",
        },
      ],
    },
    {
      id: "custom-json-storage-engine",
      heading: "Plot Twist: Ditching the Database to Build a Custom JSON Engine",
      directAnswer:
        "When a mid-build constraint required local file persistence instead of a relational database, CSV parsing broke down immediately on multi-line bios and nested deliverables. Building an EF Core-style storage engine backed by System.Text.Json, generic IEnumerable DataSet<T> collections, and a thread-safe Singleton DataManager preserved full LINQ ergonomics and referential integrity.",
      paragraphs: [
        "Midway through building the backend, I hit a constraint that forced a major pivot: I had to move off a traditional relational database engine and persist everything directly to local files.",
        "My first instinct was to store tables as CSV files and parse them inside a custom manager. Five minutes of thinking through the edge cases killed that idea—SkillSwap stores multi-line skill descriptions, user bios, AI summaries, enums, and nested lists of `ExchangeItem` objects. One stray comma or newline in a user's bio would shatter a naive CSV parser.",
        "Instead, I built a lightweight, EF Core-style storage engine backed by **JSON files** and `System.Text.Json`. Writing that storage layer from scratch taught me more about C# generics, interfaces, serialization, and concurrency in one afternoon than any ORM tutorial ever could.",
      ],
      bullets: [
        "**Generic `DataSet<T>` Collections:** Each entity (`users.json`, `categories.json`, `skills.json`, `exchanges.json`, `favours.json`, `reviews.json`) loads into a custom generic collection implementing `IEnumerable<T>`, meaning every C# LINQ query I wrote (`.Where()`, `.OrderByDescending()`, `.GroupBy()`) worked seamlessly in memory.",
        "**Thread-Safe Singleton `DataManager`:** Unlike EF Core's scoped `DbContext`, I registered `DataManager` as a **Singleton** in `Program.cs` so concurrent HTTP requests share the same in-memory state, with a `lock` protecting `SaveChanges()` from file corruption.",
        "**Manual Relational Integrity:** Because flat JSON files do not enforce `FOREIGN KEY` or `UNIQUE` constraints, every model implements an `IEntity` contract with a `Validate()` method. Foreign keys sit alongside `[JsonIgnore]` navigation properties that hydrate automatically on startup via `Fill*FromIds()` helpers, and destructive operations (like deleting a Skill or Category) explicitly check active Exchanges and Favours first so dangling references can never crash startup.",
      ],
      citations: [
        {
          label: "Microsoft Learn — System.Text.Json Overview",
          url: "https://learn.microsoft.com/en-us/dotnet/standard/serialization/system-text-json/overview",
        },
      ],
    },
    {
      id: "five-engineering-decisions",
      heading: "Five Engineering Decisions That Made the Architecture Click",
      directAnswer:
        "Shipping fast without turning the domain into spaghetti came down to five deliberate choices: One-to-Many custom skill listings, total-only valuation DTOs to stop point-gaming, zero-disk in-memory multimodal proof grading, human-in-the-loop final verification, and strongly typed MailKit + RazorLight email templates.",
      paragraphs: [
        "Building fast does not mean winging the domain design. Several tricky product questions came up mid-build, and working through them turned a rough prototype into a cohesive system:",
      ],
      subsections: [
        {
          heading: "1. One-to-Many Custom Listings Beat a Rigid Skill Catalog",
          paragraphs: [
            "Early on, I worried that linking each `Skill` directly to a `User` (One-to-Many) instead of building a Many-to-Many global skill dictionary would ruin search. In reality, treating each `Skill` as a custom listing—with a free-text title, description, `1.0–5.0` proficiency rating, and `Offered`/`Wanted` flag under 10–20 admin-managed `Categories`—was far better. Users can pitch hyper-niche abilities like *\"Blender Low-Poly Rigging\"* without waiting for catalog approvals, while a dedicated `users-by-skill` endpoint with `Any`/`All` matching modes still lets people find multi-skill partners.",
          ],
        },
        {
          heading: "2. Hide the Math, Show the Totals",
          paragraphs: [
            "Under the hood, the AI scores every individual `ExchangeItem` and calculates hidden bonus points based on task complexity. However, the response DTOs intentionally omit per-item points and only expose `TotalOfferedPoints` and `TotalRequestedPoints`. If users see an itemized receipt (*React: 3 pts, API: 2 pts, Bonus: 2 pts*), they inevitably try to game the scorer by splitting one task into micro-items or arguing over individual line items. Total-only cards keep offers clean and scannable.",
          ],
        },
        {
          heading: "3. In-Memory AI Proof Grading (Zero Disk Storage)",
          paragraphs: [
            "For Proof of Work submissions, I wanted users to attach screenshots, design previews, or PDFs alongside links like GitHub or Figma—without turning the backend into a file-hosting nightmare with `wwwroot/uploads/` cleanup. The solution was streaming `[FromForm]` `multipart/form-data` uploads directly into a `MemoryStream` (validating max 5 files, <= 10 MB each, JPG/PNG/WEBP/PDF), encoding them as base64 for a multimodal LLM (wired cleanly behind an `IAiService` interface with an offline fallback), and letting ASP.NET Core dispose of the file streams immediately after the request. Only the AI's `0.0–100.0%` completeness score, concise summary, and external URLs ever touch disk.",
          ],
        },
        {
          heading: "4. Keeping the AI Out of Final Approval",
          paragraphs: [
            "At one point I considered letting a `90%+` AI completeness score auto-release points, and quickly talked myself out of it. An LLM can be fooled by a polished screenshot of someone else's work; only the receiving partner knows whether the real deliverable arrived and works. Separating responsibilities made the state machine airtight:",
          ],
          bullets: [
            "**The AI** decides *how much* of the payout was earned (percentage multiplier, with `< 50%` rejected outright).",
            "**The Partner** acts as the final gatekeeper—clicking **Verify** to release points or **Refute** with a reason.",
            "**Partial Refutation** ensures that if an Offeror refutes an Offeree's work, only the Offeree's side resets for resubmission while the Offeror's approved work stays safely locked.",
          ],
        },
        {
          heading: "5. Typed Razor Email Templates",
          paragraphs: [
            "Instead of concatenating ugly HTML strings for notifications, I wired up **MailKit** and **RazorLight** behind a generic `SendEmailAsync<TModel>` service. Every event—from user registration (`Welcome`) to exchange proposals, counter-offers, proof scores, and reviews—pairs a strongly typed C# model with a clean `.cshtml` template.",
          ],
        },
      ],
    },
    {
      id: "audit-and-clean-slate-frontend",
      heading: "Polishing Into a Real SaaS: The Audit & Clean-Slate Frontend",
      directAnswer:
        "Before building the React UI, a ground-truth backend audit caught subtle ID collisions, unlocked JSON writes, enum serialization drift, and missing ownership checks across six verified commits. Writing a strict FRONTEND_HANDOFF.md contract then enabled a flagship React, TypeScript, Vite, Tailwind, and TanStack Query interface.",
      paragraphs: [
        "When you ship this quickly in a new language, small bugs accumulate fast. Before touching the final UI, I paused and ran a full ground-truth audit of the backend repository. That single pause uncovered sneaky edge cases that would have been painful to debug later: `ExchangeItem` IDs colliding across offered and requested lists, `DataSet<T>` writing to disk outside the `DataManager` lock, numeric enums leaking over HTTP while JSON storage used strings, and missing ownership checks. Fixing everything across six disciplined, build-verified Git commits locked down a rock-solid API.",
        "For the frontend, rather than guessing API shapes while coding React components, I distilled the entire backend into a single zero-ambiguity specification (`FRONTEND_HANDOFF.md`)—documenting exact camelCase DTOs, string enums, `401` refresh-token retry queues, state-machine button-gating rules, and TanStack Query cache invalidation triggers.",
        "Built with **React, TypeScript, Vite, Tailwind CSS, TanStack Query, and Axios**, the UI was crafted to feel like a flagship SaaS tool rather than a barebones CRUD app:",
      ],
      bullets: [
        "**Persistent App Shell & Live Dual-Balance HUD:** A collapsible sidebar paired with a sticky header showing live spendable `FavourPoints` and lifetime `ReputationScore` pills that stay synced across every mutation.",
        "**Split-Pane Exchange Workspace:** A visual status stepper, contextual *\"Whose turn is it?\"* banners, side-by-side Offeror vs. Offeree deliverable checklists, drag-and-drop proof submission with `< 50%` AI rejection feedback, and post-completion star reviews.",
        "**Interactive Favour Escrow Calculator:** A two-step Draft -> Submit flow where requesters adjust `ExtraBonusPoints` (clamped live to the backend anti-farming cap), compare total escrow cost against their live wallet balance, and preview the provider's `1.5x`/`2.0x` reward multipliers before locking funds.",
        "**Public Profiles & Leaderboard Podium:** Freelance-grade profiles featuring Verified Portfolio cards, partner ratings, and a top-3 podium Leaderboard filterable by skill category.",
      ],
      subsections: [
        {
          heading: "Key Takeaway",
          paragraphs: [
            "Going from zero C# to a full-stack `.NET 10` and React SaaS in under a week drove home one big takeaway: languages and frameworks are mostly syntax and conventions. Once you bridge a new stack to fundamentals you already understand—and pair that speed with strict boundaries like DTO contracts, explicit state machines, and deliberate audit passes—you can ship surprisingly deep systems without waiting to feel like an expert first.",
          ],
        },
      ],
      citations: [
        { label: "TanStack Query Documentation", url: "https://tanstack.com/query/latest" },
      ],
    },
  ],
  references: [
    {
      label: "Microsoft Learn — ASP.NET Core Fundamentals (.NET 10)",
      url: "https://learn.microsoft.com/en-us/aspnet/core/fundamentals/",
    },
    {
      label: "Microsoft Learn — System.Text.Json Serialization",
      url: "https://learn.microsoft.com/en-us/dotnet/standard/serialization/system-text-json/overview",
    },
    {
      label: "Scalar — Interactive OpenAPI UI for ASP.NET Core",
      url: "https://guides.scalar.com/scalar/scalar-api-references/integrations/net-aspnet-core/integration",
    },
    {
      label: "MailKit — Cross-Platform .NET Mail Client Library",
      url: "https://github.com/jstedfast/MailKit",
    },
    {
      label: "TanStack Query — Asynchronous State Management for React",
      url: "https://tanstack.com/query/latest",
    },
  ],
}
