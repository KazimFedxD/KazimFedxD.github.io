# Flow 026 — FX-01 CRT OSD Standby Refactor, Non-Scroll Mobile Layout & Skip Boot

## Overview

Refactors the `#bootHub` pre-power-on standby card inside the FX-01 CRT monitor into a native hardware OSD / BIOS standby screen, fixes mobile viewport overflow so the standby screen never scrolls on phones, and adds a bottom-right `Skip Boot »` control (`#bootSkip`) during OS bootup so visitors can jump directly into the interactive desktop.

## Entry Points

- **Route & React shell:** `app/page.tsx` → `components/machine/box-computer.tsx` (`BoxComputer`)
- **Static CRT markup:** `components/machine/box-computer-markup.ts` (`BOX_COMPUTER_MARKUP`)
- **CRT & OSD styling:** `components/machine/box-computer.css`
- **Interactive boot & desktop engine:** `components/machine/box-computer-engine.ts` (`initBoxComputer`)

## Execution & Render Flow

### 1. Standby OSD Render & CRT Layer Stacking

```
app/page.tsx
  └─ BoxComputer (components/machine/box-computer.tsx)
       ├─ Mounts BOX_COMPUTER_MARKUP inside #main-content.rm-machine
       │    └─ #monitor
       │         └─ .screen-frame
       │              └─ #screen (.screen)
       │                   ├─ .crt-inner (z-index: 1 — isolated stacking context)
       │                   │    ├─ #crtCanvas + #cmd (auto)
       │                   │    ├─ #bootHub (z-index: 8, overflow: hidden)
       │                   │    │    └─ .boot-hub-card (3px radius, muted phosphor border, zero drop shadow)
       │                   │    │         ├─ .boot-hub-top (OSD badge + location, hidden location <=700px)
       │                   │    │         ├─ h1.boot-hub-title + p.boot-hub-role ("BSE Software Engineering")
       │                   │    │         ├─ p.boot-hub-summary
       │                   │    │         ├─ .boot-hub-actions (#bootHubPower, /hire, /resume.pdf)
       │                   │    │         ├─ nav.boot-hub-nav (9 slash-separated monospace links)
       │                   │    │         └─ .boot-hub-foot (.boot-hub-hint hidden <=700px, legal links)
       │                   │    ├─ #desktop (z-index: 10, display: none until booted)
       │                   │    ├─ #fxSplash (z-index: 25)
       │                   │    └─ #bootSkip (z-index: 32, hidden until booting)
       │                   ├─ .screen::before (z-index: 50, pointer-events: none — CRT scanlines)
       │                   └─ .screen::after  (z-index: 51, pointer-events: none — vignette & glass glare)
       └─ Attaches one-shot click listeners on #pwr and #bootHubPower (plus ?app= deep-link check)
            └─ bootEngine() → dynamic import("./box-computer-engine") → initBoxComputer(root, { autoPowerOn: true, ... })
```

### 2. Bootup, Skip Boot & Power-Off Call Order

```
User clicks #bootHubPower or #pwr (or loads /?app=<id>[&project=<slug>])
  └─ initBoxComputer() → pressAndRun(powerOn)
       └─ powerOn()
            ├─ session++; mySession = session
            ├─ clearAnimTimer()
            ├─ powered = true; mode = 'boot'
            ├─ bootHub.classList.add('is-powered')
            ├─ setBootSkipVisible(true)          <-- #bootSkip appears bottom-right (z-index: 32)
            ├─ stopStartupSound(); stopDriveHum(); resetSplash()
            └─ CRT warm-up (560ms animTimer) → biosPhase(s) → kernelPhase(s) → loginPhase(s) → startxPhase(s)
                                                                                                  └─ enterDesktop()

  [Branch A: User clicks #bootSkip at any point during warm-up / BIOS / kernel / login / FX splash]
       └─ bootSkip click listener (e.stopPropagation()) → skipBoot()
            ├─ Guards: if (!powered || mode === 'desktop') return
            ├─ session++                         <-- invalidates all in-flight async boot phases via alive(s)
            ├─ clearAnimTimer()                  <-- cancels 560ms warm-up callback if still pending
            ├─ stopStartupSound(); stopDriveHum() <-- fades out & stops any active boot/drive audio
            ├─ playSwitchClick(); resetSplash(); main.clearLines(); main.showPrompt(false)
            ├─ screenEl: removes poweron/poweroff, adds flicker
            └─ enterDesktop()
                 ├─ setBootSkipVisible(false)    <-- hides #bootSkip
                 ├─ mode = 'desktop'; desktop.classList.add('show'); updateClock()
                 ├─ hides #fxSplash
                 └─ if (pendingApp) openApp(pendingApp, pendingProject ? { project } : undefined)

  [Branch B: User powers off via #pwr or #shutdownBtn]
       └─ powerOff()
            ├─ session++; clearAnimTimer(); powered = false; mode = 'boot'
            ├─ setBootSkipVisible(false)
            ├─ bootHub.classList.remove('is-powered'); re-enables #bootHubPower
            ├─ stopStartupSound(); stopDriveHum(); resetSplash()
            └─ plays crt-off collapse animation → standby OSD restored
```

## What Was Modified in This Change Cycle

1. **`components/machine/box-computer-markup.ts`**:
   - Fixed subtitle typo `BSe Software Engineering` → `BSE Software Engineering`.
   - Removed duplicate `/hire` link from `.boot-hub-nav`, reordered the remaining 9 links (`About`, `Projects`, `Skills`, `Experience`, `Education`, `Awards`, `Blog`, `Contact`, `Portfolio Hub`), and added `aria-hidden="true"` `/` separators (`span.boot-hub-sep`).
   - Added `<button type="button" class="boot-skip" id="bootSkip" aria-label="Skip boot sequence" hidden>Skip Boot &raquo;</button>` inside `.crt-inner`.
2. **`components/machine/box-computer.css`**:
   - Refined `.screen::before` (`z-index: 50`) and `.screen::after` (`z-index: 51`) CRT glass overlays (`pointer-events: none`) above `.crt-inner` (`z-index: 1`).
   - Refactored `.boot-hub` and `.boot-hub-card` to a CRT-native OSD appearance (`3px` radius, single-color muted phosphor border, dark screen-tinted fill, no drop shadow, `overflow: hidden`).
   - Restyled `.boot-hub-pwr` as a crisp phosphor hardware/terminal CTA and `.boot-hub-cta` / `.boot-hub-cta-ghost` as clean understated secondary outline buttons (`3px` radius).
   - Replaced pill nav styling with a single muted monospace row and phosphor green hover state.
   - Added `@media (max-width: 700px)` mobile OSD rules (compact padding, 2-column secondary CTA row under full-width Power On, hidden desktop-only location & right-bezel hint) plus `@media (max-height: 540px)` defensive clamping so mobile never scrolls.
   - Added `.boot-skip` positioning, retro CRT styling, mobile sizing, and `prefers-reduced-motion` transition override.
3. **`components/machine/box-computer-engine.ts`**:
   - Added `bootSkip` element handle, `setBootSkipVisible()`, shared `enterDesktop()` helper, `skipBoot()` handler, and `activeDriveHum` / `stopDriveHum()` audio tracking so skipping during IDE drive detection silences the drive hum cleanly.
   - Wired `#bootSkip` visibility across `powerOn()`, `startxPhase()`, `enterDesktop()`, `powerOff()`, and `onCleanup()`.
