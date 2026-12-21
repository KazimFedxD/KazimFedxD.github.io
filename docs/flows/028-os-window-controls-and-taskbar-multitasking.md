# 028 — FX-01 OS Window Controls, Fullscreen Toggle & Taskbar Multitasking

## Entry Points

- **Desktop & Start Menu app launch:** `.dicon[data-app]` click/Enter and `#rootmenu button[data-app]` click in `components/machine/box-computer-engine.ts` (`initBoxComputer()`).
- **Window title bar controls:** `.win-btn.wmin` (Minimize), `.win-btn.wmax` (Maximize / Restore), `.win-btn.wclose` (Close), and `.win-title` `dblclick` (Maximize / Restore toggle).
- **Window focus & drag/resize:** `.win` `pointerdown`, `.win-title` drag (`makeDraggable`), and `.win-resize` drag (`makeResizable`).
- **Taskbar controls:** `#tasklist .taskbtn` click (restore / focus / active-toggle minimize) and `#tasklist .taskbtn .tclose` click (close app).
- **Power & viewport lifecycle:** `powerOn()`, `powerOff()`, and `onMainResize()`.

---

## Execution Flow (Entry → Outcome)

### 1. Opening Multiple Apps & Restoring Minimized Apps
```
.dicon click / #rootmenu click / internal [data-app] link
  └─▶ openApp(id, opts)
        ├─ [if openApps[id] exists]
        │     └─▶ focusApp(id)
        │           ├─ [if minimized] clears .is-minimized, clamps floating rect via clampFloatingRect(win)
        │           ├─ bringToFront(win)          // zTop++, win.style.zIndex = zTop (scoped inside .windows)
        │           ├─ activeAppId = id
        │           ├─ syncFocusedClasses()       // toggles .is-focused on all open windows
        │           ├─ syncTaskbar()              // rebuilds #tasklist pills with active/minimized states
        │           └─ [if wasMinimized && term]  // term.resize() synchronously + rAF safety pass
        └─ [if new app]
              ├─ makeWinChrome(appTitle(id))      // builds .win-title + .win-actions (.wmin, .wmax, .wclose)
              ├─ computes cascaded floating rect clamped to #windows clientWidth/clientHeight
              ├─ appends win to #windows, mounts app content (Terminal / Projects / Files / Games / Pages)
              ├─ wires .wmin -> minimizeApp(id)
              ├─ wires .wmax + titleEl dblclick -> toggleMaximizeApp(id)
              ├─ wires .wclose -> closeApp(id)
              ├─ wires win pointerdown -> focusApp(id) (skipping .win-btn targets)
              ├─ makeDraggable(win, titleEl, id)
              ├─ makeResizable(win, resizeEl, termApi, id)
              ├─ stores { id, win, term, cleanup, setLegalTab, minimized: false, maximized: false, restoreRect: null } in openApps[id]
              └─ focusApp(id)
```

### 2. Fullscreen / Maximize & Restore Toggle
```
.wmax click OR .win-title dblclick
  └─▶ toggleMaximizeApp(id)
        ├─ bails if isSmall() (mobile sheets are always full-height)
        ├─ [if minimized] clears .is-minimized first
        ├─ [if !maximized]
        │     ├─ saves { left, top, width, height } into app.restoreRect
        │     └─ sets app.maximized = true, adds .is-maximized (fills #windows above .panel)
        ├─ [if maximized]
        │     ├─ sets app.maximized = false, removes .is-maximized
        │     └─ restores app.restoreRect & runs clampFloatingRect(app.win)
        ├─ updateMaxButton(app)                   // swaps .icon-maximize <-> .icon-restore & aria-label/title
        ├─ focusApp(id)
        └─ [if app.term] app.term.resize() synchronously + rAF pass
```

### 3. Minimize & Taskbar Reopen / Toggle
```
.wmin click OR clicking active .taskbtn
  └─▶ minimizeApp(id)
        ├─ sets app.minimized = true, adds .is-minimized (display: none), removes .is-focused
        ├─ blurs document.activeElement if inside app.win
        ├─ [if activeAppId === id] activeAppId = findTopVisibleApp()
        ├─ syncFocusedClasses()
        └─ syncTaskbar()                          // renders dashed muted .taskbtn.minimized pill

#tasklist .taskbtn click
  ├─ [if .tclose clicked] ─▶ closeApp(id) ─▶ cleanup() + win.remove() + activeAppId = findTopVisibleApp() + syncFocusedClasses() + syncTaskbar()
  ├─ [if app.minimized]   ─▶ focusApp(id) (reopens & focuses)
  ├─ [if activeAppId===id]─▶ minimizeApp(id) (active-toggle minimize)
  └─ [else background]    ─▶ focusApp(id) (brings to front)
```

### 4. Stacking-Context Isolation & Power-Cycle Cleanup
```
.desktop (z-index: 10)
  ├─ .dicons (z-index: 1)
  ├─ .windows (z-index: 10, pointer-events: none, bottom: 34px)  ◀─ isolated stacking context for all .win zTop values
  ├─ .mobile-statusbar (z-index: 20, <=700px)
  ├─ .panel (z-index: 30)                                        ◀─ taskbar always stays above windows
  └─ .rootmenu (z-index: 40, max-height + overflow-y: auto)      ◀─ Start Menu always stays above taskbar & windows

powerOn() / powerOff()
  └─▶ closeAllApps()                              // runs cleanup() on every open app, clears DOM, resets openApps/activeAppId/zTop
```

---

## Function Call Map

| Caller | Calls |
|---|---|
| `openApp(id, opts)` | `focusApp`, `makeWinChrome`, `appTitle`, `makeDraggable`, `makeResizable`, `minimizeApp`, `toggleMaximizeApp`, `closeApp` |
| `focusApp(id)` | `clampFloatingRect`, `bringToFront`, `syncFocusedClasses`, `syncTaskbar`, `term.resize` |
| `minimizeApp(id)` | `findTopVisibleApp`, `syncFocusedClasses`, `syncTaskbar` |
| `toggleMaximizeApp(id)` | `clampFloatingRect`, `updateMaxButton`, `focusApp`, `term.resize` |
| `closeApp(id)` | `app.cleanup`, `findTopVisibleApp`, `syncFocusedClasses`, `syncTaskbar` |
| `syncTaskbar()` | `appTitle`, `appIconClass`, `closeApp`, `focusApp`, `minimizeApp` |
| `makeDraggable(win, handle, id)` | `isSmall`, `focusApp` |
| `makeResizable(win, handle, termApi, id)` | `isSmall`, `focusApp`, `termApi.resize` |
| `powerOn()` / `powerOff()` | `closeAllApps` |
| `onMainResize()` | `main.resize`, `clampFloatingRect`, `term.resize` |

---

## Modified / Added Files

- **[NEW] `public/machine/icons/minimize.svg`**, **`maximize.svg`**, **`restore.svg`**: Pixel-art 24×24 SVG masks matching `close.svg`.
- **[MODIFY] `components/machine/box-computer-engine.ts`**:
  - Guarded `createTerm.resize()` against collapsing initialized buffers to `1×1` when hidden (`display: none`), and triggered synchronous `term.resize()` on open, maximize/restore, and un-minimize.
  - Added `activeAppId`, `appIconClass()`, `findTopVisibleApp()`, `syncFocusedClasses()`, `clampFloatingRect()`, `updateMaxButton()`, `focusApp()`, `minimizeApp()`, `toggleMaximizeApp()`, and `closeAllApps()`.
  - Updated `makeWinChrome()`, `makeDraggable()`, `makeResizable()`, `openApp()`, `closeApp()`, `syncTaskbar()`, `powerOn()`, `powerOff()`, and `onMainResize()`.
- **[MODIFY] `components/machine/box-computer.css`**:
  - Added `.icon-minimize`, `.icon-maximize`, `.icon-restore`.
  - Added `.rm-machine .windows` isolated stacking context above `.panel` (and between `--statusbar-h` and `--dock-h` on `<= 700px`).
  - Added `.win-actions`, per-button hover accents, `.win.is-focused`, `.win.is-minimized`, `.win.is-maximized`, taskbar `.ticon`/`.tlabel`/`.active`/`.minimized` styling, mobile `.win-actions` + hidden `.wmax`, and `max-height` + `overflow-y: auto` on `.rootmenu`.
