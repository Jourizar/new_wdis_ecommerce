---
phase: 01-visual-system-homepage
plan: "01"
subsystem: visual-system
tags: [dark-mode, neon-glow, crt, glitch, css-utilities, tailwind, accessibility]
dependency_graph:
  requires: []
  provides:
    - dark-mode-activation
    - neon-glow-utilities
    - crt-scanline-utilities
    - glitch-keyframes
  affects:
    - storefront/src/app/layout.tsx
    - storefront/src/styles/globals.css
    - storefront/tailwind.config.js
tech_stack:
  added: []
  patterns:
    - "@layer utilities for text-shadow in Tailwind v3 (no built-in text-shadow-* utility)"
    - "darkMode: class with html.dark activation pattern"
    - "steps() timing on glitch keyframes for discrete digital jump effect"
    - "prefers-reduced-motion blanket reset as safety net + Motion useReducedMotion as second layer"
key_files:
  created: []
  modified:
    - storefront/src/app/layout.tsx
    - storefront/src/styles/globals.css
    - storefront/tailwind.config.js
decisions:
  - "scandown @keyframes placed outside @layer utilities to avoid Tailwind purge stripping it"
  - "Medusa UI dark mode variable conflict deferred — class=dark activates Tailwind dark: variants but @medusajs/ui-preset CSS vars remain light-mode; scoped to custom components only in Phase 1"
  - "prefers-reduced-motion uses !important blanket reset as intentional safety net; Motion useReducedMotion used in Plan 02 as second layer"
metrics:
  duration_minutes: 10
  completed_date: "2026-04-13"
  tasks_completed: 2
  tasks_total: 2
  files_modified: 3
---

# Phase 01 Plan 01: Visual System Foundation Summary

**One-liner:** Dark mode activated via `html.dark` + `data-mode=dark`, neon glow utilities (text-glow-cyan/pink/cream) and CRT scanline overlay utilities defined in `@layer utilities`, and four glitch keyframes with `steps()` timing registered in Tailwind.

## Tasks Completed

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Activate dark mode + neon/CRT CSS utilities | e694ae7 | `layout.tsx`, `globals.css` |
| 2 | Add glitch keyframes and animations to tailwind.config.js | d8c3130 | `tailwind.config.js` |

## Changes Made

### storefront/src/app/layout.tsx

- `<html>` element: changed `data-mode="light"` to `data-mode="dark"` and added `className="dark"`
- `<body>` element: added `bg-black text-brand-cream antialiased` classes
- Activates Tailwind's `darkMode: "class"` — all `dark:` variants now apply site-wide

### storefront/src/styles/globals.css

Appended to existing `@layer utilities` block:

- `.text-glow-cyan` — `text-shadow` triple-layer cyan neon glow (`#51D6FF`)
- `.text-glow-pink` — `text-shadow` triple-layer pink neon glow (`#EC69D4`)
- `.text-glow-cream` — `text-shadow` subtle cream bloom (`#EEEFC5` at low opacity)
- `.crt-scanlines` — `position: relative` anchor for `::before` pseudo-element overlay
- `.crt-scanlines::before` — `repeating-linear-gradient` static scanline grid, `pointer-events: none`, `z-index: 20`, `mix-blend-mode: multiply`
- `.crt-scan-pass::after` — animated cyan beam, `background-size: 100% 200px`, `animation: scandown 4s linear infinite`, `z-index: 21`

Added after `@layer utilities` closing brace:

- `@keyframes scandown` — `background-position: 0 0` → `0 100%` (placed outside layer to avoid purge)
- `@media (prefers-reduced-motion: reduce)` — suppresses `.crt-scan-pass::after`, `.glitch-title::before/after`, and blanket `*` animation/transition reset with `!important`

### storefront/tailwind.config.js

Added to `theme.extend.keyframes`:

- `"glitch-cyan"` — continuous 4-frame sweep (clip-path + translateX)
- `"glitch-pink"` — continuous 3-frame sweep offset from cyan
- `"glitch-burst-cyan"` — idle 90% of cycle, burst for 6% (90%–96% keyframes)
- `"glitch-burst-pink"` — burst offset from cyan by 2% for stereo effect

Added to `theme.extend.animation`:

- `"glitch-cyan": "glitch-cyan 0.4s steps(4) infinite"`
- `"glitch-pink": "glitch-pink 0.3s steps(3) infinite"`
- `"glitch-burst-cyan": "glitch-burst-cyan 5s steps(1) infinite"`
- `"glitch-burst-pink": "glitch-burst-pink 5s steps(1) 0.15s infinite"`

File validated: `node -e "require('./tailwind.config.js')"` prints OK.

## Class Names for Reference (Plans 02 and 03)

### Neon Glow (globals.css @layer utilities)

| Class | Effect | Use |
|-------|--------|-----|
| `.text-glow-cyan` | Triple-layer cyan text-shadow | Hero accents, nav logo hover, glitch ::before |
| `.text-glow-pink` | Triple-layer pink text-shadow | Glitch ::after, CTA highlights |
| `.text-glow-cream` | Subtle cream bloom | Hero h1 base text |

### CRT Overlay (globals.css @layer utilities — hero section only)

| Class | Effect | Apply to |
|-------|--------|----------|
| `.crt-scanlines` | Static repeating scanline grid via ::before | Hero `<section>` wrapper |
| `.crt-scan-pass` | Animated cyan beam via ::after | Same element as .crt-scanlines |

Both classes are defined but NOT applied in this plan. Applied in Plan 02 (hero component).

### Glitch Animations (tailwind.config.js — use via Tailwind className)

| Tailwind class | Animation | Use |
|----------------|-----------|-----|
| `animate-glitch-burst-cyan` | 5s burst cycle, idle 90% | GlitchTitle ::before (cyan layer) |
| `animate-glitch-burst-pink` | 5s burst cycle, 0.15s offset | GlitchTitle ::after (pink layer) |
| `animate-glitch-cyan` | 0.4s continuous sweep | Active glitch state only |
| `animate-glitch-pink` | 0.3s continuous sweep | Active glitch state only |

## Dark Mode Activation Confirmed

- `html` element: `data-mode="dark"` + `class="dark"`
- `body` element: `bg-black` (`#000000`) + `text-brand-cream` (`#EEEFC5`) + `antialiased`
- Tailwind `darkMode: "class"` in config — all `dark:` variants now active
- `@medusajs/ui-preset` CSS variable conflict: `--fg-base` / `--bg-base` remain light-mode defaults. Checkout/account pages may show light-background Medusa UI components. This is **expected and accepted for Phase 1** — deferred to a future "Medusa UI dark mode" task.

## Deviations from Plan

None — plan executed exactly as written.

## Known Stubs

None — this plan defines CSS utilities and Tailwind config only. No UI rendering or data sources.

## Threat Flags

No new threat surface introduced. T-01-03 (dark class activating Tailwind dark: variants on Medusa UI) is a known documented risk, accepted and deferred per plan threat model.

## Self-Check: PASSED

- [x] `storefront/src/app/layout.tsx` — exists, `data-mode=dark className=dark` confirmed
- [x] `storefront/src/styles/globals.css` — exists, `.text-glow-cyan`, `.crt-scanlines`, `@keyframes scandown`, `prefers-reduced-motion` confirmed
- [x] `storefront/tailwind.config.js` — exists, `glitch-burst-cyan`, `glitch-burst-pink` keyframes and animation entries confirmed, `node -e "require('./tailwind.config.js')"` → OK
- [x] Task 1 commit `e694ae7` — confirmed in storefront git log
- [x] Task 2 commit `d8c3130` — confirmed in storefront git log
