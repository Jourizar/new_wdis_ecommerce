# Phase 1: Visual System + Homepage — Research

**Researched:** 2026-04-12
**Domain:** Next.js 15 App Router / Tailwind v3 / Motion animation / CSS brutalist-futurist UI
**Confidence:** HIGH — all findings verified against live codebase inspection

---

## Summary

Phase 1 transforms an existing dark-but-neutral Medusa storefront into a visceral brutalist-futurist
experience. The codebase already has many of the right foundations: brand colors defined in
`tailwind.config.js`, `font-display` (Syne) and `font-sans` (Space Grotesk) wired as CSS vars, and
a hero component at `storefront/src/modules/home/components/hero/index.tsx`. What it lacks is the
glitch animation system, CRT overlay, scroll-triggered reveals, parallax, and the brutalist nav/card
treatment.

The Tailwind version is confirmed v3 (NOT v4). This is the single most important constraint for
the entire phase: `text-shadow` utilities do NOT exist in Tailwind v3. All neon glow effects must
be implemented via inline `style` props or a custom `@layer utilities` block in `globals.css`. The
`@medusajs/ui-preset` is also loaded as a Tailwind preset, which means the `@medusajs/ui` component
library styles must not be broken — its light-mode defaults will need to be overridden carefully.

The `motion` package (formerly Framer Motion) is the confirmed animation choice per prior research.
It is not yet installed. Install with `yarn add motion` from the `storefront/` directory.

**Primary recommendation:** Implement all visual effects in `globals.css` + `tailwind.config.js`
keyframe extensions; use `motion` for parallax, scroll reveals, and CRT fade-out timing only; keep
`page.tsx` and `Nav` as Server Components, pushing `"use client"` only to leaf animation components.

---

## Confirmed Stack (from codebase inspection)

| Item | Confirmed Value | Source |
|------|----------------|--------|
| Next.js | 15.3.9 | `storefront/package.json` |
| React | 19.0.5 | `storefront/package.json` |
| Tailwind CSS | **v3** (`^3.0.23`) | `storefront/package.json` [VERIFIED] |
| Package manager | **yarn@4.12.0** | `storefront/package.json` |
| Animation library | **Not installed** — needs `yarn add motion` | `storefront/package.json` |
| `@medusajs/ui` | `latest` (loaded via preset) | `storefront/tailwind.config.js` |
| `tailwindcss-radix` | `^2.8.0` | `storefront/package.json` |
| Fonts | Space Grotesk (`--font-sans`), Syne (`--font-display`) | `storefront/src/app/layout.tsx` |
| `darkMode` | `"class"` | `storefront/tailwind.config.js` |
| Brand colors | Already defined: `brand-cyan`, `brand-pink`, `brand-cream`, `brand-black`, `brand-purple` | `storefront/tailwind.config.js` |

---

## Critical Finding: Tailwind v3, NOT v4

**[VERIFIED: storefront/package.json]**

`tailwindcss: "^3.0.23"` — This is Tailwind v3.

The prior FEATURES.md research documented Tailwind v4 APIs including `text-shadow-*` utilities,
`@theme` blocks, and built-in neon glow helpers. **None of these exist in Tailwind v3.**

### What this means for each requirement:

| Requirement | v4 approach (WRONG) | v3 approach (CORRECT) |
|-------------|--------------------|-----------------------|
| VIS-04 text-shadow neon glow | `text-shadow-[...]` utility class | `style={{ textShadow: "..." }}` inline OR `@layer utilities` in globals.css |
| VIS-04 box-shadow glow | `shadow-[...]` arbitrary | `shadow-[...]` arbitrary — works same in v3 |
| Glitch keyframes | `@theme` block | `keyframes` block in `tailwind.config.js theme.extend` |
| CRT scanline CSS | Same in both | Same in both |

### Neon glow implementation for Tailwind v3:

**Option A — globals.css custom utilities (recommended for reuse):**
```css
/* storefront/src/styles/globals.css — add to @layer utilities */
@layer utilities {
  .text-glow-cyan {
    text-shadow: 0 0 10px #51D6FF, 0 0 30px #51D6FF, 0 0 60px #51D6FF80;
  }
  .text-glow-pink {
    text-shadow: 0 0 10px #EC69D4, 0 0 30px #EC69D4, 0 0 60px #EC69D480;
  }
  .text-glow-cream {
    text-shadow: 0 0 20px #EEEFC540, 0 0 60px #EEEFC520;
  }
}
```

**Option B — inline style prop (for one-offs):**
```tsx
<h1 style={{ textShadow: "0 0 20px #51D6FF, 0 0 40px #51D6FF80" }}>
```

Box-shadow glow with arbitrary values works identically in v3:
```html
<div class="shadow-[0_0_15px_#51D6FF,0_0_30px_#51D6FF40]">
```

---

## Requirement-by-Requirement Implementation Map

### VIS-01: Dark Base + Neon Palette

**Files to change:**
1. `storefront/src/app/layout.tsx` — change `data-mode="light"` to `data-mode="dark"` on `<html>` and add `class="dark"` (required for `darkMode: "class"` to activate)
2. `storefront/src/styles/globals.css` — add base body styles: `bg-black text-brand-cream`
3. `storefront/tailwind.config.js` — brand colors already defined, no new tokens needed

**Current state of `layout.tsx`:**
```tsx
// line 25 — needs both attributes changed:
<html lang="en" data-mode="light">
// Change to:
<html lang="en" data-mode="dark" className="dark">
```

**`@medusajs/ui` conflict risk:** `@medusajs/ui-preset` injects light-mode colors as CSS variables
(e.g., `--fg-base`, `--bg-base`). Switching to dark mode via `class="dark"` activates Tailwind's
dark-mode variant but the `@medusajs/ui` CSS variables may not automatically switch. UI library
components (buttons, text, inputs in checkout/account) that rely on `text-ui-fg-base` and
`bg-ui-base` will need manual override classes or CSS variable resets for dark mode.

**Mitigation:** Scope the dark override to non-UI-library pages for Phase 1. The homepage hero and
product rail are custom components — style them directly with brand tokens (`text-brand-cream`,
`bg-brand-black`). Defer `@medusajs/ui` dark theme override to a future phase.

---

### VIS-02 + VIS-03: Brutalist Nav + Syne Display Type

**File to change:** `storefront/src/modules/layout/templates/nav/index.tsx`

**Current structure:**
- Server Component (async) — KEEP as Server Component
- Uses `SideMenu` (hamburger → Popover), centered `WDIS` logo, `CartButton` on right
- Has `bg-brand-black` and `border-brand-purple` already — close to the target

**Brutalist changes needed:**
1. Replace the hamburger + popover pattern with inline nav links (or restructure SideMenu)
2. Add thick exposed bottom border: change `border-brand-purple` → `border-brand-cyan border-b-[3px]`
3. Change layout from flex → grid with explicit column tracks
4. Add `font-display font-extrabold` to logo link
5. Add vertical rule separators (`border-r-[3px] border-brand-cyan`) between nav items
6. Add neon glow to logo on hover

**Decision point for planner:** `SideMenu` is currently the primary nav on mobile (hamburger
popover). For the brutalist treatment, there are two options:
- Replace `SideMenu` with a full-width grid nav (desktop only, SideMenu stays for mobile)
- Replace `SideMenu` entirely with a new brutalist inline nav that works at all sizes

The `SideMenu` component is at `storefront/src/modules/layout/components/side-menu/index.tsx` and
is a `"use client"` component (uses HeadlessUI `Popover`). It can be kept for mobile and hidden
at desktop breakpoint while a new inline nav row handles `small:` and above.

---

### VIS-04: Neon Glow

**Implementation:** Custom utilities in `globals.css` (see VIS-01 section above).

**Where applied:**
- Hero h1: `text-glow-cream` (subtle cream bloom on the main text)
- Hero headline accents / glitch layers: `text-glow-cyan`, `text-glow-pink` (on pseudo-elements)
- Nav logo hover: inline `style` or `text-glow-cyan` utility
- Product card border hover: `shadow-[0_0_20px_#51D6FF30]` → `hover:shadow-[0_0_20px_#51D6FF]`
- CTA buttons: `shadow-[0_0_0px_#EC69D400] hover:shadow-[0_0_20px_#EC69D4,0_0_40px_#EC69D480]`

**Note:** Start with zero-opacity shadow on buttons so CSS can interpolate the transition properly.

---

### VIS-05 + HERO-03: CRT Scanline Overlay

**Approach:** Pure CSS `::before` pseudo-element. Hero-only, NOT global layout.

**Why hero-only:** Applying CRT globally (in `layout.tsx`) would overlay checkout, account, and
cart pages — bad for usability. The overlay belongs on the hero section component only.

**Implementation in `globals.css`:**
```css
@layer utilities {
  /* Static scanline grid */
  .crt-scanlines {
    position: relative;
  }
  .crt-scanlines::before {
    content: "";
    position: absolute;
    inset: 0;
    background: repeating-linear-gradient(
      0deg,
      rgba(0, 0, 0, 0.18) 0px,
      rgba(0, 0, 0, 0.18) 1px,
      transparent 1px,
      transparent 3px
    );
    pointer-events: none;
    z-index: 20;
    mix-blend-mode: multiply;
  }

  /* Animated scan pass — single beam moving down */
  .crt-scan-pass::after {
    content: "";
    position: absolute;
    inset: 0;
    background: linear-gradient(
      0deg,
      transparent 0%,
      rgba(81, 214, 255, 0.04) 50%,
      transparent 100%
    );
    background-size: 100% 200px;
    animation: scandown 4s linear infinite;
    pointer-events: none;
    z-index: 21;
  }

  @keyframes scandown {
    0%   { background-position: 0 0; }
    100% { background-position: 0 100%; }
  }
}
```

**HERO-01 compliance:** The scanline is an overlay (`position: absolute; pointer-events: none`),
layered on top of already-visible content. The hero h1 renders at `opacity: 1` in the initial
HTML — the scanline does not hide it. The `z-index: 20` on the scanline is above content but the
text itself can be at `z-index: 10` (already is, per current hero code) or above `z-index: 30`.

**Motion integration for HERO-03:** A `CRTFade` client component wraps the hero and fades the
scanline from `opacity: 1` → `opacity: 0` over ~2s after mount, using `motion/react` `animate`.
This is the CRT intro "pass" that clears after load.

---

### HERO-02: Glitch Text on Hero Headline

**Current hero h1:** Plain `<h1>` Server Component with `data-text` not present, no glitch.

**Required change:**
1. Hero component must become `"use client"` (or a new `GlitchTitle` client child)
2. Add `data-text` attribute to match text content
3. Add glitch keyframes to `tailwind.config.js`
4. Apply glitch CSS classes when `isGlitching` state is true

**Recommended component split (preserving LCP):**

```
storefront/src/modules/home/components/hero/
  index.tsx          ← stays Server Component — renders static shell with h1 at opacity:1
  GlitchTitle.tsx    ← NEW "use client" — receives text as prop, owns glitch state
  CRTFade.tsx        ← NEW "use client" — owns scanline fade-out after mount
```

The static h1 in `index.tsx` renders at full visibility for LCP. `GlitchTitle` is dynamically
imported with `next/dynamic({ ssr: false })` so the glitch JS does not block the server render.

**Glitch keyframes to add to `tailwind.config.js`:**
```js
// In theme.extend.keyframes:
"glitch-cyan": {
  "0%":   { clipPath: "inset(20% 0 60% 0)", transform: "translateX(-3px)" },
  "25%":  { clipPath: "inset(60% 0 10% 0)", transform: "translateX(3px)" },
  "50%":  { clipPath: "inset(40% 0 30% 0)", transform: "translateX(-2px)" },
  "75%":  { clipPath: "inset(80% 0 5%  0)", transform: "translateX(4px)" },
  "100%": { clipPath: "inset(20% 0 60% 0)", transform: "translateX(-3px)" },
},
"glitch-pink": {
  "0%":   { clipPath: "inset(50% 0 30% 0)", transform: "translateX(2px)" },
  "25%":  { clipPath: "inset(10% 0 70% 0)", transform: "translateX(-4px)" },
  "50%":  { clipPath: "inset(70% 0 10% 0)", transform: "translateX(3px)" },
  "75%":  { clipPath: "inset(30% 0 50% 0)", transform: "translateX(-2px)" },
  "100%": { clipPath: "inset(50% 0 30% 0)", transform: "translateX(2px)" },
},
// Intermittent burst — stable 90% of the time
"glitch-burst-cyan": {
  "0%, 89%, 100%": { clipPath: "inset(0 0 0 0)", transform: "translateX(0)" },
  "90%": { clipPath: "inset(10% 0 80% 0)", transform: "translateX(-4px)" },
  "92%": { clipPath: "inset(70% 0 5%  0)", transform: "translateX(3px)" },
  "94%": { clipPath: "inset(30% 0 60% 0)", transform: "translateX(-2px)" },
  "96%": { clipPath: "inset(0 0 0 0)", transform: "translateX(0)" },
},
"glitch-burst-pink": {
  "0%, 91%, 100%": { clipPath: "inset(0 0 0 0)", transform: "translateX(0)" },
  "92%": { clipPath: "inset(60% 0 20% 0)", transform: "translateX(3px)" },
  "94%": { clipPath: "inset(20% 0 65% 0)", transform: "translateX(-3px)" },
  "96%": { clipPath: "inset(0 0 0 0)", transform: "translateX(0)" },
},
```

```js
// In theme.extend.animation:
"glitch-cyan": "glitch-cyan 0.4s steps(4) infinite",
"glitch-pink": "glitch-pink 0.3s steps(3) infinite",
"glitch-burst-cyan": "glitch-burst-cyan 5s steps(1) infinite",
"glitch-burst-pink": "glitch-burst-pink 5s steps(1) 0.15s infinite",
```

**Usage pattern for `GlitchTitle`:**
```tsx
// "use client"
// The ::before and ::after are driven by Tailwind classes toggled on mount
<span
  className={cn(
    "relative font-display font-black uppercase leading-none text-brand-cream",
    "text-[clamp(4rem,14vw,10rem)]",
    // pseudo-elements — always present in DOM for LCP, animation class toggled
    "before:content-[attr(data-text)] before:absolute before:inset-0 before:text-brand-cyan",
    "after:content-[attr(data-text)]  after:absolute  after:inset-0  after:text-brand-pink",
    isGlitching && "before:animate-glitch-burst-cyan after:animate-glitch-burst-pink",
  )}
  data-text="WDIS"
>
  WDIS
</span>
```

`steps()` timing is mandatory — without it CSS interpolates smoothly and produces blur, not glitch.
[VERIFIED: MDN @keyframes + steps() docs, confirmed in FEATURES.md research]

---

### HERO-04: Parallax Scroll

**Install:** `yarn add motion` from `storefront/` directory. [VERIFIED: STACK.md research]

**Component:** New `"use client"` component `HeroParallax.tsx` wrapping the hero background layers.

```tsx
// storefront/src/modules/home/components/hero/HeroParallax.tsx
"use client"
import { useRef } from "react"
import { motion, useScroll, useTransform } from "motion/react"

export function HeroParallax({ children }: { children: React.ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  })
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"])
  const fgY = useTransform(scrollYProgress, [0, 1], ["0%", "10%"])

  return (
    <div ref={containerRef} className="relative h-[75vh] overflow-hidden">
      {/* Background glow blobs — parallax faster */}
      <motion.div style={{ y: bgY }} className="absolute inset-0 -top-[15%] pointer-events-none">
        {/* glow blob content */}
      </motion.div>
      {/* Foreground text — parallax slower */}
      <motion.div style={{ y: fgY }} className="relative z-10 h-full flex flex-col justify-center items-center text-center">
        {children}
      </motion.div>
    </div>
  )
}
```

`useTransform` with `MotionValue` runs on the compositor thread — zero React re-renders during
scroll. Do NOT use `useState` + scroll event listener pattern.
[VERIFIED: motion.dev scroll docs, confirmed in STACK.md]

---

### SCRL-01: Product Grid Scroll-Triggered Reveals

**Current structure:** `ProductRail` (Server Component) renders a `<ul>` grid of `ProductPreview`
(Server Component) items. Neither is animated.

**Required change:** Wrap each `<li>` in a `Reveal` client component that applies `whileInView`.

**Pattern:**
```tsx
// storefront/src/modules/common/components/reveal/index.tsx
"use client"
import { motion } from "motion/react"

export function Reveal({
  children,
  delay = 0,
}: {
  children: React.ReactNode
  delay?: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}
```

**Where to add:** `ProductRail` index.tsx — wrap each `<li>` in `<Reveal delay={index * 0.1}>`.
`ProductRail` is currently a Server Component; the `Reveal` wrapper is client, but `ProductPreview`
(the inner content) can stay Server. This is the correct RSC boundary — client shell, server
children.

---

### SCRL-02: Progressive Content Load on Scroll

**Current implementation:** All `FeaturedProducts` data is fetched at page render time (SSR). The
`ul` renders fully on the server with no lazy loading.

**Recommended approach for Phase 1:** Use `viewport={{ once: true }}` on reveals — products are
already in the DOM (SEO-friendly) but visually hidden until scrolled into view. This satisfies the
"progressive load" UX intent without changing data fetching.

**True lazy data fetch (optional enhancement):** If collections list is long, a client component
using Intersection Observer to trigger a server action that fetches the next collection can be
deferred. This is more complex and likely not required for initial homepage with 2-3 collections.

---

### SCRL-03: prefers-reduced-motion

**All animation must respect this.** Two implementation paths:

**Path A — Tailwind `motion-safe:` prefix (v3 supported):**
```html
<div class="motion-safe:animate-glitch-burst-cyan">
```

**Path B — Motion library built-in (preferred for JS animations):**
```tsx
// Motion checks prefers-reduced-motion automatically when using variants
// For manual override:
import { useReducedMotion } from "motion/react"

function AnimatedComponent() {
  const shouldReduceMotion = useReducedMotion()
  // skip animation setup if true
}
```

**Path C — CSS `@media` in globals.css:**
```css
@media (prefers-reduced-motion: reduce) {
  .glitch::before,
  .glitch::after {
    animation: none;
  }
  .crt-scan-pass::after {
    animation: none;
  }
}
```

All three paths should be used: Tailwind prefix on CSS-keyframe classes, `useReducedMotion` in
Motion components, and a blanket `@media` in globals.css as a safety net.

---

### VIS-06: Product Card Brutalist Double-Border

**Current `ProductPreview`:** Wraps everything in a `LocalizedClientLink` with a plain `<div>`.
No card border styling.

**Change needed:** Add border styling to `ProductPreview` OR wrap it in a styled container in
`ProductRail`.

**Pattern (offset-shadow double-border — no extra DOM elements):**
```html
<div class="relative border-[2px] border-brand-cyan/30
            shadow-[4px_4px_0px_#51D6FF]
            hover:border-brand-cyan
            hover:shadow-[4px_4px_0px_#51D6FF,0_0_20px_#51D6FF30]
            transition-all duration-150
            bg-brand-black">
```

The `shadow-[4px_4px_0px_#51D6FF]` creates the offset/drop shadow that mimics a second border
without requiring an outline. This is the brutalist card treatment. `bg-clip: padding-box` is
implied.

---

## File Change Summary (exact paths)

| File | What Changes | Requirement |
|------|-------------|-------------|
| `storefront/src/app/layout.tsx` | `data-mode="dark"`, add `className="dark"` to `<html>` | VIS-01 |
| `storefront/src/styles/globals.css` | Add `body { @apply bg-black text-brand-cream; }`, add `.text-glow-*` utilities, add `.crt-scanlines` + `.crt-scan-pass` CSS, add `@keyframes scandown`, add `@media prefers-reduced-motion` block | VIS-01, VIS-04, VIS-05, SCRL-03 |
| `storefront/tailwind.config.js` | Add `glitch-cyan`, `glitch-pink`, `glitch-burst-cyan`, `glitch-burst-pink` keyframes + animations | HERO-02 |
| `storefront/src/modules/layout/templates/nav/index.tsx` | Restructure to grid layout, thick borders, Syne font, brutalist cell separators | VIS-02, VIS-03 |
| `storefront/src/modules/layout/components/side-menu/index.tsx` | Style existing popover menu with dark/brutalist treatment (secondary to nav changes) | VIS-02 |
| `storefront/src/modules/home/components/hero/index.tsx` | Add `crt-scanlines crt-scan-pass` classes; split animated parts to child components | VIS-05, HERO-01 |
| `storefront/src/modules/home/components/hero/GlitchTitle.tsx` | NEW — "use client" glitch headline with data-text, isGlitching state | HERO-02 |
| `storefront/src/modules/home/components/hero/CRTFade.tsx` | NEW — "use client" Motion fade-out of scanline overlay after mount | HERO-03 |
| `storefront/src/modules/home/components/hero/HeroParallax.tsx` | NEW — "use client" useScroll + useTransform wrapper | HERO-04 |
| `storefront/src/modules/products/components/product-preview/index.tsx` | Add double-border card styles | VIS-06 |
| `storefront/src/modules/home/components/featured-products/product-rail/index.tsx` | Wrap `<li>` items in `<Reveal>` component; update section heading to Syne display | SCRL-01 |
| `storefront/src/modules/common/components/reveal/index.tsx` | NEW — reusable `whileInView` scroll reveal wrapper | SCRL-01 |

---

## Installation Command

```bash
# From storefront/ directory
yarn add motion
```

Motion (formerly Framer Motion) version 12.37.0 as of March 2026.
Import path: `"motion/react"` for client components.
[VERIFIED: STACK.md — confirmed yarn, confirmed motion package name and import path]

---

## Architecture Decisions

### Server Component Boundary Strategy

**Keep as Server Components (no change):**
- `storefront/src/app/layout.tsx`
- `storefront/src/app/[countryCode]/(main)/layout.tsx`
- `storefront/src/app/[countryCode]/(main)/page.tsx`
- `storefront/src/modules/layout/templates/nav/index.tsx` (stays async Server Component)
- `storefront/src/modules/home/components/hero/index.tsx` (shell stays Server)
- `storefront/src/modules/home/components/featured-products/index.tsx`
- `storefront/src/modules/home/components/featured-products/product-rail/index.tsx`
- `storefront/src/modules/products/components/product-preview/index.tsx`

**Must become or are already "use client":**
- `storefront/src/modules/layout/components/side-menu/index.tsx` (already "use client")
- `storefront/src/modules/home/components/hero/GlitchTitle.tsx` (new)
- `storefront/src/modules/home/components/hero/CRTFade.tsx` (new)
- `storefront/src/modules/home/components/hero/HeroParallax.tsx` (new)
- `storefront/src/modules/common/components/reveal/index.tsx` (new)

### LCP Protection Strategy (HERO-01)

The existing hero renders the h1 at `opacity: 1` with no initial hidden state — this is correct.
The glitch effect must be implemented as:
1. h1 text is visible immediately (static, in initial HTML)
2. `GlitchTitle.tsx` is loaded via `next/dynamic({ ssr: false })` — does NOT block server render
3. Pseudo-elements (`::before`/`::after`) that power the glitch are positioned absolutely over the
   already-visible text — they do not replace or hide the base text
4. Animation starts only after hydration (client-side) — the LCP candidate has already been painted

This matches the HERO-01 requirement: "LCP element at opacity:1 in initial HTML — glitch is
overlay not reveal."

### CRT Overlay: Hero-Only (Not Global)

Apply `.crt-scanlines .crt-scan-pass` classes to the hero `<section>` or its wrapper div only.
Do NOT place CRT styles in `layout.tsx` or the root body. This prevents the CRT aesthetic from
bleeding into checkout and account pages where it would harm usability.
[VERIFIED: PITFALLS.md — "Scanline only on hero, not PDP images"]

---

## Common Pitfalls for This Phase

### [CRITICAL] `@medusajs/ui-preset` Color Variable Conflicts

The `@medusajs/ui-preset` injects CSS custom properties for component colors. When switching the
body to `bg-black text-brand-cream`, Medusa UI components that use `text-ui-fg-base` and
`bg-ui-base` classes may remain light-colored. 

**Prevention:** For Phase 1, scope visual changes to custom components only. Do not override
`--fg-base` or `--bg-base` CSS variables until a dedicated "Medusa UI dark mode" task is scoped.

### [CRITICAL] Tailwind v3 — No Built-in text-shadow

Any code patterns from docs or AI suggestions referencing `text-shadow-[...]` as a Tailwind
utility class will silently produce no output in v3. Always use the `@layer utilities` custom
class approach or inline `style` prop.

### [HIGH] LCP Hero Hidden Before Paint

The hero h1 must never start at `opacity: 0` or with `clip-path` that hides it. The glitch
effect is purely additive (pseudo-elements layered over visible text). Verify with Lighthouse
that the hero h1 is the LCP candidate and its paint time is not delayed by animation JS loading.
[Source: PITFALLS.md HIGH-1]

### [HIGH] `will-change` Layer Explosion on Product Cards

Do NOT add `will-change: transform` as a permanent CSS class on product cards. Only add it
dynamically (as a JS class) immediately before the reveal animation fires, and remove it on
`animationend`. Motion's `whileInView` handles this correctly by default — do not add manual
`will-change` on top of it.
[Source: PITFALLS.md HIGH-4]

### [MEDIUM] Scroll Parallax — No Raw Scroll Event Listeners

Parallax must use `motion`'s `useScroll` + `useTransform` MotionValues. These run on the
compositor thread. Never implement parallax with `window.addEventListener('scroll', handler)` +
`useState` — it causes main thread re-renders on every scroll frame.
[Source: PITFALLS.md MED-1]

### [MEDIUM] Motion `AnimatePresence` Key Discipline

If any `AnimatePresence` wrappers are used for mount/unmount animations, all direct children
must have stable `key` props. Missing keys silently breaks exit animations.

### [LOW] `steps()` Required for Glitch

CSS keyframe glitch without `steps()` produces smooth interpolation (blur effect) instead of
discrete digital jumps. Always use `steps(N)` timing function on glitch keyframes.

---

## Answers to Key Questions

**Q1: What files need to change for the global dark theme?**
- `storefront/src/app/layout.tsx` — add `class="dark"` and change `data-mode="dark"` on `<html>`
- `storefront/src/styles/globals.css` — add `body { background-color: #000000; color: #EEEFC5; }`
- No Tailwind config changes needed — brand colors are already defined

**Q2: Where is the current nav component? What needs to change?**
- `storefront/src/modules/layout/templates/nav/index.tsx` — the main nav template (Server Component)
- `storefront/src/modules/layout/components/side-menu/index.tsx` — the hamburger popover (Client Component)
- Changes: grid layout replacing flex, `border-b-[3px] border-brand-cyan`, Syne font on logo, inline links with vertical rule separators at `small:` breakpoint

**Q3: Where is the homepage hero? What's its current structure?**
- `storefront/src/modules/home/components/hero/index.tsx`
- Currently: Server Component, 75vh height, bg-brand-black, glow blobs, centered h1 "WDIS", tagline, CTA link
- No animation. No glitch. No scanline. Plain Server Component — needs client children added.

**Q4: Where are product cards rendered? What component files?**
- Card rendering: `storefront/src/modules/products/components/product-preview/index.tsx` (Server Component)
- Grid that contains cards: `storefront/src/modules/home/components/featured-products/product-rail/index.tsx`
- Data fetch: `product-rail` calls `listProducts()`, maps to `<ProductPreview>` per item
- `Reveal` wrapper goes around each `<li>` in `product-rail/index.tsx`
- Brutalist border styling goes on the wrapper `<div>` inside `product-preview/index.tsx`

**Q5: How to install `motion` in the storefront?**
```bash
cd storefront && yarn add motion
```
Package manager is yarn@4.12.0. Do not use npm. [VERIFIED: package.json]

**Q6: CRT overlay — global layout or hero-only component?**
Hero-only. Apply `.crt-scanlines .crt-scan-pass` classes only to the hero section element.
The CRT fade-out after load is handled by `CRTFade.tsx` (new client component) which wraps the
hero and fades the overlay's opacity after mount using `motion/react`.

**Q7: Tailwind v3 vs v4?**
**Confirmed v3 (`^3.0.23`).** This is the most critical constraint for the phase:
- `text-shadow-*` utilities do NOT exist — use `globals.css @layer utilities` instead
- `@theme {}` blocks do NOT exist — use `tailwind.config.js theme.extend` instead
- `box-shadow` arbitrary values (`shadow-[...]`) work the same in v3 as v4

---

## Open Questions

1. **`@medusajs/ui` dark mode scope:** The `@medusajs/ui-preset` injects light-mode CSS variables.
   Cart, checkout, account, and PDP pages use `@medusajs/ui` components heavily. Phase 1 should
   confirm whether the dark body background breaks those pages and document which components need
   CSS variable overrides. If it does break them, the dark body style may need to be scoped only
   to the homepage route initially.

2. **Nav restructure scope:** The current nav uses a hamburger + popover (`SideMenu`) as the
   primary navigation. The brutalist inline grid nav pattern is a significant structural change.
   Confirm whether mobile nav behavior should change (keep existing popover as mobile-only
   fallback?) or whether a full nav rebuild is expected.

3. **`yarn why framer-motion`:** The `@medusajs/ui` package at `latest` may internally depend on
   `framer-motion` (the old package name). After installing `motion`, run
   `yarn why framer-motion` in `storefront/` to check for duplicate installs. If present, a
   `resolutions` field may be needed in `storefront/package.json`.
   [Source: STACK.md open question 1]

---

## Sources

- `storefront/package.json` — confirmed Tailwind v3, yarn@4.12.0, Next.js 15.3.9, React 19.0.5 [VERIFIED]
- `storefront/tailwind.config.js` — confirmed brand color tokens, font families, existing keyframes, `@medusajs/ui-preset` [VERIFIED]
- `storefront/src/app/layout.tsx` — confirmed font setup, `data-mode="light"` on html element [VERIFIED]
- `storefront/src/app/[countryCode]/(main)/layout.tsx` — confirmed Nav + Footer structure [VERIFIED]
- `storefront/src/app/[countryCode]/(main)/page.tsx` — confirmed homepage composition [VERIFIED]
- `storefront/src/modules/home/components/hero/index.tsx` — confirmed current hero structure (Server Component, no animation) [VERIFIED]
- `storefront/src/modules/layout/templates/nav/index.tsx` — confirmed async Server Component nav structure [VERIFIED]
- `storefront/src/modules/layout/components/side-menu/index.tsx` — confirmed "use client" popover hamburger nav [VERIFIED]
- `storefront/src/modules/home/components/featured-products/product-rail/index.tsx` — confirmed product grid structure [VERIFIED]
- `storefront/src/modules/products/components/product-preview/index.tsx` — confirmed product card as Server Component [VERIFIED]
- `storefront/src/styles/globals.css` — confirmed current utility classes, confirmed no existing text-shadow utilities [VERIFIED]
- `.planning/research/STACK.md` — animation library recommendation (motion), install command, React 19 / Strict Mode behavior [VERIFIED]
- `.planning/research/FEATURES.md` — CSS patterns for glitch, scanline, brutalist layout (NOTE: written against Tailwind v4; patterns valid but utility class names need translation to v3) [VERIFIED with correction]
- `.planning/research/PITFALLS.md` — LCP animation risk (HIGH-1), will-change layer explosion (HIGH-4), scroll event blocking (MED-1) [VERIFIED]
- `.planning/codebase/ARCHITECTURE.md` — page layout hierarchy, Server vs Client component boundaries [VERIFIED]
