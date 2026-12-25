# 033 — Disable sparse pack traversal on gh-pages deploy push

## Entry point

- `scripts/deploy.sh` — invoked manually to build the static export (`out/`), commit and push source changes to `main`, force-push `out/*` to `gh-pages`, and notify IndexNow.

## Execution flow

```
scripts/deploy.sh
  ├─ cd "$(dirname "$0")/.."
  ├─ read -r -p "Commit message: " msg
  ├─ npm run build                                  # writes static export to out/
  ├─ git add -A → git commit -m "$msg" → git push   # pushes source changes to origin/main
  ├─ git worktree add --detach "$WORKTREE" HEAD     # throwaway worktree rooted at main HEAD
  ├─ (subshell in "$WORKTREE")
  │    ├─ git rm -rfq .                             # removes source tree (including public/)
  │    ├─ cp -r "$OLDPWD/out"/* .                   # copies static export to worktree root
  │    ├─ git add -A → git commit -q -m "Deploy: $msg"
  │    └─ git -c pack.useSparse=false push -f origin HEAD:gh-pages
  │         └─ git-send-pack → git-pack-objects --no-sparse
  │              └─ traverses origin/main:public/* so unchanged binary assets
  │                 (screenshots/, og/, dp.jpg) are excluded from the upload pack
  ├─ EXIT trap → git worktree remove --force "$WORKTREE" && rm -rf "$WORKTREE"
  └─ node scripts/ping-indexnow.mjs || true         # pings IndexNow for modified routes
```

## Function / command call chain

- `scripts/deploy.sh` (top-level bash pipeline)
  - calls `npm run build` (`next build` → `out/`)
  - calls `git worktree add --detach` + subshell staging/commit
  - calls `git -c pack.useSparse=false push -f origin HEAD:"$PUBLISH_BRANCH"`
    - overrides Git's default `pack.useSparse=true` for this push only so `pack-objects` inspects non-matching root paths (`public/*` in parent `origin/main` vs root `screenshots/`, `og/`, `dp.jpg` in the deploy commit)
  - calls `node scripts/ping-indexnow.mjs` (`main()` → `mapChangedFilesToUrls()` → `fetch("https://api.indexnow.org/indexnow")`)

## What was modified in this change cycle

- **`scripts/deploy.sh`:** Updated the `gh-pages` push command from `git push -f origin HEAD:"$PUBLISH_BRANCH"` to `git -c pack.useSparse=false push -f origin HEAD:"$PUBLISH_BRANCH"` with an explanatory comment. Reduces the `gh-pages` upload pack from ~21.26 MiB to ~1.98 MiB by preventing Git from re-uploading unchanged `public/*` assets on every deploy.
- **`decisions.md`:** Logged the architectural decision (`2026-12-25 23:29 — Disable Sparse Pack Traversal in gh-pages Deploy Push`) and why the `origin/gh-pages` history-appending alternative was rejected.
- **`docs/flows/033-deploy-disable-sparse-pack.md`:** Documented this deploy execution flow.
