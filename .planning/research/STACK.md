# Animation Stack Research: WDIS Ecommerce Storefront

**Project:** WDIS — dark brutalist-futurist streetwear storefront
**Researched:** 2026-04-12
**Sources:** Official docs (motion.dev, gsap.com, MDN, developer.chrome.com) fetched live
**Prior version:** Supersedes the training-data-only draft written before web access was available

---

## Project Constraints (from codebase inspection)

| Factor | Value | Implication |
|--------|-------|-------------|
| Next.js | 15.x (Turbopack dev) | App Router, Server Components by default |
| React | 19.x | `useEffect` runs twice in Strict Mode dev |
| Strict Mode | `reactStrictMode: true` in next.config.js | Animation lib must handle double-invocation cleanly |
| Tailwind | v3 | Keyframe animations already defined in config — extend, don't replace |
| Hero component | Plain Server Component today | Must be converted to `"use client"` to animate |
| Existing keyframes | fade-in-right, fade-in-top, slide-in, ring | Foundation in place |
| Package manager | Yarn | Install commands use `yarn add` |

---

## 1. Library Comparison

### Option A: Motion (`motion` package, formerly Framer Motion)

**Status:** Framer Motion rebranded to Motion and is maintained as the `motion` npm package.
The import path is `"motion/react"` for React usage. Latest confirmed version: **12.37.0**
(March 2026). The library is actively maintained with a release cycle of multiple versions
per month.

**Confidence: HIGH** — verified against motion.dev changelog and official docs.

| Criterion | Assessment |
|-----------|------------|
| Bundle size | Full import ~50+ KB gzip. **Tree-shaken typical use: ~30 KB gzip.** `m` component (slim) + `LazyMotion`: 4.6 KB base + 15 KB `domAnimation` features = ~20 KB gzip. `useAnimate` mini: 2.3 KB |
| React 19 support | Supported. Library is actively maintained and releases regularly track React updates |
| Next.js 15 App Router | Works — all animated components require `"use client"`. Server Components are supported for static initial state rendering via `import * as motion from "motion/react-client"` |
| Strict Mode (double effect) | Safe. Motion explicitly handles React 18/19 double-invocation. Animations do not double-play |
| Glitch/CRT effects | Not built-in. CSS keyframes author the visuals; Motion orchestrates timing and sequencing |
| Parallax scroll | `useScroll` + `useTransform` — first-class, hardware-accelerated via ScrollTimeline API. MotionValues bypass React re-render cycle entirely |
| Scroll reveals | `whileInView` prop + `useInView` hook (0.6 KB). Declarative, zero IntersectionObserver boilerplate |
| Intro sequencing | `variants` + `staggerChildren` + `AnimatePresence` — clean API for glitch → scanline removal → parallax handoff |
| DX | Best-in-class for React developers. TypeScript-native, declarative API matches React mental model |
| Gotcha | `AnimatePresence` requires keys on children. `"use client"` required on every animated component |

**Verified capabilities (from official docs):**

- `useScroll` returns `scrollYProgress` (0–1 normalized). Supports `target` ref for element-relative scroll tracking, not just window scroll.
- `useTransform` maps progress values to arbitrary output ranges. Runs on compositor via Web Animations API/ScrollTimeline — no React re-renders during scroll.
- `useInView` is a standalone 0.6 KB hook, usable independent of the full library.
- `whileInView` with `viewport={{ once: true }}` fires once and holds state — correct for storefront product reveals.
- Server Components: initial animation state is reflected in SSR output. Animated state transitions are client-only.

**Strengths for this project:**
- `whileInView` eliminates all IntersectionObserver boilerplate for scroll reveals
- `useScroll` + `useTransform` parallax is ~10 lines vs rolling your own
- Intro sequence (glitch → CRT fade → parallax) maps naturally to `variants` orchestration
- CSS handles glitch/CRT visual implementation; Motion handles when and how they play

**Weaknesses:**
- Largest JS footprint of the options (but manageable with `m` + `LazyMotion` pattern)
- Every animated component is a Client Component boundary
- `AnimatePresence` key discipline required for route transitions

---

### Option B: GSAP + ScrollTrigger

**Licensing (verified 2026-04-12 at gsap.com/pricing):** GSAP is now **100% free for all
users**, including commercial use, thanks to Webflow's support. All plugins — including
ScrollTrigger, ScrollSmoother, SplitText, ScrambleText, DrawSVG, MorphSVG — are free.
There is no longer a paid tier.

**Confidence: HIGH** — verified directly on gsap.com pricing page.

**Current version:** 3.14.2 (confirmed on gsap.com installation docs).

| Criterion | Assessment |
|-----------|------------|
| Bundle size | Core ~27 KB gzip. +ScrollTrigger ~10 KB. Realistic minimum for this use case: **~37 KB gzip** |
| React 19 support | Framework-agnostic. Requires explicit integration via `@gsap/react` package and `useGSAP()` hook |
| Next.js 15 App Router | Requires `"use client"` + `useGSAP()` hook. The hook uses `useIsomorphicLayoutEffect` for SSR safety. **Explicit note in GSAP docs: "drop a 'use client' at the top of your file for useGSAP() to work"** |
| Strict Mode (double effect) | **Known pain point.** Double-invocation in development causes duplicate animation timelines. `useGSAP()` handles cleanup via `gsap.context().revert()` automatically — but only if you use the hook correctly |
| Glitch effects | Timeline API sequences glitch steps precisely. `ScrambleText` plugin is free and built for this. Alternatively: drive CSS class additions via timeline callbacks |
| Parallax scroll | ScrollTrigger `scrub` option — frame-perfect, smooth lag control. Considered the gold standard for parallax |
| Scroll reveals | `ScrollTrigger` `onEnter`/`onLeave` callbacks — powerful but more verbose than `whileInView` |
| Intro sequencing | GSAP `timeline()` is the strongest option here. Relative position (`"+=0.2"`, `"<"`, `">"`) makes complex sequences maintainable |
| DX | Imperative API. More explicit, more powerful, more verbose. Fights React's declarative model |
| Gotcha | `ScrollTrigger.refresh()` must be called after Next.js navigation events or scroll positions become stale |

**Verified capabilities (from official docs):**

- `useGSAP()` hook auto-cleans animations on unmount and handles React Strict Mode double-invocation correctly.
- `scrub: 0.5` creates smoothed scroll-linked animations — the numeric value is the lag in seconds for the animation to "catch up" to scroll position.
- All plugins including SplitText and ScrambleText are confirmed free as of current pricing page.
- Installation: `npm install gsap` and `npm install @gsap/react`.

**Strengths for this project:**
- GSAP `timeline()` is the best tool for a precise multi-step intro sequence (glitch → scanlines → parallax handoff)
- ScrollTrigger `scrub` parallax is smoother than JS-driven alternatives in perceived smoothness
- `ScrambleText` (now free) can drive glitch text character scrambling without custom keyframes
- Most mature and battle-tested animation platform available

**Weaknesses:**
- `reactStrictMode: true` is active — requires disciplined `useGSAP()` usage or development animations will behave incorrectly
- Requires `ScrollTrigger.refresh()` integration with Next.js `usePathname`/router — boilerplate needed
- Imperative ref-based style creates friction when animating many elements across a React component tree
- Adds a secondary animation mental model alongside any existing CSS animations

---

### Option C: CSS-Only (Tailwind keyframes + custom CSS)

The project already has fade-in-right, fade-in-top, slide-in, ring keyframes in `tailwind.config.js`.

| Criterion | Assessment |
|-----------|------------|
| Bundle size | 0 KB JS. Adds ~2–5 KB to Tailwind CSS output |
| React 19 / Next.js 15 | Zero compatibility concerns. Works in Server Components |
| Glitch effects | **Fully achievable.** `clip-path` keyframes on `::before`/`::after` pseudo-elements is the standard production approach (confirmed via CSS-Tricks research) |
| CRT scanlines | **Fully achievable.** `repeating-linear-gradient` pseudo-element with optional `opacity` flicker keyframe |
| Parallax scroll | Not achievable with pure CSS alone |
| Scroll reveals | Requires JS (IntersectionObserver) to add CSS classes — cannot trigger on scroll entry with CSS alone |
| Intro sequence control | Very limited. `animation-delay` chaining works for fixed sequences but has no runtime control |

**CRT pattern (confirmed via research):**
```css
.crt-overlay::after {
  background: repeating-linear-gradient(
    0deg,
    transparent,
    transparent 2px,
    rgba(0, 0, 0, 0.15) 2px,
    rgba(0, 0, 0, 0.15) 4px
  );
  pointer-events: none;
  position: fixed;
  inset: 0;
}
```

**Glitch pattern (confirmed via CSS-Tricks):**
- Base text + `::before` + `::after` pseudo-elements with `data-text` clone
- Two independent `clip-path` + `transform: translate` keyframe cycles at different durations (e.g., 2s vs 3s) for organic variation
- `clip-path: inset(X% 0 Y% 0)` — modern replacement for deprecated `clip` property
- Left/right clip values stay constant; top/bottom shift randomly across keyframe steps

**Verdict for CSS-only:** Viable for the glitch visual and CRT overlay, but cannot fulfill the parallax or scroll-reveal requirements without JS. Use as the visual implementation layer, not the orchestration layer.

---

### Option D: CSS Scroll-Driven Animations (native browser API)

Browser-native `animation-timeline: scroll()` and `animation-timeline: view()`.

**Browser support (verified via MDN + developer.chrome.com):**
- Chrome 115+: Full support
- Edge 115+: Full support
- Safari 26+: Support added (very recent)
- Firefox: Behind a flag — **not production-ready**

**Confidence: MEDIUM** — Safari 26 support is very recent; older Safari devices will not support it.

| Criterion | Assessment |
|-----------|------------|
| Parallax | Possible via `scroll()` timeline. Limited easing. No scrubbing lag control |
| Scroll reveals | Possible via `view()` timeline — "fade-in as element enters viewport" is the core use case |
| Bundle size | 0 KB |
| Browser risk | Firefox behind flag = cannot rely on for production ecommerce |

**Verdict:** Not production-safe as primary scroll animation tool for an ecommerce storefront that must work across all browsers. Use as progressive enhancement on top of the JS solution, or wait until Firefox ships by default (likely H1 2026 at earliest based on current trajectory).

---

## 2. Recommendation: Motion (`motion` package) — Hybrid with CSS

**Install:**
```bash
yarn add motion
```

**Rationale:**

The three animation requirements map directly to Motion's strongest APIs:

| Requirement | Motion API | Confidence |
|-------------|------------|------------|
| Hero intro sequence | `variants` + `AnimatePresence` + `useAnimate` for imperative control | HIGH |
| Parallax scroll | `useScroll` + `useTransform` (compositor-threaded, no re-renders) | HIGH |
| Scroll-triggered reveals | `whileInView` + `viewport={{ once: true }}` | HIGH |
| Glitch text visual | CSS `clip-path` keyframes in Tailwind — Motion triggers the class | HIGH |
| CRT overlay visual | CSS `repeating-linear-gradient` pseudo-element — Motion fades it out | HIGH |

**Why not GSAP:**

GSAP is the superior tool for complex cinematic sequences and has better parallax smoothing
via `scrub`. But the tradeoffs for this project tip against it:

1. `reactStrictMode: true` is active. GSAP's Strict Mode behavior requires disciplined `useGSAP()` usage throughout. One missed cleanup causes ghost animations in development — a real productivity tax.
2. The glitch/CRT intro is a CSS effect, not a JS-driven one. GSAP's strength is JS-driven DOM manipulation. Motion's strength is orchestrating when CSS states change. Motion wins for this specific split.
3. `ScrollTrigger.refresh()` + Next.js router integration is boilerplate that must be maintained. Motion's `useScroll` with a `target` ref does not require refresh logic.
4. The declarative `whileInView` pattern scales better across many product cards and gallery items than ScrollTrigger's imperative approach.

**Why not CSS-only:**

The parallax and scroll-reveal requirements need JS. CSS-only is not viable as the sole solution.

**The winning pattern is a hybrid:**
- **Motion** handles orchestration, timing, parallax math, scroll reveal state
- **Tailwind CSS keyframes** handle the visual glitch and CRT effects
- **No JS touches** the scanline gradient or glitch clip-path during animation — those are pure CSS, triggered by Motion adding/removing classes or animating `opacity`

---

## 3. Specific Effect Implementation Guidance

### Glitch Text Effect

**Recommendation: CSS clip-path keyframes, triggered by Motion variant state change.**
**Confidence: HIGH** — verified via CSS-Tricks documentation and MDN.

The production pattern:

```css
/* tailwind.config.js — extend keyframes */
"glitch-clip-1": {
  "0%, 100%": { clipPath: "inset(40% 0 61% 0)", transform: "translate(-2px, -2px)" },
  "20%":       { clipPath: "inset(92% 0 1% 0)",  transform: "translate(1px, 2px)"   },
  "40%":       { clipPath: "inset(43% 0 1% 0)",  transform: "translate(-1px, 1px)"  },
  "60%":       { clipPath: "inset(25% 0 58% 0)", transform: "translate(3px, 0px)"   },
  "80%":       { clipPath: "inset(54% 0 7% 0)",  transform: "translate(-3px, -1px)" },
},
"glitch-clip-2": {
  /* Offset timing variant for the second pseudo-element */
  "0%, 100%": { clipPath: "inset(10% 0 80% 0)", transform: "translate(2px, 1px)"   },
  "25%":       { clipPath: "inset(60% 0 5% 0)",  transform: "translate(-2px, -1px)" },
  "50%":       { clipPath: "inset(30% 0 45% 0)", transform: "translate(1px, 3px)"   },
  "75%":       { clipPath: "inset(70% 0 10% 0)", transform: "translate(-1px, -2px)" },
},
```

Structure:
```tsx
<span
  data-text="YOUR TEXT"
  className={cn(
    "relative",
    isGlitching && "before:content-[attr(data-text)] after:content-[attr(data-text)]",
    isGlitching && "before:animate-glitch-clip-1 after:animate-glitch-clip-2",
    "before:absolute before:inset-0 before:text-[#51D6FF]",
    "after:absolute after:inset-0 after:text-[#EC69D4]"
  )}
>
  YOUR TEXT
</span>
```

Motion's `onAnimationComplete` callback or a `useEffect` watching a `variants` state toggles `isGlitching` on and off.

**Do NOT use:**
- SVG `feTurbulence`/`feDisplacementMap` — CPU-heavy, triggers paint invalidation, overkill for text
- `canvas` — only warranted for generative procedural effects
- `TextPlugin`/`ScrambleText` (GSAP) — these are character scrambling, not clip-path glitch. Different aesthetic.

---

### CRT Scanline Overlay

**Recommendation: Pure CSS `::after` pseudo-element. Motion animates its opacity for removal.**
**Confidence: HIGH**

```tsx
// CRTOverlay.tsx — "use client"
import { motion } from "motion/react"

export function CRTOverlay({ active }: { active: boolean }) {
  return (
    <motion.div
      className="pointer-events-none fixed inset-0 z-50"
      style={{
        backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.12) 2px, rgba(0,0,0,0.12) 4px)",
      }}
      animate={{ opacity: active ? 1 : 0 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
    />
  )
}
```

The scanline gradient is authored in CSS (no JS cost during animation). Motion only
animates the `opacity` prop during removal — this is a single compositor-thread operation.

Optional flicker: add a Tailwind keyframe animating `opacity` between 0.92 and 1.0 at 0.15s
intervals on the overlay div, running during the `active` state, removed when `active` is false.

---

### Parallax Scroll (Hero Section)

**Recommendation: Motion `useScroll` with `target` ref + `useTransform`.**
**Confidence: HIGH** — verified directly in motion.dev scroll documentation.

```tsx
"use client"
import { useRef } from "react"
import { motion, useScroll, useTransform } from "motion/react"

export function ParallaxHero() {
  const containerRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  })
  const backgroundY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"])
  const foregroundY  = useTransform(scrollYProgress, [0, 1], ["0%", "10%"])

  return (
    <div ref={containerRef} className="relative h-screen overflow-hidden">
      {/* Background layer — moves faster */}
      <motion.div style={{ y: backgroundY }} className="absolute inset-0 -top-[15%]">
        {/* background image / glow blobs */}
      </motion.div>
      {/* Foreground content — moves slower */}
      <motion.div style={{ y: foregroundY }} className="relative z-10 flex h-full items-center">
        {/* hero text */}
      </motion.div>
    </div>
  )
}
```

`useScroll` with `target` tracks scroll progress relative to the hero element itself
(0 when hero top is at viewport top, 1 when hero top reaches viewport bottom). This is
the correct scope for a hero section — it stops animating once the hero is off screen.

`useTransform` with `MotionValue` runs entirely on the compositor thread. **No React
re-renders occur during scroll.** This is the correct performance path for LCP-sensitive pages.

**Do not use `useState` + scroll event listeners for parallax** — that triggers re-renders
on every scroll frame and will cause visible jank.

---

### Scroll-Triggered Reveals

**Recommendation: Motion `whileInView` prop with `viewport={{ once: true }}`.**
**Confidence: HIGH** — verified in motion.dev useInView documentation.

```tsx
"use client"
import { motion } from "motion/react"

// Reusable reveal wrapper — wrap any element
export function Reveal({
  children,
  delay = 0,
  direction = "up",
}: {
  children: React.ReactNode
  delay?: number
  direction?: "up" | "left" | "right"
}) {
  const variants = {
    hidden: {
      opacity: 0,
      y: direction === "up" ? 24 : 0,
      x: direction === "left" ? -24 : direction === "right" ? 24 : 0,
    },
    visible: { opacity: 1, y: 0, x: 0 },
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      variants={variants}
    >
      {children}
    </motion.div>
  )
}
```

Key options:
- `once: true` — fires once, holds state. Product cards stay revealed when scrolling back up.
- `margin: "-80px"` — triggers 80px before element enters viewport so animation completes as user's eye reaches it.
- `useInView` hook (0.6 KB) is available as a standalone alternative if you need programmatic access to the in-view state without rendering a wrapper element.

---

## 4. Next.js 15 App Router Constraints

**Confidence: HIGH** — verified in motion.dev documentation and GSAP React docs.

| Constraint | Detail |
|------------|--------|
| All animated components require `"use client"` | Motion hooks (`useScroll`, `useTransform`, etc.) are client-only |
| Server Components can still render initial state | Motion components are "fully compatible with server-side rendering — initial state is reflected in server-generated output" |
| RSC import path | Use `import * as motion from "motion/react-client"` for React Server Components; use `"motion/react"` for standard client components |
| Keep `page.tsx` as Server Component | The homepage fetches collections + region data — keep it async. Push `"use client"` to leaf animation components only |
| `layout.tsx` stays Server | Never mark layout files as `"use client"` — they wrap server tree |
| Dynamic import pattern | Use `next/dynamic` with `ssr: false` for the hero animation sequence to exclude from server bundle and prevent hydration blocking |

**Recommended component boundary structure:**
```
app/[countryCode]/(main)/page.tsx               ← Server Component (async, fetches data)
  └─ modules/home/components/hero/
       index.tsx                                 ← "use client" — animation orchestrator
       HeroBackground.tsx                        ← "use client" — parallax layer
       GlitchTitle.tsx                           ← "use client" — glitch text + CRT
  └─ modules/home/components/featured-products/
       RevealWrapper.tsx                         ← "use client" — scroll reveal shell
       (inner product cards stay Server)
  └─ modules/home/components/gallery-preview/
       RevealWrapper.tsx                         ← "use client" — reuse same Reveal component
```

---

## 5. React 19 Strict Mode Gotchas

**Confidence: HIGH** — `reactStrictMode: true` confirmed in project config.

| Library | Strict Mode Behavior |
|---------|---------------------|
| Motion | Safe. Explicitly handles double-invocation. Production animations are unaffected |
| GSAP without `useGSAP()` | Broken — timelines created in raw `useEffect` double-fire in dev, leaving orphaned animations |
| GSAP with `useGSAP()` | Safe — hook wraps animations in `gsap.context()` and auto-calls `revert()` on cleanup |
| CSS animations | Unaffected — no JS effects involved |
| IntersectionObserver | Safe if observer is disconnected in cleanup. `useInView` from Motion handles this automatically |

**React 19 ref change:** Refs are now plain props (not a special case). Motion's ref forwarding is compatible. No action needed.

**React 19 and Motion:** As of Motion 12.37.0 (March 2026), the library is actively maintained and React 19 is supported. The `whileInView` fix for "client-side navigation" was shipped in a recent update (visible in changelog), directly addressing a Next.js App Router use case.

---

## 6. Bundle Size Analysis

**Confidence: MEDIUM** — figures from motion.dev documentation; verify with bundlephobia.com before build.

| Import | Gzip size | Use case |
|--------|-----------|----------|
| `motion/react` full | ~50+ KB | Avoid — tree-shake instead |
| `motion/react` tree-shaken (typical) | ~30 KB | Use `motion`, `useScroll`, `useTransform`, `whileInView` only |
| `m` + `LazyMotion` + `domAnimation` | ~20 KB | Best for ecommerce LCP; lazy-loads features |
| `useAnimate` mini | 2.3 KB | For simple imperative sequences |
| `useInView` only | 0.6 KB | If only scroll reveals are needed |
| GSAP core | ~27 KB | |
| GSAP + ScrollTrigger | ~37 KB | Realistic minimum for this use case |
| CSS-only | 0 KB JS | +2–5 KB CSS |

**LCP performance strategy (from PROJECT.md constraint: "hero glitch runs after initial paint"):**

1. The static hero (black background, neon glow blobs, text layout) renders as Server Component output — no JS needed for first paint.
2. The animation layer is loaded with `next/dynamic({ ssr: false })` — excluded from server bundle entirely.
3. Glitch and CRT animations fire as enhancement after hydration completes — they layer on top of already-visible static content.
4. `useScroll` / `useTransform` MotionValues run on compositor thread — no scroll handler overhead on LCP path.

This strategy keeps LCP unaffected by animation JS loading time.

**Ecommerce JS budget context:**
The Medusa storefront ships Stripe (~60 KB gzip), Radix UI (~15 KB), and other dependencies.
Adding Motion at ~20–30 KB (tree-shaken) keeps total third-party JS well under 200 KB — acceptable for a storefront.

---

## 7. Final Recommendation Summary

```
Primary animation library:   motion      (yarn add motion)
Parallax:                    motion useScroll + useTransform
Scroll reveals:              motion whileInView
Intro sequencing:            motion variants + AnimatePresence + useAnimate
Glitch text visual:          Tailwind CSS clip-path keyframes (::before/::after pattern)
CRT overlay visual:          CSS repeating-linear-gradient pseudo-element
CRT/glitch timing:           motion animates opacity of overlay, sets class for glitch state
```

**What NOT to install:**
- `framer-motion` — superseded by `motion`; same team, new package name
- `react-spring` — powerful but redundant given Motion; adds a second mental model
- `aos` (Animate on Scroll) — jQuery-era, not maintained, incompatible with React 19
- `lottie-react` — only warranted if design produces Lottie files; no indication here
- `three.js` / React Three Fiber — severe overkill for text glitch and 2D parallax

---

## 8. Open Questions to Verify Before Implementing

1. **`@medusajs/ui` version conflict:** The `@medusajs/ui` package may internally depend on `framer-motion`. Run `yarn why framer-motion` after installing `motion` to check for duplicate installs. If Medusa UI pins an older `framer-motion` version internally, a `resolutions` field in `package.json` may be needed.

2. **Turbopack + Motion HMR:** Turbopack is the dev server. Motion 12.x has generally been compatible, but if hot-module replacement of animated components produces stale animation state during development, use `next dev` (webpack) as a fallback for animation-heavy work.

3. **Firefox CSS Scroll-Driven Animations:** `animation-timeline: scroll()` is behind a flag in Firefox. Do not use as primary scroll solution. Use Motion's JS-based `useScroll` instead. Revisit when Firefox ships CSSD by default.

4. **Safari 26 CSSD:** Safari added scroll-driven animation support in version 26, but this is very recent. Older Safari users will not have it. Motion's `useScroll` is the safer cross-browser choice.

---

*Confidence: Stack recommendation HIGH | Effect implementation HIGH (verified via official docs) | Bundle estimates MEDIUM (verify against current npm) | React 19 / Strict Mode notes HIGH | Open questions flagged as LOW until verified in project context*
