# WDIS Ecommerce Site

## What This Is

A headless ecommerce storefront built on Medusa v2 + Next.js 15, selling streetwear/merch with timed product drops. The next milestone transforms the frontend into a dark, loud brutalist-futurist experience with immersive homepage animations, scroll-triggered reveals, and a brand gallery page managed from the admin panel.

## Core Value

Customers feel the brand identity the moment the page loads — the site should be visceral, not just functional.

## Requirements

### Validated

- ✓ Product catalog + PDP — existing Medusa storefront
- ✓ Cart + checkout with Stripe — existing
- ✓ Merch Events (timed drops) — custom Medusa module, admin UI + storefront display
- ✓ Admin dashboard with merch drop management — existing Medusa admin extension
- ✓ Region/country routing — existing middleware

### Active

- [ ] Dark + neon visual theme — black base (#000000), cyan (#51D6FF) + pink (#EC69D4) neon accents, cream (#EEEFC5) text; replace current light/neutral aesthetic
- [ ] Loud brutalist design language — thick exposed borders, raw grid, intentionally misaligned elements, heavy Syne display type
- [ ] Homepage hero with glitch + scanline intro animation, transitioning into parallax scroll
- [ ] Scroll-triggered element reveals — elements animate in (fade/slide/clip) as they enter viewport
- [ ] Lazy-loading content on scroll — progressive content load as user scrolls
- [ ] /gallery page — masonry grid of brand photos, publicly accessible
- [ ] Gallery admin panel — upload image, set title + caption, reorder/sort, publish/draft toggle; follows merch-events admin pattern

### Out of Scope

- New fonts — keep Space Grotesk (body) + Syne (display), already installed and on-brand
- Backend commerce changes — this milestone is frontend + gallery feature only
- Mobile-only layout overhaul — responsive updates follow the desktop-first redesign

## Context

**Existing stack:** Medusa v2 backend (port 9000) + Next.js 15 App Router storefront (port 8000). Tailwind CSS with custom brand palette already defined. Fonts Space Grotesk + Syne already loaded via `--font-sans` / `--font-display` CSS vars.

**Admin pattern to follow:** Gallery admin should mirror the Merch Events admin extension at `src/admin/routes/merch-events/page.tsx` — file-system routing within Medusa admin, JWT auth, image upload via `/admin/uploads`, CRUD via custom API routes.

**Animation tooling:** No animation library currently installed. Will need to choose between Framer Motion (rich but heavy) or GSAP (powerful, MIT for non-commercial) or CSS-only approach.

**Gallery data storage:** Needs a new Medusa module (like merch-events) with its own model, service, and API routes for gallery items. Image files go through Medusa's existing file provider (S3/local).

## Constraints

- **Tech Stack**: Next.js 15 App Router + Tailwind + Medusa v2 — no framework changes
- **Fonts**: Space Grotesk + Syne — keep existing, no new font licenses needed
- **Admin Pattern**: New gallery module must follow existing Medusa module/admin-extension patterns for consistency
- **Performance**: Animations must not tank LCP — hero glitch runs after initial paint; lazy load is critical

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Dark + neon color scheme | Matches loud brutalist-futurist direction; black base lets neon accents pop | — Pending |
| Keep Space Grotesk + Syne | Already installed, Syne works well as heavy display face for brutalist style | — Pending |
| Gallery as Medusa module | Consistent with merch-events pattern; admin auth + file upload already solved | — Pending |
| Animation library TBD | Need to evaluate Framer Motion vs GSAP vs CSS for performance vs capability | — Pending |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-04-12 after initialization*
