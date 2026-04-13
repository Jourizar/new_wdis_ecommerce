---
phase: 01-visual-system-homepage
plan: 02
type: execute
wave: 2
depends_on:
  - "01-01"
files_modified:
  - storefront/src/modules/home/components/hero/index.tsx
  - storefront/src/modules/home/components/hero/GlitchTitle.tsx
  - storefront/src/modules/home/components/hero/CRTFade.tsx
  - storefront/src/modules/home/components/hero/HeroParallax.tsx
  - storefront/src/modules/home/components/featured-products/product-rail/index.tsx
  - storefront/src/modules/common/components/reveal/index.tsx
  - storefront/package.json
autonomous: true
requirements:
  - HERO-01
  - HERO-02
  - HERO-03
  - HERO-04
  - SCRL-01
  - SCRL-02
  - SCRL-03

must_haves:
  truths:
    - "Hero headline WDIS is visible at opacity:1 immediately on page load — no reveal animation hides it"
    - "After hydration, cyan and pink glitch pseudo-elements burst over the hero headline in discrete steps"
    - "A CRT scanline grid overlays the hero section and a moving scan beam animates downward continuously"
    - "Scrolling the hero causes a parallax depth effect — background blobs move faster than foreground text"
    - "Product grid cards animate in (fade + slide up) as they scroll into viewport — staggered by index"
    - "All motion animations are skipped when prefers-reduced-motion is enabled"
  artifacts:
    - path: "storefront/src/modules/home/components/hero/index.tsx"
      provides: "Static Server Component shell — applies crt-scanlines crt-scan-pass, imports GlitchTitle + CRTFade + HeroParallax via next/dynamic"
    - path: "storefront/src/modules/home/components/hero/GlitchTitle.tsx"
      provides: "use client — glitch headline with ::before cyan and ::after pink pseudo-elements driven by Tailwind animate-glitch-burst-* classes"
    - path: "storefront/src/modules/home/components/hero/CRTFade.tsx"
      provides: "use client — fades the CRT scan-pass opacity from 1 to 0 over 2s after mount using motion/react animate"
    - path: "storefront/src/modules/home/components/hero/HeroParallax.tsx"
      provides: "use client — useScroll + useTransform from motion/react, bg layer moves at 30%, fg layer moves at 10%"
    - path: "storefront/src/modules/common/components/reveal/index.tsx"
      provides: "use client — reusable whileInView wrapper using motion.div, viewport once:true"
    - path: "storefront/src/modules/home/components/featured-products/product-rail/index.tsx"
      provides: "Wraps each product <li> in <Reveal delay={index * 0.1}>, updates section title to Syne display"
  key_links:
    - from: "hero/index.tsx"
      to: "hero/GlitchTitle.tsx"
      via: "dynamic(() => import('./GlitchTitle'), { ssr: false }) — ssr:false is mandatory for LCP safety"
      pattern: "dynamic.*GlitchTitle.*ssr.*false"
    - from: "hero/index.tsx"
      to: "hero/HeroParallax.tsx"
      via: "dynamic(() => import('./HeroParallax'), { ssr: false }) — client-only scroll listener"
      pattern: "dynamic.*HeroParallax.*ssr.*false"
    - from: "hero/GlitchTitle.tsx"
      to: "tailwind.config.js glitch-burst-cyan"
      via: "animate-glitch-burst-cyan class applied to ::before via Tailwind className — requires Plan 01 keyframes"
      pattern: "animate-glitch-burst-cyan"
    - from: "hero/index.tsx"
      to: "globals.css .crt-scanlines .crt-scan-pass"
      via: "className on hero outer div — Plan 01 must have defined these utilities"
      pattern: "crt-scanlines.*crt-scan-pass"
    - from: "product-rail/index.tsx"
      to: "reveal/index.tsx"
      via: "import { Reveal } — each <li> wrapped in <Reveal delay={index * 0.1}>"
      pattern: "Reveal.*delay"

user_setup:
  - service: motion (npm package)
    why: "Parallax useScroll/useTransform and whileInView scroll reveals"
    install_command: "cd storefront && yarn add motion"
    notes: "Run from storefront/ directory. Package manager is yarn@4.12.0 — do NOT use npm. Import from 'motion/react' in all client components."
---

<objective>
Build the animated homepage experience: glitch hero headline, CRT scanline overlay, parallax scroll depth, and product grid scroll-triggered reveals.

Purpose: This is the centrepiece of Phase 1 — the moment visitors feel the brand. Depends on Plan 01's globals.css utilities and Tailwind keyframes being in place.

Output: Four new client components in the hero directory, one new reusable Reveal component, updated hero Server Component shell, updated ProductRail with scroll reveals.
</objective>

<execution_context>
@$HOME/.claude/get-shit-done/workflows/execute-plan.md
@$HOME/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/phases/01-visual-system-homepage/RESEARCH.md
@.planning/phases/01-visual-system-homepage/01-01-SUMMARY.md

<interfaces>
<!-- Key contracts the executor needs. Read from codebase. -->

From storefront/src/modules/home/components/hero/index.tsx (current state):
```tsx
// Server Component (no "use client"). Renders:
// - outer div: h-[75vh] w-full relative bg-brand-black border-b border-brand-purple overflow-hidden
// - two background glow blob divs (absolute positioned)
// - inner div: absolute inset-0 z-10 flex flex-col justify-center items-center text-center
//   - h1: font-display font-black uppercase tracking-[0.2em] text-[clamp(4rem,14vw,10rem)] leading-none text-brand-cream
//        content: "WDIS"
//   - p: tagline "What Do I Shop"
//   - div: horizontal rule w-16 h-px bg-brand-cyan
//   - LocalizedClientLink: "Shop Now" button
// KEEP: h1 text visible at opacity:1. DO NOT add initial opacity:0 or clip-path to the h1.
```

From storefront/src/modules/home/components/featured-products/product-rail/index.tsx (current state):
```tsx
// Server Component. Key render portion:
return (
  <div className="content-container py-12 small:py-24">
    <div className="flex justify-between mb-8">
      <Text className="txt-xlarge">{collection.title}</Text>  // <-- update to Syne display
      <InteractiveLink href={...}>View all</InteractiveLink>
    </div>
    <ul className="grid grid-cols-2 small:grid-cols-3 gap-x-6 gap-y-24 small:gap-y-36">
      {pricedProducts.map((product) => (
        <li key={product.id}>                          // <-- wrap in <Reveal delay={index * 0.1}>
          <ProductPreview product={product} region={region} isFeatured />
        </li>
      ))}
    </ul>
  </div>
)
// Imports needed: { Reveal } from "@modules/common/components/reveal"
// pricedProducts.map needs (product, index) signature to pass delay
```

Glitch animation class names from Plan 01:
- `animate-glitch-burst-cyan` — applies to ::before pseudo-element (cyan layer)
- `animate-glitch-burst-pink` — applies to ::after pseudo-element (pink layer), 0.15s delay built into keyframe

CRT classes from Plan 01 globals.css:
- `.crt-scanlines` — adds position:relative and ::before scanline grid
- `.crt-scan-pass` — adds ::after animated scan beam

Motion library import path: `"motion/react"` (NOT "framer-motion", NOT "motion")
Install: `cd storefront && yarn add motion`
</interfaces>
</context>

<tasks>

<task type="auto">
  <name>Task 1: Install motion package and create GlitchTitle + CRTFade + HeroParallax client components</name>
  <files>
    storefront/package.json,
    storefront/src/modules/home/components/hero/GlitchTitle.tsx,
    storefront/src/modules/home/components/hero/CRTFade.tsx,
    storefront/src/modules/home/components/hero/HeroParallax.tsx
  </files>
  <action>
**Step 1 — Install motion:**
```bash
cd storefront && yarn add motion
```
After installation, confirm `"motion"` appears in `storefront/package.json` dependencies.
Also run `yarn why framer-motion` from storefront/ — if framer-motion is installed as a transitive
dep of @medusajs/ui, note it but do NOT add a resolutions field unless there are actual runtime
conflicts. Motion and framer-motion can coexist.

**Step 2 — Create GlitchTitle.tsx:**

Create `storefront/src/modules/home/components/hero/GlitchTitle.tsx`:

```tsx
"use client"

import { useEffect, useState } from "react"
import { useReducedMotion } from "motion/react"

interface GlitchTitleProps {
  text: string
  className?: string
}

/**
 * GlitchTitle — client component that adds cyan/pink glitch burst effect
 * to the hero headline via CSS pseudo-elements.
 *
 * HERO-01 compliance: base text renders at opacity:1 always.
 * Glitch is purely additive (::before/::after layers over visible text).
 * Component is loaded via next/dynamic({ ssr: false }) in hero/index.tsx
 * so it never blocks the server render of the LCP element.
 *
 * HERO-02: glitch-burst-cyan/pink keyframes fire at 90% mark of the 5s
 * animation cycle — 90% of the time the element is visually stable.
 */
export default function GlitchTitle({ text, className = "" }: GlitchTitleProps) {
  const [mounted, setMounted] = useState(false)
  const shouldReduceMotion = useReducedMotion()

  useEffect(() => {
    setMounted(true)
  }, [])

  // Base classes always applied — these define the typography
  const baseClasses = [
    "relative",
    "font-display font-black uppercase leading-none",
    "text-[clamp(4rem,14vw,10rem)]",
    "text-brand-cream",
    "text-glow-cream",
    className,
  ].filter(Boolean).join(" ")

  // Pseudo-element classes — only active after mount and if motion is allowed
  // ::before = cyan layer, ::after = pink layer
  // content-[attr(data-text)] reads the data-text attribute for text duplication
  const glitchClasses = mounted && !shouldReduceMotion ? [
    // ::before pseudo-element — cyan glitch layer
    "before:content-[attr(data-text)]",
    "before:absolute before:inset-0",
    "before:text-brand-cyan",
    "before:text-glow-cyan",
    "before:animate-glitch-burst-cyan",
    // ::after pseudo-element — pink glitch layer
    "after:content-[attr(data-text)]",
    "after:absolute after:inset-0",
    "after:text-brand-pink",
    "after:text-glow-pink",
    "after:animate-glitch-burst-pink",
  ].join(" ") : ""

  // GlitchTitle is an absolutely positioned overlay over the static <span>WDIS</span>
  // in hero/index.tsx. It renders NO visible text itself — it only provides the
  // ::before (cyan) and ::after (pink) glitch pseudo-elements.
  // This is why aria-hidden="true" is set below.
  return (
    <span
      className={`absolute inset-0 ${glitchClasses}`}
      data-text={text}
      aria-hidden="true"
    />
  )
}
```

**Step 3 — Create CRTFade.tsx:**

Create `storefront/src/modules/home/components/hero/CRTFade.tsx`:

```tsx
"use client"

import { useEffect, useRef } from "react"
import { animate } from "motion/react"
import { useReducedMotion } from "motion/react"

/**
 * CRTFade — fades out the CRT scan-pass overlay after mount.
 * The .crt-scan-pass::after pseudo-element is a persistent CSS animation
 * that runs continuously. This component fades the hero's overall CRT
 * overlay opacity from 1 to 0 over 2s after the page loads to simulate
 * the "CRT warming up and stabilizing" intro effect (HERO-03).
 *
 * The fade targets a wrapper element's opacity, not the pseudo-element
 * directly (pseudo-elements cannot be targeted by JS).
 */
export default function CRTFade({
  children,
}: {
  children: React.ReactNode
}) {
  const overlayRef = useRef<HTMLDivElement>(null)
  const shouldReduceMotion = useReducedMotion()

  useEffect(() => {
    if (!overlayRef.current || shouldReduceMotion) return

    // Fade the CRT scan overlay from full opacity to 0 after 800ms delay
    // The 2s fade creates the "CRT stabilizing" effect
    const controls = animate(
      overlayRef.current,
      { opacity: [1, 0] },
      { duration: 2, delay: 0.8, ease: "easeOut" }
    )

    return () => controls.stop()
  }, [shouldReduceMotion])

  return (
    <div className="relative">
      {children}
      {/* CRT scan pass overlay — positioned absolutely over hero content */}
      {/* pointer-events:none ensures it never blocks clicks */}
      <div
        ref={overlayRef}
        className="absolute inset-0 crt-scan-pass pointer-events-none z-20"
        aria-hidden="true"
      />
    </div>
  )
}
```

**Step 4 — Create HeroParallax.tsx:**

Create `storefront/src/modules/home/components/hero/HeroParallax.tsx`:

```tsx
"use client"

import { useRef } from "react"
import { motion, useScroll, useTransform } from "motion/react"
import { useReducedMotion } from "motion/react"

interface HeroParallaxProps {
  backgroundContent: React.ReactNode
  foregroundContent: React.ReactNode
}

/**
 * HeroParallax — wraps hero content in two motion layers with different
 * scroll speeds to create parallax depth (HERO-04).
 *
 * Background layer (glow blobs): moves at 30% of scroll speed — faster exit
 * Foreground layer (text + CTA): moves at 10% of scroll speed — slower exit
 *
 * useTransform with MotionValues runs on the compositor thread — zero React
 * re-renders during scroll. DO NOT replace with useState + scroll listener.
 *
 * SCRL-03: useReducedMotion hook disables the parallax transform — elements
 * stay in static position when motion preference is reduce.
 */
export default function HeroParallax({
  backgroundContent,
  foregroundContent,
}: HeroParallaxProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const shouldReduceMotion = useReducedMotion()

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  })

  // If reduced motion: use static "0%" so transforms have no effect
  const bgY = useTransform(
    scrollYProgress,
    [0, 1],
    shouldReduceMotion ? ["0%", "0%"] : ["0%", "30%"]
  )
  const fgY = useTransform(
    scrollYProgress,
    [0, 1],
    shouldReduceMotion ? ["0%", "0%"] : ["0%", "10%"]
  )

  return (
    <div ref={containerRef} className="relative h-[75vh] overflow-hidden">
      {/* Background layer — glow blobs, parallax at 30% */}
      <motion.div
        style={{ y: bgY }}
        className="absolute inset-0 -top-[15%] pointer-events-none"
        aria-hidden="true"
      >
        {backgroundContent}
      </motion.div>

      {/* Foreground layer — text, CTA, parallax at 10% */}
      <motion.div
        style={{ y: fgY }}
        className="relative z-10 h-full"
      >
        {foregroundContent}
      </motion.div>
    </div>
  )
}
```
  </action>
  <verify>
    `grep -r '"motion"' storefront/package.json` — confirms motion is in dependencies.
    `ls storefront/src/modules/home/components/hero/` — should list GlitchTitle.tsx, CRTFade.tsx, HeroParallax.tsx.
    `grep "use client" storefront/src/modules/home/components/hero/GlitchTitle.tsx` — confirms directive present.
    `grep "useReducedMotion" storefront/src/modules/home/components/hero/GlitchTitle.tsx` — confirms SCRL-03 compliance.
    `grep "useReducedMotion" storefront/src/modules/home/components/hero/HeroParallax.tsx` — confirms SCRL-03 compliance.
    `grep "motion/react" storefront/src/modules/home/components/hero/HeroParallax.tsx` — confirms correct import path.
  </verify>
  <done>
    motion package installed (present in package.json dependencies).
    Three new client components exist: GlitchTitle.tsx, CRTFade.tsx, HeroParallax.tsx.
    All three import from "motion/react". All three use useReducedMotion for SCRL-03.
    GlitchTitle uses useState(mounted) to defer glitch class application until after hydration.
  </done>
</task>

<task type="auto">
  <name>Task 2: Wire hero/index.tsx with new client components + create Reveal + update ProductRail</name>
  <files>
    storefront/src/modules/home/components/hero/index.tsx,
    storefront/src/modules/common/components/reveal/index.tsx,
    storefront/src/modules/home/components/featured-products/product-rail/index.tsx
  </files>
  <action>
**Step 1 — Rewrite hero/index.tsx:**

Replace the entire content of `storefront/src/modules/home/components/hero/index.tsx` with:

```tsx
import dynamic from "next/dynamic"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

/**
 * Hero — Server Component shell.
 *
 * HERO-01: The h1 "WDIS" renders at opacity:1 in the initial HTML.
 * It is the LCP candidate. Do NOT add opacity:0, visibility:hidden,
 * or clip-path to this element.
 *
 * GlitchTitle is loaded with ssr:false — its JS never blocks server render.
 * The glitch pseudo-elements layer OVER the already-visible base text.
 *
 * HeroParallax and CRTFade are also ssr:false — client-only scroll + animation.
 */

// ssr:false on all animated components — protects LCP paint time (HERO-01)
const GlitchTitle = dynamic(
  () => import("./GlitchTitle"),
  { ssr: false }
)

const CRTFade = dynamic(
  () => import("./CRTFade"),
  { ssr: false }
)

const HeroParallax = dynamic(
  () => import("./HeroParallax"),
  { ssr: false }
)

// Background glow blobs — passed as prop to HeroParallax background layer
const BackgroundBlobs = () => (
  <>
    <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-brand-purple opacity-20 blur-3xl" />
    <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-brand-pink opacity-15 blur-3xl" />
    {/* Decorative grid lines — subtle structural brutalist texture */}
    <div className="absolute inset-0 grid grid-cols-4 pointer-events-none" aria-hidden="true">
      <div className="border-r border-brand-cyan/5" />
      <div className="border-r border-brand-cyan/5" />
      <div className="border-r border-brand-cyan/5" />
      <div className="border-r border-brand-cyan/5" />
    </div>
  </>
)

// Foreground content — passed as prop to HeroParallax foreground layer
// h1 is rendered here (Server Component) so it is in the initial HTML at opacity:1
const ForegroundContent = () => (
  <div className="absolute inset-0 flex flex-col justify-center items-center text-center small:p-32 gap-8">
    {/*
      HERO-01: h1 contains a STATIC text span so "WDIS" appears in server HTML at opacity:1.
      GlitchTitle is absolutely positioned over it — adds glitch pseudo-elements after hydration.
      view-source must show <h1>...<span>WDIS</span>... in the raw HTML.
    */}
    <h1
      className="font-display font-black uppercase leading-none text-[clamp(4rem,14vw,10rem)] text-brand-cream relative"
      aria-label="WDIS"
    >
      {/* Static span — SSR-rendered, always visible, always opacity:1 — this IS the LCP element */}
      <span className="text-glow-cream">WDIS</span>
      {/* GlitchTitle overlays after hydration — absolutely positioned, aria-hidden */}
      <GlitchTitle text="WDIS" />
    </h1>

    <p className="font-sans text-brand-slate text-lg tracking-widest uppercase">
      What Do I Shop
    </p>

    <div className="w-16 h-px bg-brand-cyan shadow-[0_0_8px_#51D6FF]" />

    <LocalizedClientLink
      href="/store"
      className="font-sans font-bold uppercase tracking-widest text-sm px-8 py-3
                 border-[2px] border-brand-cream text-brand-cream
                 shadow-[0_0_0px_#EEEFC500]
                 hover:border-brand-cyan hover:text-brand-cyan
                 hover:shadow-[0_0_20px_#51D6FF,0_0_40px_#51D6FF40]
                 transition-all duration-150"
    >
      Shop Now
    </LocalizedClientLink>
  </div>
)

const Hero = () => {
  return (
    // crt-scanlines applies the static scanline grid via ::before pseudo-element (Plan 01)
    // border-b changed from border-brand-purple to thick brand-cyan brutalist bottom edge
    <section
      className="crt-scanlines w-full relative bg-brand-black border-b-[3px] border-brand-cyan overflow-hidden"
      aria-label="Hero section"
    >
      {/* CRTFade wraps the full section — fades the scan-pass overlay from 1→0 on mount */}
      <CRTFade>
        {/* HeroParallax: background layer moves at 30%, foreground at 10% */}
        <HeroParallax
          backgroundContent={<BackgroundBlobs />}
          foregroundContent={<ForegroundContent />}
        />
      </CRTFade>
    </section>
  )
}

export default Hero
```

**Step 2 — Create Reveal component:**

Create `storefront/src/modules/common/components/reveal/index.tsx`:

```tsx
"use client"

import { motion } from "motion/react"
import { useReducedMotion } from "motion/react"

interface RevealProps {
  children: React.ReactNode
  delay?: number
  className?: string
}

/**
 * Reveal — scroll-triggered fade + slide-up animation (SCRL-01).
 *
 * Uses motion.div with whileInView so the animation fires once as the
 * element enters the viewport. viewport.once:true means it does not
 * re-animate on scroll back up.
 *
 * SCRL-02: Products are already in the DOM (SSR'd) — this provides the
 * visual progressive load experience without changing data fetching.
 *
 * SCRL-03: useReducedMotion skips the animation entirely — element renders
 * at its final visible state immediately.
 */
export function Reveal({ children, delay = 0, className }: RevealProps) {
  const shouldReduceMotion = useReducedMotion()

  if (shouldReduceMotion) {
    // Render children with no motion wrapper — fully accessible static state
    return <div className={className}>{children}</div>
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{
        duration: 0.5,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  )
}
```

**Step 3 — Update product-rail/index.tsx:**

In `storefront/src/modules/home/components/featured-products/product-rail/index.tsx`:

1. Add import at the top (after existing imports):
```tsx
import { Reveal } from "@modules/common/components/reveal"
```

2. Update the collection title from `<Text className="txt-xlarge">` to use Syne display type (VIS-03):
```tsx
<h2 className="font-display font-extrabold uppercase tracking-tight text-3xl text-brand-cream">
  {collection.title}
</h2>
```
Remove the `<Text className="txt-xlarge">` import usage for the title (keep the Text import if used elsewhere in the file, otherwise remove it).

3. Update `pricedProducts.map((product) => (` to `pricedProducts.map((product, index) => (` to capture the index.

4. Wrap each `<li>` content:
```tsx
<li key={product.id}>
  <Reveal delay={index * 0.08}>
    <ProductPreview product={product} region={region} isFeatured />
  </Reveal>
</li>
```
The delay of `index * 0.08` staggers reveals by 80ms per item — fast enough to feel responsive, slow enough to read as a cascade.
  </action>
  <verify>
    `cd storefront && yarn build` — must complete without TypeScript errors.
    If build fails due to type errors in HeroParallax props, verify that `BackgroundBlobs` and
    `ForegroundContent` are passed as JSX elements (not components) in the props: use
    `backgroundContent={<BackgroundBlobs />}` not `backgroundContent={BackgroundBlobs}`.

    In the browser at http://localhost:8000:
    1. View source (Ctrl+U) — the `<h1>` tag with "WDIS" text must appear in the HTML source.
       This confirms LCP element is in server-rendered HTML. (HERO-01 verified)
    2. With JS enabled: after ~300ms, the glitch bursts should appear on "WDIS" text.
    3. Scroll down — product cards should fade + slide up as they enter viewport.
    4. The hero bottom border must be thick cyan (3px brand-cyan line).

    `grep "ssr: false\|ssr:false" storefront/src/modules/home/components/hero/index.tsx` — confirms
    all three dynamic imports have ssr: false.

    `grep "Reveal" storefront/src/modules/home/components/featured-products/product-rail/index.tsx`
    — confirms Reveal is imported and used.
  </verify>
  <done>
    hero/index.tsx: Server Component shell with crt-scanlines class, GlitchTitle/CRTFade/HeroParallax
    all loaded via dynamic({ ssr: false }), ForegroundContent has h1 at opacity:1 (no hidden state).
    reveal/index.tsx: New Reveal component with whileInView, viewport once:true, useReducedMotion guard.
    product-rail/index.tsx: Wraps each li in Reveal with staggered delay, collection title uses Syne display.
    yarn build completes without TypeScript errors.
  </done>
</task>

<task type="checkpoint:human-verify" gate="blocking">
  <what-built>
    Full homepage animation experience:
    - Dark background with glitch headline and CRT scanline on hero
    - Parallax depth on hero scroll
    - Staggered product card reveals on scroll into viewport
    All motion respects prefers-reduced-motion.
  </what-built>
  <how-to-verify>
    1. Open http://localhost:8000
    2. Confirm: black background, cream text, thick cyan bottom border on the hero section
    3. Wait 2-3 seconds — the "WDIS" headline should show brief cyan/pink glitch bursts (discrete steps, not smooth blur)
    4. Scroll down slowly — product cards should fade + slide up one-by-one in a stagger
    5. In Chrome DevTools, open Rendering tab, enable "Emulate CSS media feature prefers-reduced-motion: reduce"
       Reload the page — WDIS headline should show NO glitch, product cards should appear static (no animation)
    6. View page source (Ctrl+U) — the `<h1>` with "WDIS" text must be present in the HTML (not injected by JS)
    7. Open Chrome DevTools Performance, run a Lighthouse audit on mobile — LCP should be under 2.5s
    8. Scroll the hero — the background glow blobs should move at a different speed than the foreground text (parallax)
  </how-to-verify>
  <resume-signal>
    Type "approved" if all checks pass. Describe any issues (e.g., "glitch is smooth not stepped",
    "LCP is 3.2s", "parallax not visible") so they can be diagnosed.
  </resume-signal>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| Server Component → Client Component (dynamic import) | ssr:false means GlitchTitle/HeroParallax/CRTFade JS loads after server HTML — LCP candidate must be in server HTML |
| motion/react → compositor thread | useScroll/useTransform runs on compositor; must not read layout properties inside transform callbacks |
| Reveal whileInView → IntersectionObserver | Motion's whileInView uses IntersectionObserver internally — cleanup handled by Motion, no manual disconnect needed |

## STRIDE Threat Register

| Threat ID | Category | Component | Disposition | Mitigation Plan |
|-----------|----------|-----------|-------------|-----------------|
| T-02-01 | Denial of Service | hero h1 hidden before LCP paint | mitigate | GlitchTitle loaded with ssr:false and uses useState(mounted) to defer glitch classes — base h1 text in server HTML at opacity:1. Verified via view-source check in human-verify checkpoint. |
| T-02-02 | Denial of Service | HeroParallax re-renders on every scroll frame | mitigate | useTransform creates MotionValues that update on compositor thread — no React state updates during scroll. Pattern confirmed from RESEARCH.md. |
| T-02-03 | Denial of Service | GPU layer explosion from will-change on Reveal components | accept | Motion's whileInView only promotes layers during active animation, not permanently. No manual will-change added. PITFALLS HIGH-4 explicitly covered. |
| T-02-04 | Spoofing | data-text attribute on GlitchTitle used in CSS content: | accept | data-text is set from the text prop (hardcoded "WDIS") — not from user input. No injection risk. |
| T-02-05 | Denial of Service | framer-motion / motion package conflict in node_modules | mitigate | Run yarn why framer-motion after install. If both present, verify no runtime errors before proceeding. Document in SUMMARY. |
</threat_model>

<verification>
Overall hero animation checks:
1. View source — h1 with "WDIS" in server-rendered HTML (HERO-01)
2. Glitch bursts appear after hydration — discrete steps, cyan/pink colors (HERO-02)
3. CRT scanlines visible on hero section as horizontal scan lines (VIS-05)
4. CRT scan beam fades out over ~2s after load (HERO-03)
5. Parallax: background blobs exit faster than foreground text on scroll (HERO-04)
6. Product grid cards reveal on scroll (SCRL-01)
7. prefers-reduced-motion disables all animations (SCRL-03)
8. Lighthouse LCP under 2.5s on throttled mobile
</verification>

<success_criteria>
- motion package in storefront/package.json dependencies
- GlitchTitle.tsx, CRTFade.tsx, HeroParallax.tsx all exist and start with "use client"
- hero/index.tsx: crt-scanlines class on section, all three dynamic imports with ssr:false
- reveal/index.tsx: Reveal exported, uses whileInView, viewport once:true, useReducedMotion guard
- product-rail/index.tsx: Reveal wraps each li with staggered delay
- yarn build passes without TypeScript errors
- Human checkpoint: visual glitch, CRT scanlines, parallax, and scroll reveals confirmed working
- Human checkpoint: prefers-reduced-motion disables all animation confirmed
</success_criteria>

<output>
After completion, create `.planning/phases/01-visual-system-homepage/01-02-SUMMARY.md` with:
- motion package version installed
- Whether framer-motion conflict was detected (yarn why framer-motion result)
- Confirmed LCP time from Lighthouse
- Component hierarchy: which components are Server vs Client
- Any deviations from the plan (e.g., if HeroParallax needed structural adjustments)
- Glitch visual quality — are the steps() discrete enough or do they need tuning?
</output>
