# 017 — Knowledge graph pipeline (graphify) over the source tree

## Entry point

- `/graphify .` — the skill, run from the repo root. There is no script in this repo that starts it; the pipeline lives in the `graphifyy` Python package and is driven by the agent session.
- The pipeline writes everything into `graphify-out/`. Nothing it produces is imported by the site.

## Flow

```
graphify (skill)
  ├─ Step 1  resolve interpreter ─────────► graphify-out/.graphify_python   (pinned interpreter path)
  ├─ Step 2  detect(Path(dir)) ───────────► .graphify_detect.json          (file census by type + word count)
  │    └─ scoped to app/ components/ lib/ scripts/ config/ data/ portfolio_data/
  ├─ Step 3  extract(code_files) ─────────► .graphify_ast.json             (deterministic AST pass)
  │    └─ 72 code files ─► 353 nodes / 794 edges, ids = {parent_dir}_{filename}_{symbol}
  ├─ Step 3b semantic extraction ─────────► .graphify_chunk_0N.json        (4 LLM subagents, parallel)
  │    ├─ chunk 1  18 files  app/ routes + error boundaries
  │    ├─ chunk 2  18 files  lib/portfolio/ + SEO pages
  │    ├─ chunk 3  18 files  components/ + lib/ + config/
  │    └─ chunk 4  19 files  portfolio_data/ + scripts/deploy.sh
  ├─ Step 3c merge + id remediation ──────► .graphify_semantic.json        (419 nodes / 639 edges / 12 hyperedges)
  ├─ Step 3d merge AST + semantic ────────► .graphify_extract.json         (563 nodes / 1433 edges)
  ├─ Step 4  build_from_json ─► cluster ──► score_all ─► god_nodes ─► surprising_connections
  │    └──────────────────────────────────► graph.json + GRAPH_REPORT.md + .graphify_analysis.json
  ├─ Step 5  label 27 communities ────────► .graphify_labels.json ─► report regenerated
  ├─ Step 6  graphify export html ────────► graph.html                     (interactive, self-contained)
  ├─ Step 8  graphify benchmark ──────────► 5.7x token reduction per query
  └─ Step 9  save_manifest + cost.json ───► manifest.json (73 files, for `--update`)
```

## What was modified in this change cycle

**No application code changed.** This cycle added a generated knowledge graph to the repo:

- **New:** `graphify-out/graph.html` — interactive graph, 562 nodes / 1226 edges, self-contained (open in a browser, no server).
- **New:** `graphify-out/graph.json` — GraphRAG-ready node/link/hyperedge export.
- **New:** `graphify-out/GRAPH_REPORT.md` — audit report: god nodes, surprising connections, cohesion per community, knowledge gaps.
- **New:** `graphify-out/manifest.json` — per-file mtime + hash baseline so `graphify update` can re-extract only what changed.
- **New:** `graphify-out/cost.json` — cumulative token ledger. This run: 8,517,655 input / 161,602 output tokens.
- **New:** `graphify-out/cache/` — per-file semantic extraction cache (608 KB). Not a deliverable; it is what makes `--update` cheap.

## Scope decision

The full corpus was 521 files / ~1.86M words, over the 500-file threshold. The run was scoped to the seven source directories (73 files / ~94K words). `.claude/` (111 files of agent config) and `public/` (90 files, mostly images) were excluded — neither carries knowledge worth extracting, and the 141 images would each need their own vision chunk.

## The ID-convention remediation (the real work in this cycle)

AST extraction and semantic extraction must agree on node IDs or the merged graph fills with ghost duplicates. The AST extractor derives an ID as `{immediate_parent_dir}_{filename_stem}_{symbol}`:

```
app/projects/[slug]/page.tsx  →  slug_page_generatestaticparams
lib/portfolio/content.ts      →  portfolio_content_portfolioskills
```

The semantic subagents were seeded with a hand-written ID table that was wrong for 13 files — it gave `animation_ease` where AST produces `lib_animation_ease`, `route_txt` where AST produces `content_txt_route` / `llms_txt_route`, `constants_site_url` where AST produces `config_constants_site_url`. 83 node IDs and 98 edge endpoints were wrong.

A remediation pass (`/tmp/graphify_remap.py`) re-derived every code node ID from its `source_file` plus the AST id list for that file, matching on entity tail (`config_constants_site_url` ← `constants_site_url`) with a fallback for entities AST had no counterpart for (`content_txt_route_push` ← `route_txt_push`). The five `app/*.txt|json/route.ts` files needed an explicit table because the dotted parent directories defeat the generic prefix guess.

Result: 209 semantic IDs now merge with their AST twin, 210 remain new (concept and rationale nodes), 0 dangling edges, 0 unresolved IDs.

## What this does NOT do

- **No code was refactored based on the findings.** The graph surfaced dead modules (`lib/animation.ts`, `lib/utils.ts`, `data/skills.ts` have zero importers) and a duplicated skills taxonomy (`config/constants.ts` `TECH_TAGS` vs `data/skills.ts` `SKILLS`, with conflicting levels — Python 100 vs 95). Neither is fixed here; both are recorded as findings.
- **No CI hook.** The graph is a snapshot at commit `d535538`. Re-running is `graphify update`, which uses `manifest.json` to re-extract only changed files.
- **Not committed.** `graphify-out/` is gitignored, same as `out/` and `.next/` — it is a generated artifact. Only this flow doc and the `decisions.md` entry are tracked. If the graph should ship as a published artifact, copy `graph.html` out of the ignored directory deliberately rather than un-ignoring the whole thing.
