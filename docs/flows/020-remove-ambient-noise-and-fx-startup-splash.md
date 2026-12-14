# 020 — Remove Continuous Ambient Noise & Add `Fx` Startup Splash + Startup Chord

## Entry Points
1. **`components/machine/box-computer-markup.ts`** — Renders `#fxSplash` (with `.fx-logo`, `#fxSplashBar`, `#fxSplashStatus`) inside `.crt-inner` directly after `#desktop`.
2. **`components/machine/box-computer.css`** — Styles `.fx-splash`, `.fx-logo` gradient + glow pulse, `.fx-progress-track` / `.fx-progress-fill`, `.fx-splash-status`, and `prefers-reduced-motion` overrides.
3. **`components/machine/box-computer-engine.ts`** — Removes continuous ambient audio loops, synthesizes `playStartupSound()` / `stopStartupSound()`, and drives the `loginPhase()` → `startxPhase()` → `#fxSplash` → `#desktop` transition.

## Call Order
```
powerOn()
  ├─ playSwitchClick() + setTimeout(playDegauss, 90)   [no startAmbient()!]
  ├─ stopStartupSound() + resetSplash()
  └─ biosPhase(s) -> kernelPhase(s) -> loginPhase(s)
       ├─ prints "Loading desktop environment..." (600ms beat)
       └─ startxPhase(s)
            ├─ resetSplash() + fxSplash.classList.add('show')
            ├─ playStartupSound() (Dmaj9 sub-bass + detuned velvet pad + shimmer delay)
            ├─ staged progress bar updates: 35% -> 72% -> 100%
            └─ desktop.classList.add('show') + updateClock() + fxSplash.classList.remove('show')

powerOff() / unmount
  └─ stopStartupSound() + resetSplash()
```

## What Changed in This Cycle

### `components/machine/box-computer-markup.ts`
- Added `#fxSplash` overlay container with `Fx` emblem, `FEDXD WORKSTATION` subtitle, `#fxSplashBar` progress bar, and `#fxSplashStatus` readout.

### `components/machine/box-computer.css`
- Added `.fx-splash` full-screen midnight-purple radial overlay (`z-index: 25`), animated `.fx-logo` gradient (`#f2effb` → `#c4b5fd` → `#3cf28a`) with subtle glow pulse, `.fx-progress-fill` gradient bar, and `prefers-reduced-motion` fallbacks.

### `components/machine/box-computer-engine.ts`
- Deleted `flybackOsc`, `flybackGain`, `humOsc`, `humGain`, `fanSource`, `fanFilter`, `fanGain`, `fanLfo`, `audioWatchdog`, `startAmbient()`, and `stopAmbient()`.
- Added `unlockAudio()` passive `pointerdown`/`keydown` listener to resume `AudioContext` on first user gesture.
- Added `playStartupSound()` (3-layer Web Audio Dmaj9 startup chord through a `DynamicsCompressorNode` + damped feedback delay) and `stopStartupSound()` for clean fade-out/cancellation.
- Updated `loginPhase()` and `startxPhase()` to drive `#fxSplash` + `playStartupSound()` over ~2.6s before cross-fading into `#desktop`.
- Updated `powerOn()`, `powerOff()`, and `onCleanup()` to call `stopStartupSound()` and `resetSplash()`.

## Verification
- `grep -rnE "startAmbient|stopAmbient|flybackOsc|humOsc|fanSource|fanLfo|audioWatchdog" components/machine/box-computer-engine.ts` → 0 matches.
- `npx tsc --noEmit` → 0 errors.
- `npx eslint components/machine/box-computer-engine.ts components/machine/box-computer-markup.ts` → 0 errors.
- `npx next build` → 40/40 static pages generated cleanly; `#fxSplash` confirmed in `out/index.html`.
