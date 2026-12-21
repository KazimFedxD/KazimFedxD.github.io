"use client"

import { useEffect, useRef } from "react"
import { BOX_COMPUTER_MARKUP } from "./box-computer-markup"
import "./box-computer.css"

// Full-screen retro CRT boot simulation - BIOS -> kernel -> login -> shell,
// `startx` launches a small desktop (window manager, Terminal, a file
// manager, a handful of games, and per-page "browser" windows for the
// site's real content).
//
// Phase 4 & 11 (D17 / D18 / D20):
//   - Renders the static BOX_COMPUTER_MARKUP immediately (including the visible
//     FX-01 Standby Boot Hub with H1, bio, and real <a href> links).
//   - Code-splits and lazy-loads `box-computer-engine` + `projects-app` + all
//     9 portfolio_data/*-data.js bundles strictly AFTER the user clicks Power On
//     (or arrives with a `?app=...` deep-link query parameter). This cuts the
//     initial homepage JS payload dramatically while keeping the OS identical.
export function BoxComputer() {
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    let disposed = false
    let engineCleanup: (() => void) | undefined
    let loadingPromise: Promise<void> | null = null

    const bootEngine = (
      initialApp?: string | null,
      initialProject?: string | null,
      initialPost?: string | null
    ) => {
      if (disposed || loadingPromise) return
      const hubBtn = root.querySelector("#bootHubPower") as HTMLButtonElement | null
      if (hubBtn) {
        hubBtn.disabled = true
        const label = hubBtn.querySelector("span:last-child")
        if (label) label.textContent = "Booting FX-01..."
      }
      loadingPromise = import("./box-computer-engine")
        .then(({ initBoxComputer }) => {
          if (disposed) return
          engineCleanup = initBoxComputer(root, {
            autoPowerOn: true,
            initialApp: initialApp ?? null,
            initialProject: initialProject ?? null,
            initialPost: initialPost ?? null,
          })
        })
        .catch(() => {
          loadingPromise = null
          if (hubBtn) {
            hubBtn.disabled = false
            const label = hubBtn.querySelector("span:last-child")
            if (label) label.textContent = "Power On FX-01 Desktop"
          }
        })
    }

    const pwrBtn = root.querySelector("#pwr")
    const hubPowerBtn = root.querySelector("#bootHubPower")
    const onPowerTrigger = () => bootEngine()

    pwrBtn?.addEventListener("click", onPowerTrigger, { once: true })
    hubPowerBtn?.addEventListener("click", onPowerTrigger, { once: true })

    // Support deep-links from static project/blog/SEO pages:
    // /?app=projects&project=<slug> or /?app=blog&post=<slug>
    try {
      const params = new URLSearchParams(window.location.search)
      const appParam = params.get("app")
      const projectParam = params.get("project")
      const postParam = params.get("post")
      if (appParam) {
        bootEngine(appParam, projectParam, postParam)
      }
    } catch {
      // ignore invalid URL search strings
    }

    return () => {
      disposed = true
      pwrBtn?.removeEventListener("click", onPowerTrigger)
      hubPowerBtn?.removeEventListener("click", onPowerTrigger)
      engineCleanup?.()
    }
  }, [])

  return (
    <div
      id="main-content" // target of the root layout's "skip to main content" link
      className="rm-machine"
      ref={rootRef}
      // Safe: BOX_COMPUTER_MARKUP is a static, author-written constant with
      // no user input ever interpolated into it - see box-computer-markup.ts.
      dangerouslySetInnerHTML={{ __html: BOX_COMPUTER_MARKUP }}
    />
  )
}
