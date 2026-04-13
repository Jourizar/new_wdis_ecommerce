---
plan: 01-02
phase: 01-visual-system-homepage
status: complete
---

# Summary: Hero Animations + Scroll Reveals

## What was built
- `motion` v12.38.0 installed in storefront
- `GlitchTitle.tsx` — absolute overlay with cyan/pink glitch pseudo-elements, deferred until after hydration via useState(mounted), aria-hidden
- `CRTFade.tsx` — fades scan-pass overlay opacity 1→0 over 2s after mount
- `HeroParallax.tsx` — useScroll + useTransform parallax (bg 30%, fg 10%), compositor-threaded
- `hero/index.tsx` — rewritten as Server Component shell; static `<span>WDIS</span>` in h1 for LCP, dynamic imports ssr:false for all animated children
- `reveal/index.tsx` — whileInView Reveal component, viewport once:true, useReducedMotion guard
- `product-rail/index.tsx` — each `<li>` wrapped in `<Reveal delay={index * 0.08}>`
- `page.tsx` — metadata updated to WDIS branding, UpcomingDrops added
- `footer/index.tsx` — dark bg, WDIS branding

## Commits
- f371da3: install motion + create GlitchTitle/CRTFade/HeroParallax
- 8fb2e00: wire hero shell + Reveal component + product-rail
- 8f114f4: page metadata, footer branding, UpcomingDrops

## Key decisions
- GlitchTitle is purely an overlay (position absolute, aria-hidden) — base `<span>WDIS</span>` stays static in SSR HTML per HERO-01
- framer-motion not conflicting (motion coexists cleanly)

## Awaiting
Human checkpoint in plan 01-03 — visual verification of nav, cards, hero animations.
