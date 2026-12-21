# 029 — OS Window Minimize-to-Taskbar & Fullscreen FLIP Animations

## Entry Points

- **Minimize trigger:** `.win-btn.wmin` click or clicking an already-active `#tasklist .taskbtn` → `minimizeApp(id)`.
- **Restore-from-minimized trigger:** clicking a minimized `#tasklist .taskbtn`, `.dicon[data-app]`, or `#rootmenu button[data-app]` → `focusApp(id)`.
- **Fullscreen / Maximize & Un-maximize trigger:** `.win-btn.wmax` click or `.win-title` `dblclick` → `toggleMaximizeApp(id)`.
- **Interruption / teardown hooks:** `makeDraggable` `pointerdown`, `makeResizable` `pointerdown`, `closeApp(id)`, and `closeAllApps()`.

---

## Execution Flow (Entry → Outcome)

### 1. Minimize (Converge to Taskbar Icon)
```
.wmin click / active .taskbtn click
  └─▶ minimizeApp(id)
        ├─ captures liveRect + liveOpacity (in case another animation is mid-flight)
        ├─ cancelWinAnim(app)
        ├─ captures untransformed baseRect
        ├─ sets app.minimized = true, blurs inner activeElement, hands focus to findTopVisibleApp()
        ├─ syncFocusedClasses() + syncTaskbar()        // ensures .taskbtn[data-app] exists & shows .minimized
        ├─ [if !canAnimateWin(win)] -> adds .is-minimized immediately & returns
        ├─ getTaskTargetRect(id)                       // locates .taskbtn[data-app] .ticon center clamped inside #tasklist
        ├─ computeConvergeTransform(baseRect, target)  // { dx, dy, sx, sy }
        ├─ runWinAnim(app, [fromT -> toT, opacity 1 -> 0.65 -> 0], 230ms, fill: 'forwards', onDone)
        ├─ adds .is-minimizing (pointer-events: none so background windows/icons stay clickable mid-flight)
        └─ [on finish, if still minimized] -> adds .is-minimized (display: none), removes .is-animating/.is-minimizing, cancels fill
```

### 2. Restore from Taskbar (Expand from Taskbar Icon)
```
minimized .taskbtn / .dicon / #rootmenu click
  └─▶ focusApp(id, opts)
        ├─ [if app.minimized]
        │     ├─ [if .is-minimizing] captures live midMinimizeRect + midMinimizeOpacity
        │     ├─ cancelWinAnim(app)                    // prevents stale minimize onfinish from hiding window
        │     ├─ app.minimized = false, removes .is-minimized, clamps floating rect
        │     ├─ bringToFront(win), activeAppId = id, syncFocusedClasses(), syncTaskbar()
        │     ├─ [if app.term] synchronous term.resize() + rAF safety pass
        │     └─ [if !skipAnim && canAnimateWin(win)]
        │           ├─ measures restored lastRect
        │           ├─ computes start transform (from midMinimizeRect if interrupted, else getTaskTargetRect(id))
        │           └─ runWinAnim(app, [fromT (opacity 0) -> opacity 0.75 -> identity (opacity 1)], 250ms)
```

### 3. Maximize & Un-Maximize (GPU-Composited FLIP)
```
.wmax click / .win-title dblclick
  └─▶ toggleMaximizeApp(id)
        ├─ bails if isSmall()
        ├─ [if minimized] focusApp(id, { skipAnim: true })
        ├─ captures firstRect = win.getBoundingClientRect() (live visual rect even if mid-animation)
        ├─ cancelWinAnim(app)
        ├─ toggles app.maximized & .is-maximized (saves/restores app.restoreRect + clampFloatingRect)
        ├─ updateMaxButton(app), focusApp(id, { skipAnim: true }), synchronous term.resize()
        └─ animateFlip(app, firstRect, fromRadius, toRadius, 240ms/230ms)
              ├─ measures lastRect = win.getBoundingClientRect()
              ├─ computeRectTransform(lastRect, firstRect)
              └─ runWinAnim(app, [{ transform: start, borderRadius: fromRadius } -> { transform: identity, borderRadius: toRadius }])
```

---

## Function Call Map

| Caller | Calls |
|---|---|
| `minimizeApp(id)` | `cancelWinAnim`, `findTopVisibleApp`, `syncFocusedClasses`, `syncTaskbar`, `canAnimateWin`, `computeRectTransform`, `getTaskTargetRect`, `computeConvergeTransform`, `runWinAnim` |
| `focusApp(id, opts)` | `cancelWinAnim`, `clampFloatingRect`, `bringToFront`, `syncFocusedClasses`, `syncTaskbar`, `term.resize`, `canAnimateWin`, `computeRectTransform`, `getTaskTargetRect`, `computeConvergeTransform`, `runWinAnim` |
| `toggleMaximizeApp(id)` | `focusApp`, `cancelWinAnim`, `clampFloatingRect`, `updateMaxButton`, `term.resize`, `animateFlip` |
| `animateFlip(...)` | `canAnimateWin`, `computeRectTransform`, `runWinAnim` |
| `runWinAnim(...)` | `cancelWinAnim`, `win.animate` |
| `makeDraggable` / `makeResizable` / `closeApp` / `closeAllApps` | `cancelWinAnim` |

---

## Modified Files

- **[MODIFY] `components/machine/box-computer-engine.ts`**: Added `anim` handle on `openApps[id]`, animation helpers (`canAnimateWin`, `cancelWinAnim`, `getTaskTargetRect`, `computeRectTransform`, `computeConvergeTransform`, `formatTransform`, `runWinAnim`, `animateFlip`), and wired them into `minimizeApp`, `focusApp`, `toggleMaximizeApp`, `makeDraggable`, `makeResizable`, `closeApp`, and `closeAllApps`.
- **[MODIFY] `components/machine/box-computer.css`**: Added `.rm-machine .win.is-animating` (`will-change: transform, opacity; transform-origin: center center`) and `.rm-machine .win.is-minimizing` (`pointer-events: none`).
