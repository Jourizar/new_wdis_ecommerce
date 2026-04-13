# Roadmap: WDIS Brutalist-Futurist Redesign + Gallery

## Overview

Three phases transform the existing functional storefront into a visceral brand experience, then add a gallery feature backed by a new Medusa module. Phase 1 delivers the complete visual system — dark neon theme, brutalist design language, hero animations, and scroll reveals — making the site feel like the brand before a single new feature lands. Phase 2 builds the gallery's Medusa backend in isolation, establishing the data model, services, and API routes that Phase 3 depends on. Phase 3 closes the loop with the gallery admin UI and the public `/gallery` page, completing the full feature from admin upload to public masonry display.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [ ] **Phase 1: Visual System + Homepage** - Brutalist-futurist design system, hero animations, and scroll experience applied across the storefront
- [ ] **Phase 2: Gallery Backend Module** - Medusa gallery module with data model, service, migrations, and API routes
- [ ] **Phase 3: Gallery UI** - Gallery admin panel (upload, CRUD, drag-sort) and public `/gallery` storefront page

## Phase Details

### Phase 1: Visual System + Homepage
**Goal**: Visitors land on a site that feels viscerally on-brand — dark neon palette, brutalist layout, glitch hero, and scroll-triggered reveals across the storefront
**Depends on**: Nothing (first phase)
**Requirements**: VIS-01, VIS-02, VIS-03, VIS-04, VIS-05, VIS-06, HERO-01, HERO-02, HERO-03, HERO-04, SCRL-01, SCRL-02, SCRL-03
**Success Criteria** (what must be TRUE):
  1. The site renders a black base with neon cyan/pink accents and cream text on all pages — no remnant light/neutral palette visible
  2. Navigation and product cards display thick brutalist borders and Syne 800 display type; the grid structure reads as intentionally raw
  3. Hero headline is immediately visible on load (opacity: 1), then a CSS glitch effect plays on the headline and a CRT scanline sweep passes over the section
  4. Scrolling down from the hero triggers a parallax transition; product grid items animate in (fade/clip) as they enter the viewport
  5. A user who has `prefers-reduced-motion` enabled sees no animation — the layout and content are fully readable without motion
**Plans**: 3 plans
Plans:
- [ ] 01-01-PLAN.md — Global design system: dark theme activation, neon glow utilities, CRT scanline utilities, glitch keyframes (globals.css + tailwind.config.js + layout.tsx)
- [ ] 01-02-PLAN.md — Homepage hero + scroll animations: glitch headline, CRT fade, parallax scroll, product reveal (install motion, new client components)
- [ ] 01-03-PLAN.md — Component redesign: brutalist nav grid, mobile SideMenu dark styling, product card double-border
**UI hint**: yes

### Phase 2: Gallery Backend Module
**Goal**: A working Medusa gallery module exists with migrated database table, service layer, and admin + store API routes — ready for UI consumption
**Depends on**: Phase 1
**Requirements**: GMOD-01, GMOD-02, GMOD-03, GMOD-04, GMOD-05
**Success Criteria** (what must be TRUE):
  1. `GET /store/gallery` returns an array of published gallery items ordered by `sort_order` (verifiable via curl/Postman with a seeded item)
  2. `POST /admin/gallery` creates a gallery item; `PUT /admin/gallery/[id]` updates it; `DELETE /admin/gallery/[id]` removes it — all authenticated
  3. The gallery table exists in the database after running migrations (`npx medusa db:migrate` runs cleanly with no errors)
**Plans**: TBD

### Phase 3: Gallery UI
**Goal**: Admins can manage gallery items from the Medusa admin dashboard, and visitors can view the public masonry gallery at `/gallery`
**Depends on**: Phase 2
**Requirements**: GALL-01, GALL-02, GALL-03, GALL-04, GALL-05, GADM-01, GADM-02, GADM-03, GADM-04, GADM-05, GADM-06
**Success Criteria** (what must be TRUE):
  1. An admin can open the Medusa dashboard, navigate to the gallery section, upload an image with title + caption, and publish it — all without leaving the admin UI
  2. An admin can drag gallery items into a new order; refreshing the admin page shows the persisted order
  3. Visiting `/gallery` on the storefront shows all published items in a responsive CSS masonry grid (3 col desktop, 2 col tablet, 1 col mobile)
  4. Each gallery card displays the image, title, and caption; images load lazily with correct aspect ratios (no layout shift)
  5. After an admin publishes a new item, the public gallery page reflects the change within the ISR revalidation window — no redeploy required
**Plans**: TBD
**UI hint**: yes

## Progress

**Execution Order:**
Phases execute in numeric order: 1 → 2 → 3

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Visual System + Homepage | 0/3 | Not started | - |
| 2. Gallery Backend Module | 0/TBD | Not started | - |
| 3. Gallery UI | 0/TBD | Not started | - |
