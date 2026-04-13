---
phase: 01-visual-system-homepage
plan: 01
type: execute
wave: 1
depends_on: []
files_modified:
  - storefront/src/app/layout.tsx
  - storefront/src/styles/globals.css
  - storefront/tailwind.config.js
autonomous: true
requirements:
  - VIS-01
  - VIS-03
  - VIS-04
  - VIS-05
  - SCRL-03
  - HERO-02

must_haves:
  truths:
    - "Body background is #000000 / #111111 and body text is #EEEFC5 on all pages"
    - "Neon glow utility classes .text-glow-cyan and .text-glow-pink exist and are usable via className"
    - "CRT scanline classes .crt-scanlines and .crt-scan-pass exist as CSS utilities on the hero section only"
    - "Glitch keyframes glitch-burst-cyan and glitch-burst-pink are registered in Tailwind and animate correctly with steps()"
    - "All CSS animations are suppressed when prefers-reduced-motion: reduce is set"
  artifacts:
    - path: "storefront/src/app/layout.tsx"
      provides: "Dark mode activation — html element has data-mode=dark and class=dark"
    - path: "storefront/src/styles/globals.css"
      provides: "Neon glow utilities, CRT overlay utilities, scandown keyframe, reduced-motion reset, dark body base styles"
    - path: "storefront/tailwind.config.js"
      provides: "Glitch keyframes and animation definitions for use in Tailwind className"
  key_links:
    - from: "storefront/src/app/layout.tsx"
      to: "storefront/tailwind.config.js darkMode: class"
      via: "html className=dark activates dark: variants"
      pattern: "className.*dark"
    - from: "storefront/src/styles/globals.css"
      to: "@layer utilities"
      via: "text-glow-* and crt-* classes defined in @layer utilities — required for Tailwind v3 purging"
      pattern: "@layer utilities"
---

<objective>
Establish the global design system foundation: dark theme activation, neon glow CSS utilities, CRT scanline overlay utilities, and glitch animation keyframes registered in Tailwind.

Purpose: Every subsequent plan depends on these foundations being in place. The dark body style, neon glow classes, and Tailwind keyframes are referenced across Plan 02 (hero) and Plan 03 (nav/cards). Nothing that uses them can execute first.

Output: Three files modified — layout.tsx activates dark mode, globals.css gains neon + CRT utilities + reduced-motion reset, tailwind.config.js gains glitch keyframes.
</objective>

<execution_context>
@$HOME/.claude/get-shit-done/workflows/execute-plan.md
@$HOME/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/phases/01-visual-system-homepage/RESEARCH.md

<interfaces>
<!-- Key facts extracted from the codebase. Use these directly — no exploration needed. -->

From storefront/src/app/layout.tsx (current state):
```tsx
// Line 24 — needs both attributes changed:
<html lang="en" data-mode="light">
// body has: className={`${spaceGrotesk.variable} ${syne.variable}`}
// No class="dark" present. No bg/text classes on body.
```

From storefront/tailwind.config.js (current state):
```js
darkMode: "class",  // dark mode is class-based — adding class="dark" to <html> activates it
// Brand colors confirmed present:
brand: { purple: "#77269A", cyan: "#51D6FF", pink: "#EC69D4", slate: "#5F5980", black: "#000000", cream: "#EEEFC5" }
// theme.extend.keyframes already has: ring, fade-in-right, fade-in-top, fade-out-top,
//   accordion-slide-up, accordion-slide-down, enter, leave, slide-in
// theme.extend.animation already has matching entries
// fontFamily.display: ["var(--font-display)", ...] — Syne is already wired
```

From storefront/src/styles/globals.css (current state):
```css
// Has @layer utilities block with: no-scrollbar, input label transitions, autofill reset
// Has @layer components block with: .content-container, .contrast-btn, text size classes
// NO existing text-shadow utilities. NO neon glow. NO CRT classes. NO glitch keyframes.
// Imports: @import "tailwindcss/base|components|utilities" — Tailwind v3 style
```

CRITICAL CONSTRAINT: Tailwind v3 — text-shadow-* utility classes DO NOT EXIST.
All text-shadow must go in globals.css @layer utilities or inline style props.
Do NOT write text-shadow-[...] as a Tailwind class anywhere.
</interfaces>
</context>

<tasks>

<task type="auto">
  <name>Task 1: Activate dark mode in layout.tsx + apply dark body base styles to globals.css</name>
  <files>
    storefront/src/app/layout.tsx,
    storefront/src/styles/globals.css
  </files>
  <action>
**layout.tsx change:**
Find the `<html lang="en" data-mode="light">` tag on line 24 and change it to:
```tsx
<html lang="en" data-mode="dark" className="dark">
```
Also update the `<body>` tag from:
```tsx
<body className={`${spaceGrotesk.variable} ${syne.variable}`}>
```
to:
```tsx
<body className={`${spaceGrotesk.variable} ${syne.variable} bg-black text-brand-cream antialiased`}>
```
This activates Tailwind's `darkMode: "class"` and sets the base dark theme. The `@medusajs/ui-preset` injects its own CSS variables for checkout/account components — do NOT override `--fg-base` or `--bg-base` CSS variables. Scope visual brand styling to custom components only in this phase. The Medusa UI component dark-mode issue is deferred.

**globals.css changes:**
Append the following blocks INSIDE the existing `@layer utilities` block (after the last existing utility rule, before the closing `}`):

```css
  /* === BRAND BASE OVERRIDE === */
  /* Ensure dark background is applied even if Tailwind purges the class */
  /* Note: bg-black and text-brand-cream on <body> handle this — this is a safety fallback */

  /* === NEON GLOW UTILITIES (Tailwind v3 — no text-shadow utility class exists) === */
  /* VIS-04: applied to accent headings, nav logo, glitch pseudo-elements */
  .text-glow-cyan {
    text-shadow: 0 0 10px #51D6FF, 0 0 30px #51D6FF, 0 0 60px rgba(81, 214, 255, 0.5);
  }
  .text-glow-pink {
    text-shadow: 0 0 10px #EC69D4, 0 0 30px #EC69D4, 0 0 60px rgba(236, 105, 212, 0.5);
  }
  .text-glow-cream {
    text-shadow: 0 0 20px rgba(238, 239, 197, 0.25), 0 0 60px rgba(238, 239, 197, 0.12);
  }

  /* === CRT SCANLINE OVERLAY (VIS-05, HERO-03) — hero section only, NOT global === */
  /* Apply .crt-scanlines to the hero <section> or its outermost wrapper div */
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

  /* Animated CRT scan pass — single cyan beam moving down */
  /* Apply .crt-scan-pass to the same element as .crt-scanlines */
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
```

Then add AFTER the closing `}` of `@layer utilities`, a new block:

```css
/* Scandown keyframe — must be outside @layer utilities to avoid Tailwind purge issues */
@keyframes scandown {
  0%   { background-position: 0 0; }
  100% { background-position: 0 100%; }
}

/* === REDUCED MOTION SAFETY NET (SCRL-03) === */
/* Suppresses all CSS-keyframe animations for users with motion sensitivity */
/* Motion library components handle their own reduced-motion via useReducedMotion */
@media (prefers-reduced-motion: reduce) {
  .crt-scan-pass::after {
    animation: none;
  }
  .glitch-title::before,
  .glitch-title::after {
    animation: none !important;
  }
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

IMPORTANT: The `*` blanket animation reset at the end is a safety net. The `!important` overrides
are intentional — this media query block should override everything. The Motion library's
`useReducedMotion` hook is also used in Plan 02 components as a second layer of protection.
  </action>
  <verify>
    Start the dev server with `cd storefront && yarn dev` and open http://localhost:8000 in a browser.
    The page background must be black (#000000) and body text must be cream (#EEEFC5).
    In DevTools, inspect the `<html>` element — it must have `data-mode="dark"` and `class="dark"`.
    In DevTools, inspect the `<body>` element — it must have `bg-black text-brand-cream` classes.
    Run `grep -n "text-glow-cyan\|crt-scanlines\|scandown\|prefers-reduced-motion" storefront/src/styles/globals.css`
    to confirm all four key additions are present.
  </verify>
  <done>
    html element has data-mode="dark" and class="dark".
    Body is bg-black text-brand-cream antialiased.
    globals.css @layer utilities contains .text-glow-cyan, .text-glow-pink, .text-glow-cream,
    .crt-scanlines, .crt-scan-pass. @keyframes scandown defined. prefers-reduced-motion block present.
    Site renders dark background with cream text on page load.
  </done>
</task>

<task type="auto">
  <name>Task 2: Add glitch keyframes and animations to tailwind.config.js</name>
  <files>
    storefront/tailwind.config.js
  </files>
  <action>
In `storefront/tailwind.config.js`, locate the `keyframes` block inside `theme.extend` (currently ends with the `"slide-in"` keyframe). Add the following four glitch keyframe entries to the `keyframes` object:

```js
// HERO-02: Glitch animation keyframes — steps() timing is mandatory for digital jump effect
// glitch-cyan: continuous sweep (used only during glitch-active state if needed)
"glitch-cyan": {
  "0%":   { clipPath: "inset(20% 0 60% 0)", transform: "translateX(-3px)" },
  "25%":  { clipPath: "inset(60% 0 10% 0)", transform: "translateX(3px)" },
  "50%":  { clipPath: "inset(40% 0 30% 0)", transform: "translateX(-2px)" },
  "75%":  { clipPath: "inset(80% 0 5% 0)", transform: "translateX(4px)" },
  "100%": { clipPath: "inset(20% 0 60% 0)", transform: "translateX(-3px)" },
},
// glitch-pink: continuous sweep offset from cyan
"glitch-pink": {
  "0%":   { clipPath: "inset(50% 0 30% 0)", transform: "translateX(2px)" },
  "25%":  { clipPath: "inset(10% 0 70% 0)", transform: "translateX(-4px)" },
  "50%":  { clipPath: "inset(70% 0 10% 0)", transform: "translateX(3px)" },
  "75%":  { clipPath: "inset(30% 0 50% 0)", transform: "translateX(-2px)" },
  "100%": { clipPath: "inset(50% 0 30% 0)", transform: "translateX(2px)" },
},
// glitch-burst-cyan: idle 90% of time, bursts for 6% — avoids fatigue
"glitch-burst-cyan": {
  "0%, 89%, 100%": { clipPath: "inset(0 0 0 0)", transform: "translateX(0)" },
  "90%": { clipPath: "inset(10% 0 80% 0)", transform: "translateX(-4px)" },
  "92%": { clipPath: "inset(70% 0 5% 0)", transform: "translateX(3px)" },
  "94%": { clipPath: "inset(30% 0 60% 0)", transform: "translateX(-2px)" },
  "96%": { clipPath: "inset(0 0 0 0)", transform: "translateX(0)" },
},
// glitch-burst-pink: offset from cyan burst for stereo effect
"glitch-burst-pink": {
  "0%, 91%, 100%": { clipPath: "inset(0 0 0 0)", transform: "translateX(0)" },
  "92%": { clipPath: "inset(60% 0 20% 0)", transform: "translateX(3px)" },
  "94%": { clipPath: "inset(20% 0 65% 0)", transform: "translateX(-3px)" },
  "96%": { clipPath: "inset(0 0 0 0)", transform: "translateX(0)" },
},
```

In the `animation` object (inside `theme.extend`), add after the last existing entry:

```js
// HERO-02: Glitch animations — steps() is mandatory, NOT ease/linear
// steps(4) = 4 discrete frames (digital jump), steps(1) = instant snap
"glitch-cyan":       "glitch-cyan 0.4s steps(4) infinite",
"glitch-pink":       "glitch-pink 0.3s steps(3) infinite",
"glitch-burst-cyan": "glitch-burst-cyan 5s steps(1) infinite",
"glitch-burst-pink": "glitch-burst-pink 5s steps(1) 0.15s infinite",
```

After editing, verify the file is valid JavaScript by running:
`cd storefront && node -e "require('./tailwind.config.js'); console.log('OK')"` — must print "OK" with no errors.

DO NOT use `steps()` with commas inside Tailwind animation strings if they conflict with the
shorthand syntax. The format `"name duration timing-function delay"` is standard CSS animation
shorthand and is correctly handled by Tailwind's animation utilities.
  </action>
  <verify>
    `cd storefront && node -e "require('./tailwind.config.js'); console.log('OK')"` prints "OK".
    `grep -n "glitch-burst-cyan\|glitch-burst-pink" storefront/tailwind.config.js` shows both
    the keyframe definition and the animation shorthand entries.
    After saving, the Next.js dev server should hot-reload without errors in the terminal.
  </verify>
  <done>
    tailwind.config.js contains four glitch keyframe definitions (glitch-cyan, glitch-pink,
    glitch-burst-cyan, glitch-burst-pink) and four corresponding animation entries.
    File passes `node -e "require('./tailwind.config.js')"` validation. Dev server runs without
    config parse errors.
  </done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| globals.css → browser rendering engine | CSS injected into all pages — malformed rules silently fail and break styles site-wide |
| tailwind.config.js → Tailwind JIT compiler | Invalid JS syntax in config crashes the build; unknown keyframe names are silently ignored |
| class="dark" on html → @medusajs/ui-preset | Medusa UI components use light-mode CSS variables; dark class activation may cause contrast failures in checkout/account UI |

## STRIDE Threat Register

| Threat ID | Category | Component | Disposition | Mitigation Plan |
|-----------|----------|-----------|-------------|-----------------|
| T-01-01 | Tampering | globals.css @layer utilities | mitigate | All CSS utilities scoped to @layer utilities — purged by Tailwind if unused, no global side effects beyond what's explicitly applied |
| T-01-02 | Denial of Service | `*` animation reset in prefers-reduced-motion | accept | The `!important` blanket reset affects only users with motion preference set; intentional accessibility measure |
| T-01-03 | Elevation of Privilege | class="dark" activating Tailwind dark: variants on Medusa UI components | mitigate | Phase 1 only styles custom components (hero, nav, cards) with brand tokens. Medusa UI component dark overrides deferred. Monitor checkout/account pages for broken contrast after this change. |
| T-01-04 | Information Disclosure | CRT scanline z-index 20-21 obscuring checkout UI if misapplied | mitigate | .crt-scanlines and .crt-scan-pass classes defined but NOT applied in this plan — applied only to hero section in Plan 02. Mitigated by scoped application pattern. |
</threat_model>

<verification>
1. Visit http://localhost:8000 — body must be black background, cream text
2. Inspect `<html>` in DevTools: `data-mode="dark"` and `class="dark"` must both be present
3. Visit http://localhost:8000/store, /cart, /account — these pages must not be visually broken (Medusa UI components may still show light backgrounds — that is acceptable and expected for Phase 1)
4. In browser console: `document.documentElement.classList.contains('dark')` must return `true`
5. Run `node -e "require('./storefront/tailwind.config.js'); console.log('OK')"` from project root — must print OK
6. Create a test element in the browser console: `document.body.style.cssText = ""` then check computed styles show the dark base from Tailwind classes
7. Set `prefers-reduced-motion: reduce` in DevTools Rendering tab — confirm no animations play on the page
</verification>

<success_criteria>
- html element: `data-mode="dark" class="dark"` confirmed in DOM
- body: `bg-black text-brand-cream antialiased` classes confirmed in DOM
- globals.css: `.text-glow-cyan`, `.text-glow-pink`, `.text-glow-cream` defined in @layer utilities
- globals.css: `.crt-scanlines::before` and `.crt-scan-pass::after` defined with correct repeating-linear-gradient and animation
- globals.css: `@keyframes scandown` defined outside @layer utilities
- globals.css: `@media (prefers-reduced-motion: reduce)` block suppresses all animations
- tailwind.config.js: `glitch-burst-cyan` and `glitch-burst-pink` keyframes present (used by Plan 02)
- tailwind.config.js: all four `animation` entries present with `steps()` timing
- Dev server starts and hot-reloads without errors after all changes
</success_criteria>

<output>
After completion, create `.planning/phases/01-visual-system-homepage/01-01-SUMMARY.md` with:
- Files modified and key changes made
- Confirmed dark mode is class-based (html.dark)
- Neon glow class names (.text-glow-cyan, .text-glow-pink, .text-glow-cream) — for reference by Plan 02 and Plan 03
- CRT class names (.crt-scanlines, .crt-scan-pass) — for reference by Plan 02
- Glitch animation names (animate-glitch-burst-cyan, animate-glitch-burst-pink) — for reference by Plan 02
- Any issues encountered with @medusajs/ui-preset color variable conflicts
</output>
