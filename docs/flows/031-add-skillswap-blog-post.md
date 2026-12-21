# Flow 031 — Add SkillSwap Full-Stack .NET 10 Blog Post

## Entry Points
1. **Static Blog Routes**: `/blog` and `/blog/zero-csharp-to-fullstack-saas-skillswap` via [app/blog/page.tsx](file:///mnt/Win/Projects/JavaScript/KazimFedxD.github.io/app/blog/page.tsx) and [app/blog/[slug]/page.tsx](file:///mnt/Win/Projects/JavaScript/KazimFedxD.github.io/app/blog/%5Bslug%5D/page.tsx)
2. **FX-01 OS Blog App**: `Blog` desktop tile, Start menu, Terminal `blog skillswap`, `My Files` (`blog/zero-csharp-to-fullstack-saas-skillswap.md`), and deep-link `/?app=blog&post=zero-csharp-to-fullstack-saas-skillswap` via [blog-app.ts](file:///mnt/Win/Projects/JavaScript/KazimFedxD.github.io/components/machine/blog-app.ts)
3. **Machine Feeds & OG Card**: `/sitemap.xml`, `/rss.xml`, `/llms.txt`, `/llms-full.txt`, `/content.json`, `/content.txt`, and `/og/blog/zero-csharp-to-fullstack-saas-skillswap.png`

## Execution Flow (Entry → Outcome)
1. [post-skillswap-dotnet.ts](file:///mnt/Win/Projects/JavaScript/KazimFedxD.github.io/portfolio_data/blog/post-skillswap-dotnet.ts) exports `skillswapDotnetPost` conforming to `BlogPost` (`portfolio_data/blog/types.ts`).
2. [portfolio_data/blog/index.ts](file:///mnt/Win/Projects/JavaScript/KazimFedxD.github.io/portfolio_data/blog/index.ts) registers `skillswapDotnetPost` in `BLOG_POSTS`.
3. [lib/portfolio/blog.ts](file:///mnt/Win/Projects/JavaScript/KazimFedxD.github.io/lib/portfolio/blog.ts) (`getAllBlogPosts()`, `getAllBlogSlugs()`, `getBlogPost()`, `estimateWordCount()`) automatically surfaces the post across:
   - FX-01 OS `Blog` app (`blog-app.ts` renders it with the `Full-Stack & .NET` indigo/cyan accent palette `#6366F1`/`#22D3EE` matching SkillSwap's project theme, plus direct cross-app deep-links to `skillswap`, `fullstack-template`, and `fincore`).
   - FX-01 `My Files` (`FS_TREE` `blog/` directory) and Terminal (`blog` / `blog skillswap`).
   - Next.js static export routes (`/blog`, `/blog/zero-csharp-to-fullstack-saas-skillswap` with `TechArticle` JSON-LD) and feeds (`/sitemap.xml`, `/rss.xml`, `/llms.txt`, `/llms-full.txt`, `/content.json`, `/content.txt`).
4. [scripts/generate-og-images.mjs](file:///mnt/Win/Projects/JavaScript/KazimFedxD.github.io/scripts/generate-og-images.mjs) renders the 1200×630 PNG social card to [zero-csharp-to-fullstack-saas-skillswap.png](file:///mnt/Win/Projects/JavaScript/KazimFedxD.github.io/public/og/blog/zero-csharp-to-fullstack-saas-skillswap.png).

## Modified & Created Files
- **[NEW]** [portfolio_data/blog/post-skillswap-dotnet.ts](file:///mnt/Win/Projects/JavaScript/KazimFedxD.github.io/portfolio_data/blog/post-skillswap-dotnet.ts) — Structured SkillSwap `.NET 10` & React SaaS article.
- **[MODIFY]** [portfolio_data/blog/index.ts](file:///mnt/Win/Projects/JavaScript/KazimFedxD.github.io/portfolio_data/blog/index.ts) — Registered `skillswapDotnetPost` in `BLOG_POSTS`.
- **[MODIFY]** [components/machine/blog-app.ts](file:///mnt/Win/Projects/JavaScript/KazimFedxD.github.io/components/machine/blog-app.ts) — Added `'full-stack & .net'` category palette (`#6366F1` / `#22D3EE`) to `CATEGORY_THEMES`.
- **[MODIFY]** [scripts/generate-og-images.mjs](file:///mnt/Win/Projects/JavaScript/KazimFedxD.github.io/scripts/generate-og-images.mjs) & **[NEW]** [public/og/blog/zero-csharp-to-fullstack-saas-skillswap.png](file:///mnt/Win/Projects/JavaScript/KazimFedxD.github.io/public/og/blog/zero-csharp-to-fullstack-saas-skillswap.png) — Added and generated 1200×630 OG card.
