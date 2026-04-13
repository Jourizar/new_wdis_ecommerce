# Feature Landscape: Brutalist-Futurist UI — WDIS Ecommerce

**Domain:** Dark neon brutalist-futurist storefront (Next.js 15 + Tailwind CSS)
**Researched:** 2026-04-12
**Confidence:** HIGH — all patterns verified against MDN and Tailwind v4 official docs

---

## 1. Neon Glow System

### Text Glow (Tailwind v4 `text-shadow-*`)

Tailwind v4 ships built-in `text-shadow-*` utilities. For neon accents, use arbitrary values or `@theme`-defined tokens.

**Cyan glow on display text:**
```html
<h1 class="text-shadow-[0_0_20px_#51D6FF,0_0_40px_#51D6FF,0_0_80px_#51D6FF80]">
  DROP NOW
</h1>
```

**Pink glow on accent text:**
```html
<span class="text-shadow-[0_0_20px_#EC69D4,0_0_40px_#EC69D480]">
  SOLD OUT
</span>
```

**Define in `@theme` to avoid repetition:**
```css
@theme {
  --text-shadow-neon-cyan: 0 0 10px #51D6FF, 0 0 30px #51D6FF, 0 0 60px #51D6FF80;
  --text-shadow-neon-pink: 0 0 10px #EC69D4, 0 0 30px #EC69D4, 0 0 60px #EC69D480;
}
```
Then use `text-shadow-neon-cyan` / `text-shadow-neon-pink` as Tailwind utilities.

**Confidence:** HIGH — verified against Tailwind v4 `text-shadow` docs.

---

### Box Glow (Borders, Cards, Buttons)

Built-in shadows are grey. Use arbitrary `shadow-[...]` for colored neon box glows.

**Cyan border glow on a product card:**
```html
<div class="border-2 border-[#51D6FF] shadow-[0_0_15px_#51D6FF,0_0_30px_#51D6FF40]">
```

**Pink glow on CTA button:**
```html
<button class="border-2 border-[#EC69D4]
               shadow-[0_0_12px_#EC69D4,0_0_24px_#EC69D440]
               hover:shadow-[0_0_20px_#EC69D4,0_0_40px_#EC69D480]
               transition-shadow duration-300">
  ADD TO CART
</button>
```

**Hover intensification pattern** — start dim, bloom on hover:
```css
/* Raw CSS equivalent for @layer components */
.neon-btn-cyan {
  box-shadow: 0 0 8px #51D6FF40;
  transition: box-shadow 0.2s ease-out;
}
.neon-btn-cyan:hover {
  box-shadow: 0 0 20px #51D6FF, 0 0 40px #51D6FF80;
}
```

**Confidence:** HIGH — verified against Tailwind v4 box-shadow arbitrary value docs.

---

## 2. CRT Scanline Overlay

### Pure CSS Pseudo-Element Technique

No images, no SVG. A `::before` absolute pseudo-element with `repeating-linear-gradient` layered over content via `pointer-events: none`.

**Full implementation:**
```css
/* In globals.css or a @layer component */
.crt-overlay {
  position: relative;
}
.crt-overlay::before {
  content: "";
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(
    0deg,
    rgba(0, 0, 0, 0.18) 0px,
    rgba(0, 0, 0, 0.18) 1px,
    transparent 1px,
    transparent 3px        /* 3px total: 1px line, 2px gap */
  );
  pointer-events: none;
  z-index: 10;
}
```

**Tailwind approach** — use a global CSS class, not inline utilities (gradients this complex can't be inlined cleanly):
```html
<!-- Apply to hero section, product images, or entire page wrapper -->
<section class="crt-overlay relative">
  <!-- content -->
</section>
```

**Animated scan (moving raster line):**
```css
@keyframes scandown {
  0%   { background-position: 0 0; }
  100% { background-position: 0 100%; }
}
.crt-scan::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(
    0deg,
    transparent 0%,
    rgba(81, 214, 255, 0.04) 50%,  /* faint cyan wash */
    transparent 100%
  );
  background-size: 100% 200px;
  animation: scandown 4s linear infinite;
  pointer-events: none;
  z-index: 11;
}
```

**Blend mode** — use `mix-blend-mode: overlay` or `multiply` on the scanline pseudo-element to interact correctly with underlying neon content rather than just darkening it:
```css
.crt-overlay::before {
  mix-blend-mode: multiply;
}
```

**Confidence:** HIGH — technique verified against MDN `repeating-linear-gradient`, `::before`, and `mix-blend-mode` docs.

---

## 3. Glitch Animation — CSS Keyframe Approach

### Core Glitch Pattern

The canonical glitch is a multi-layer composition:
1. Original element (stable)
2. `::before` clone — offset in cyan, different `clip-path`
3. `::after` clone — offset in pink, different `clip-path`
4. `steps()` timing for discrete digital jumps (no smooth interpolation)

**Base CSS (for hero heading or logo):**
```css
.glitch {
  position: relative;
}
.glitch::before,
.glitch::after {
  content: attr(data-text);   /* duplicate text via data-text attribute */
  position: absolute;
  inset: 0;
}
.glitch::before {
  color: #51D6FF;
  animation: glitch-cyan 0.4s steps(4) infinite;
}
.glitch::after {
  color: #EC69D4;
  animation: glitch-pink 0.3s steps(3) infinite;
  animation-delay: 0.05s;
}

@keyframes glitch-cyan {
  0%  { clip-path: inset(20% 0 60% 0); transform: translateX(-3px); }
  25% { clip-path: inset(60% 0 10% 0); transform: translateX(3px); }
  50% { clip-path: inset(40% 0 30% 0); transform: translateX(-2px); }
  75% { clip-path: inset(80% 0 5%  0); transform: translateX(4px); }
  100%{ clip-path: inset(20% 0 60% 0); transform: translateX(-3px); }
}

@keyframes glitch-pink {
  0%  { clip-path: inset(50% 0 30% 0); transform: translateX(2px); }
  25% { clip-path: inset(10% 0 70% 0); transform: translateX(-4px); }
  50% { clip-path: inset(70% 0 10% 0); transform: translateX(3px); }
  75% { clip-path: inset(30% 0 50% 0); transform: translateX(-2px); }
  100%{ clip-path: inset(50% 0 30% 0); transform: translateX(2px); }
}
```

**Usage in JSX:**
```tsx
<h1 className="glitch" data-text="WDIS">WDIS</h1>
```

### Intermittent Glitch (Not Constant)

Constant glitch is fatiguing. Use `animation-play-state` toggled via a JS interval, or use a long animation with most keyframes at 0% state:

```css
@keyframes glitch-burst {
  0%, 90%, 100% {
    /* stable — 90% of the time nothing happens */
    clip-path: inset(0 0 0 0);
    transform: translateX(0);
  }
  91% { clip-path: inset(10% 0 80% 0); transform: translateX(-4px); }
  92% { clip-path: inset(70% 0 5%  0); transform: translateX(3px); }
  93% { clip-path: inset(30% 0 60% 0); transform: translateX(-2px); }
  95% { clip-path: inset(0 0 0 0);     transform: translateX(0); }
}

.glitch-hero::before {
  animation: glitch-burst 5s steps(1) infinite;
}
```

### RGB Channel Shift Filter Glitch

For image/card glitch without duplicated elements:
```css
@keyframes rgb-shift {
  0%  { filter: none; }
  10% { filter: drop-shadow(-2px 0 #51D6FF) drop-shadow(2px 0 #EC69D4); }
  15% { filter: none; }
  60% { filter: drop-shadow(3px 0 #EC69D4); }
  65% { filter: none; }
}

.glitch-img {
  animation: rgb-shift 3s steps(1) infinite;
}
```

**`steps()` is mandatory for glitch.** Without it, CSS interpolates smoothly and you get a blur, not a glitch. `steps(1)` = instant snap, `steps(4)` = four discrete frames.

**Confidence:** HIGH — pattern assembled from verified MDN `@keyframes`, `clip-path`, `filter`, and `steps()` docs.

---

## 4. Typography — Syne for Brutalist Display

### Font Weights

Syne supports weights 400–800. Weight 800 (Extra Bold) is the max — use it for all display headings to enforce the loud brutalist feel.

**Tailwind usage:**
```html
<!-- Display heading: Syne ExtraBold, screaming scale -->
<h1 class="font-display font-extrabold text-9xl tracking-tight uppercase text-[#EEEFC5]">
  NEW DROP
</h1>

<!-- Subheading: wide tracking label -->
<p class="font-display font-bold text-sm tracking-[0.3em] uppercase text-[#51D6FF]">
  COLLECTION 01
</p>
```

`--font-display` is already wired to Syne per PROJECT.md. Tailwind needs:
```css
/* Already in tailwind.config or globals — confirm exists */
font-family: {
  display: ['var(--font-display)', ...defaultTheme.fontFamily.sans]
}
```

### Type Scale Recommendations

| Role | Class | Approx Size | Weight | Tracking |
|------|-------|-------------|--------|----------|
| Hero H1 | `text-[clamp(4rem,10vw,9rem)]` | 64–144px | 800 | `tracking-tighter` |
| Section title | `text-7xl` or `text-8xl` | 72–96px | 800 | `tracking-tight` |
| Product name | `text-4xl` or `text-5xl` | 36–48px | 700 | `tracking-normal` |
| Label/eyebrow | `text-xs` | 12px | 700 | `tracking-[0.3em]` |
| Body | `text-base` | 16px | 400 | `tracking-normal` (Space Grotesk) |

**Viewport-fluid sizing for hero:**
```html
<h1 class="font-display font-extrabold uppercase text-[clamp(3rem,8vw,8rem)] leading-none">
```

`leading-none` (line-height: 1) is essential for brutalist text — default line-height creates spacious academic feel, not brutalist density.

### Intentional Tracking Extremes

```html
<!-- Wide-tracked label (eyebrow, nav items) -->
<span class="tracking-[0.25em] uppercase text-xs font-bold text-[#51D6FF]">
  LATEST RELEASE
</span>

<!-- Negative tracking on massive headings (tighter, more aggressive) -->
<h1 class="tracking-[-0.03em] text-[8rem] font-extrabold">
  WDIS
</h1>
```

**Confidence:** HIGH — Tailwind font-size and letter-spacing docs verified; Syne weight range from Google Fonts metadata (400–800).

---

## 5. Loud Brutalism — Layout Patterns

### Thick Exposed Borders

Tailwind's maximum built-in border is `border-8` (8px). Go beyond with arbitrary values.

```html
<!-- Product card, extreme border -->
<div class="border-[3px] border-[#51D6FF]">

<!-- Section divider, very thick horizontal rule -->
<hr class="border-t-[6px] border-[#EC69D4]">

<!-- Brutalist button: thick offset double border via outline + border -->
<button class="border-[3px] border-[#EEEFC5]
               outline outline-[3px] outline-[#51D6FF]
               outline-offset-[4px]">
  CHECKOUT
</button>
```

**The offset double-border is the canonical brutalist button treatment** — outer glow line separated from the fill border by a gap. `outline-offset` controls the gap.

### Raw Exposed Grid

The design principle: let the grid structure be visible, not hidden. Achieve this with border on grid children.

```html
<div class="grid grid-cols-4 border-l-[3px] border-t-[3px] border-[#51D6FF30]">
  <div class="border-r-[3px] border-b-[3px] border-[#51D6FF30] p-6">Item</div>
  <div class="border-r-[3px] border-b-[3px] border-[#51D6FF30] p-6">Item</div>
  <!-- ... -->
</div>
```

Every cell gets the same right + bottom border; the parent supplies left + top. Result: an exposed grid table with no double-borders. This is a table-grid aesthetic intentionally displayed.

**Column-count grid (raw asymmetric):**
```html
<!-- Intentionally unbalanced — not clean even thirds -->
<div class="grid grid-cols-[1fr_2fr_1.5fr] gap-0">
```

### Intentional Misalignment

Two approaches:

**1. Negative margin offset (element bleeds past its container):**
```html
<h2 class="-ml-4 -mt-2 font-extrabold text-7xl">DROPS</h2>
```

**2. Transform-based offset (preserves document flow, GPU-accelerated):**
```html
<div class="translate-x-[-12px] translate-y-[8px]">
```

**3. Absolute-positioned decorative element crossing a grid boundary:**
```html
<section class="relative grid grid-cols-2">
  <div class="col-span-1 ...">...</div>
  <!-- This element starts in col 2 but bleeds left using negative positioning -->
  <div class="col-span-1 relative">
    <div class="absolute -left-16 top-0 w-32 h-4 bg-[#51D6FF]"></div>
  </div>
</section>
```

**4. Skew on section dividers:**
```html
<div class="h-4 bg-[#51D6FF] -skew-x-3"></div>
```
`-skew-x-3` in Tailwind = `transform: skewX(-3deg)`. Creates an angled section break, never a straight horizontal line.

### Brutalist Nav for Ecommerce

The pattern: full-width top bar, vertical rule separators, no softness, stark contrast.

```html
<nav class="border-b-[3px] border-[#51D6FF] bg-black
            grid grid-cols-[auto_1fr_auto] items-center
            px-0">

  <!-- Logo cell: left border flush, zero padding -->
  <a class="font-display font-extrabold text-xl uppercase px-6 py-4
             border-r-[3px] border-[#51D6FF] text-[#EEEFC5]
             hover:bg-[#51D6FF] hover:text-black transition-colors duration-150">
    WDIS
  </a>

  <!-- Nav links: each separated by vertical rule -->
  <div class="flex items-stretch">
    <a class="px-6 py-4 text-xs font-bold tracking-[0.2em] uppercase
               border-r-[3px] border-[#51D6FF30] text-[#EEEFC5]
               hover:text-[#51D6FF] transition-colors duration-150">SHOP</a>
    <a class="px-6 py-4 text-xs font-bold tracking-[0.2em] uppercase
               border-r-[3px] border-[#51D6FF30] text-[#EEEFC5]
               hover:text-[#51D6FF] transition-colors duration-150">DROPS</a>
    <a class="px-6 py-4 text-xs font-bold tracking-[0.2em] uppercase
               border-r-[3px] border-[#51D6FF30] text-[#EEEFC5]
               hover:text-[#51D6FF] transition-colors duration-150">GALLERY</a>
  </div>

  <!-- Cart: right edge, inverted accent -->
  <a class="px-6 py-4 border-l-[3px] border-[#51D6FF]
             text-xs font-bold tracking-[0.2em] uppercase
             text-[#51D6FF] hover:bg-[#51D6FF] hover:text-black
             transition-colors duration-150">
    CART (0)
  </a>

</nav>
```

**Why this works for ecommerce:** The extreme border aesthetic signals the brand without hiding the functional elements (logo, shop, cart) — they remain immediately legible.

---

## 6. Scroll-Triggered Reveals

### CSS-Only Approach (animation-timeline: view())

Browser support as of 2026: Chrome 115+, Edge 115+, Firefox 110+. Not supported in Safari 17 (workaround needed for Safari via JS fallback).

```css
@keyframes reveal-up {
  from {
    opacity: 0;
    transform: translateY(40px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.scroll-reveal {
  animation: reveal-up linear both;
  animation-timeline: view();
  animation-range: entry 0% entry 30%;  /* fires as element enters viewport */
}
```

**Clip-path reveal (harder, more dramatic):**
```css
@keyframes clip-reveal {
  from { clip-path: inset(100% 0 0 0); }  /* fully clipped from bottom */
  to   { clip-path: inset(0% 0 0 0); }    /* fully visible */
}

.clip-reveal {
  animation: clip-reveal 0.6s ease-out both;
  animation-timeline: view();
  animation-range: entry 0% entry 40%;
}
```

### JS Fallback — Intersection Observer

For Safari compatibility, use Intersection Observer to add a class and let CSS transitions handle the visual:

```tsx
// hooks/useScrollReveal.ts
import { useEffect, useRef } from 'react'

export function useScrollReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  useEffect(() => {
    if (!ref.current) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed')
          observer.unobserve(entry.target)
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -60px 0px' }
    )
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])
  return ref
}
```

```css
/* CSS */
.reveal-target {
  opacity: 0;
  transform: translateY(32px);
  transition: opacity 0.5s ease-out, transform 0.5s ease-out;
}
.reveal-target.revealed {
  opacity: 1;
  transform: translateY(0);
}

/* Respect prefers-reduced-motion */
@media (prefers-reduced-motion: reduce) {
  .reveal-target { transition: none; opacity: 1; transform: none; }
}
```

**Staggered reveal in a grid:**
```html
<div class="grid grid-cols-3">
  <div class="reveal-target" style="transition-delay: 0ms">...</div>
  <div class="reveal-target" style="transition-delay: 100ms">...</div>
  <div class="reveal-target" style="transition-delay: 200ms">...</div>
</div>
```

**Confidence:** HIGH — CSS scroll-driven animations verified on MDN; Intersection Observer API pattern verified on MDN.

---

## 7. Hover States — Brutalist Interactive Patterns

### Color Inversion on Hover (the classic brutalist swap)

```html
<!-- Element: dark bg, cream text, cyan border -->
<!-- Hover: cyan bg, black text — total inversion -->
<a class="bg-black text-[#EEEFC5] border-[3px] border-[#51D6FF] px-6 py-3
           hover:bg-[#51D6FF] hover:text-black
           transition-colors duration-150 font-bold uppercase tracking-[0.15em]">
  SHOP NOW
</a>
```

The `duration-150` (150ms) is intentionally snappy — brutalist hovers don't ease gently, they snap.

### Glow Bloom on Hover

```html
<button class="border-[2px] border-[#EC69D4] text-[#EC69D4]
               shadow-[0_0_0px_#EC69D400]
               hover:shadow-[0_0_20px_#EC69D4,0_0_40px_#EC69D480]
               transition-shadow duration-200 ...">
```

Start with zero-opacity shadow to ensure transition works (CSS transitions need matching shadow syntax to interpolate).

### Underline Draw on Hover

```css
.nav-link {
  position: relative;
}
.nav-link::after {
  content: "";
  position: absolute;
  bottom: -2px;
  left: 0;
  width: 0%;
  height: 2px;
  background: #51D6FF;
  box-shadow: 0 0 8px #51D6FF;
  transition: width 0.2s ease-out;
}
.nav-link:hover::after {
  width: 100%;
}
```

---

## 8. Balancing Brutalism with Ecommerce Usability

### What Cannot Be Compromised

| Element | Usability Requirement | Brutalist Treatment Allowed |
|---------|----------------------|-----------------------------|
| Add to Cart button | Must be immediately findable | Bold border + invert-on-hover; never hidden by aesthetic |
| Price display | Must be legible at a glance | Cream (#EEEFC5) at minimum text-2xl; no glow on price |
| Product images | No overlay blocking product view | Scanline only on hero, not PDP images |
| Checkout flow | Zero friction | Stripped brutalist style; no animations mid-checkout |
| Error states | Must be visually distinct | Use pink (#EC69D4) — already a defined accent; not cyan |
| Focus indicators | WCAG 2.1 required | `outline` stays on; can be styled neon cyan |

### Anti-Features — Do Not Build

| Anti-Feature | Why | Alternative |
|--------------|-----|-------------|
| Full-screen glitch on page load before content is readable | Tanks LCP, users bounce | Glitch runs after LCP element paints; use `animation-delay` |
| Constant glitch on all text | Induces fatigue, unreadable | Intermittent burst (90% stable, 10% glitch) — see Section 3 |
| Neon glow on body text | Destroys readability | Glow only on headings, labels, borders, buttons |
| Misaligned add-to-cart | Confuses purchase action | Misalignment only on decorative/structural elements |
| Dark on dark text | Fails WCAG contrast | Cream (#EEEFC5) on black passes AA; cyan on black passes AA |
| Animations without `prefers-reduced-motion` guard | Accessibility violation | All animations wrapped in `motion-safe:` or media query |

### WCAG Contrast Quick Reference

| Foreground | Background | Ratio | Pass |
|------------|------------|-------|------|
| #EEEFC5 (cream) | #000000 | ~14:1 | AAA |
| #51D6FF (cyan) | #000000 | ~9.5:1 | AAA |
| #EC69D4 (pink) | #000000 | ~5.8:1 | AA |
| #000000 (black) | #51D6FF | ~9.5:1 | AAA (inverted button) |

These ratios are estimates based on relative luminance calculation — verify with a contrast checker before shipping.

---

## 9. Component Patterns Summary

### Product Card — Brutalist Treatment

```html
<article class="relative border-[2px] border-[#51D6FF30]
                bg-black
                hover:border-[#51D6FF]
                hover:shadow-[0_0_20px_#51D6FF30]
                transition-all duration-150
                group">

  <!-- Image wrapper: scanline overlay on hover -->
  <div class="relative overflow-hidden aspect-square crt-overlay">
    <img src="..." class="object-cover w-full h-full
                          group-hover:scale-105 transition-transform duration-300" />
  </div>

  <!-- Label bar: full-bleed, like a stock ticker -->
  <div class="border-t-[2px] border-[#51D6FF30] group-hover:border-[#51D6FF]
              px-4 py-3 flex items-baseline justify-between">
    <span class="font-display font-bold uppercase tracking-[0.1em] text-[#EEEFC5]">
      PRODUCT NAME
    </span>
    <span class="font-bold text-[#51D6FF] text-sm">$120</span>
  </div>

</article>
```

### Hero Section — Glitch Intro

```html
<section class="relative min-h-screen bg-black flex items-center
                overflow-hidden crt-overlay crt-scan">

  <!-- Background decorative grid lines -->
  <div class="absolute inset-0 grid grid-cols-4 pointer-events-none" aria-hidden="true">
    <div class="border-r border-[#51D6FF08]"></div>
    <div class="border-r border-[#51D6FF08]"></div>
    <div class="border-r border-[#51D6FF08]"></div>
    <div class="border-r border-[#51D6FF08]"></div>
  </div>

  <!-- Main content -->
  <div class="relative z-10 px-6">
    <p class="font-display font-bold text-xs uppercase tracking-[0.4em] text-[#51D6FF] mb-4">
      COLLECTION 01
    </p>
    <h1 class="glitch font-display font-extrabold uppercase leading-none
                text-[clamp(4rem,10vw,9rem)] text-[#EEEFC5]
                text-shadow-[0_0_40px_#EEEFC540]"
        data-text="NEW DROP">
      NEW DROP
    </h1>
  </div>

</section>
```

### Merch Drop Timer Badge

```html
<div class="inline-flex items-center gap-2
            border-[2px] border-[#EC69D4]
            shadow-[0_0_12px_#EC69D4,0_0_24px_#EC69D440]
            px-4 py-2 bg-black">
  <span class="w-2 h-2 bg-[#EC69D4] rounded-full animate-pulse"></span>
  <span class="font-display font-bold text-xs uppercase tracking-[0.2em] text-[#EC69D4]">
    LIVE — 2H 14M LEFT
  </span>
</div>
```

### Skewed Section Divider

```html
<!-- Separates two content sections with an angled cyan line -->
<div class="relative h-px my-16" aria-hidden="true">
  <div class="absolute inset-0 -skew-x-[2deg] bg-[#51D6FF]
              shadow-[0_0_10px_#51D6FF]"></div>
</div>
```

---

## 10. Animation Library Decision

The PROJECT.md flags this as TBD. Based on the required feature set:

| Feature | CSS Only | GSAP | Framer Motion |
|---------|----------|------|---------------|
| Hero glitch intro | Yes — fully capable | Yes | Yes |
| CRT scanline | Yes — pseudo-element | Yes | Overkill |
| Scroll reveals | Yes — `view()` + IO fallback | Yes | Yes |
| Parallax scroll | Limited (`view()`) | Yes (ScrollTrigger) | Yes (`useScroll`) |
| Staggered grid reveal | Yes — CSS delay | Yes | Yes (`staggerChildren`) |
| Performance overhead | Zero | ~40kb gzip | ~50kb gzip |

**Recommendation: CSS-only first, GSAP only if parallax is required.**

The full glitch, scanline, scroll-reveal, and hover suite is achievable with zero JavaScript animation library. GSAP's ScrollTrigger is the only feature that adds meaningful capability beyond what CSS scroll-driven animations provide. If parallax is a hard requirement, add GSAP (MIT license, production-safe) — not Framer Motion, which carries heavier React coupling.

Defer the animation library decision until Phase 1 is scoped. If parallax is cut, stay CSS-only.

---

## Sources

- Tailwind CSS v4 — border-width: https://tailwindcss.com/docs/border-width
- Tailwind CSS v4 — box-shadow: https://tailwindcss.com/docs/box-shadow
- Tailwind CSS v4 — text-shadow: https://tailwindcss.com/docs/text-shadow
- Tailwind CSS v4 — font-size: https://tailwindcss.com/docs/font-size
- Tailwind CSS v4 — animation: https://tailwindcss.com/docs/animation
- Tailwind CSS v4 — grid-template-columns: https://tailwindcss.com/docs/grid-template-columns
- MDN — @keyframes: https://developer.mozilla.org/en-US/docs/Web/CSS/@keyframes
- MDN — clip-path: https://developer.mozilla.org/en-US/docs/Web/CSS/clip-path
- MDN — CSS filter: https://developer.mozilla.org/en-US/docs/Web/CSS/filter
- MDN — mix-blend-mode: https://developer.mozilla.org/en-US/docs/Web/CSS/mix-blend-mode
- MDN — background-image / repeating-linear-gradient: https://developer.mozilla.org/en-US/docs/Web/CSS/background-image
- MDN — transform (skew/translate): https://developer.mozilla.org/en-US/docs/Web/CSS/transform
- MDN — letter-spacing: https://developer.mozilla.org/en-US/docs/Web/CSS/letter-spacing
- MDN — CSS transitions: https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_transitions/Using_CSS_transitions
- MDN — CSS scroll-driven animations: https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_scroll-driven_animations
- MDN — Intersection Observer API: https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API
- MDN — ::before / ::after pseudo-elements: https://developer.mozilla.org/en-US/docs/Web/CSS/Pseudo-elements
- MDN — z-index: https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_positioned_layout/Understanding_z-index
- MDN — CSS Grid layout: https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout/Realizing_common_layouts_using_grids
