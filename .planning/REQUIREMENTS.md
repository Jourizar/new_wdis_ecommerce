# Requirements: WDIS Ecommerce — Brutalist-Futurist Redesign + Gallery

**Defined:** 2026-04-12
**Core Value:** Customers feel the brand identity the moment the page loads — the site should be visceral, not just functional.

## v1 Requirements

### Visual Theme

- [ ] **VIS-01**: Site uses dark base (#000000/#111111) with neon cyan (#51D6FF) and neon pink (#EC69D4) accents and cream (#EEEFC5) body text throughout
- [ ] **VIS-02**: Navigation displays in loud brutalist style — thick exposed borders, heavy Syne display type, raw grid structure visible
- [ ] **VIS-03**: Typography uses Syne at maximum weight (800) for all display headings with `leading-none` and viewport-responsive sizing
- [ ] **VIS-04**: Neon glow effects (text-shadow + box-shadow) applied to key accent elements using brand cyan and pink
- [ ] **VIS-05**: CRT scanline overlay renders on hero section via pure CSS pseudo-element (no JS, `pointer-events: none`)
- [ ] **VIS-06**: Product cards and interactive elements use brutalist double-border / offset-border pattern with thick strokes

### Homepage Hero

- [ ] **HERO-01**: Hero section renders LCP element (headline + hero image) at `opacity: 1` in initial HTML — glitch is an overlay, not a reveal
- [ ] **HERO-02**: Glitch text effect plays on hero headline using CSS keyframes with `steps()` timing and `::before`/`::after` pseudo-elements in cyan and pink
- [ ] **HERO-03**: CRT scanline animated pass plays on hero load (moving gradient via CSS animation)
- [ ] **HERO-04**: Hero transitions into parallax scroll experience using `motion` (`useScroll` + `useTransform`) — compositor-threaded, no React re-renders on scroll

### Scroll Experience

- [ ] **SCRL-01**: Product grid items animate in with scroll-triggered reveals as they enter viewport (`motion` `whileInView` or IntersectionObserver + CSS)
- [ ] **SCRL-02**: Content loads progressively as user scrolls — no above-fold content blocking below-fold paint
- [ ] **SCRL-03**: All scroll animations respect `prefers-reduced-motion: reduce` media query

### Gallery — Public

- [ ] **GALL-01**: `/gallery` route exists in storefront nav and is publicly accessible
- [ ] **GALL-02**: Gallery page renders published photos in CSS columns masonry layout (3 columns desktop, 2 tablet, 1 mobile)
- [ ] **GALL-03**: Each gallery item displays image, title, and caption
- [ ] **GALL-04**: Gallery page uses ISR with a reasonable revalidation window so new published items appear without full redeploy
- [ ] **GALL-05**: Gallery images use native `<img loading="lazy">` for correct masonry aspect ratio handling (not next/image)

### Gallery — Admin

- [ ] **GADM-01**: Gallery admin page exists in Medusa admin dashboard (file-system route at `src/admin/routes/gallery/page.tsx`)
- [ ] **GADM-02**: Admin can upload an image file; image stored via Medusa file provider and URL saved to gallery item record
- [ ] **GADM-03**: Admin can set title and caption text for each gallery item
- [ ] **GADM-04**: Admin can toggle gallery items between draft and published states
- [ ] **GADM-05**: Admin can reorder gallery items via drag-and-drop (`@dnd-kit/sortable`); `sort_order` field persists to DB
- [ ] **GADM-06**: Admin can delete gallery items

### Gallery — Backend

- [ ] **GMOD-01**: Gallery Medusa module exists at `src/modules/gallery/` with model, service, and registration in `medusa-config.ts`
- [ ] **GMOD-02**: Gallery data model includes: `id`, `title`, `caption`, `image_url`, `sort_order`, `published`, `created_at`, `updated_at`
- [ ] **GMOD-03**: Admin API routes exist: `GET/POST /admin/gallery`, `PUT/DELETE /admin/gallery/[id]`
- [ ] **GMOD-04**: Store API route exists: `GET /store/gallery` returns published items ordered by `sort_order`
- [ ] **GMOD-05**: MikroORM migration created and runs successfully for gallery table

## v2 Requirements

### Gallery Enhancements

- **GALL-V2-01**: Gallery items support category/tag filtering on public page
- **GALL-V2-02**: Lightbox modal opens full-size image on click
- **GALL-V2-03**: Gallery supports video items (not just images)

### Homepage Enhancements

- **HOME-V2-01**: Custom cursor effect on hero
- **HOME-V2-02**: Noise/grain texture overlay on hero for added texture
- **HOME-V2-03**: Horizontal scroll section for featured products

### Animation Enhancements

- **ANIM-V2-01**: Page transition animations between routes
- **ANIM-V2-02**: Cart/add-to-cart micro-animations

## Out of Scope

| Feature | Reason |
|---------|--------|
| Font changes | Keep Space Grotesk + Syne — already installed, on-brand |
| Backend commerce changes | This milestone is frontend + gallery only |
| New checkout/cart UI | Commerce flow must remain functional — zero animation during purchase |
| Scanline/glitch on product images | Hurts product clarity; only on hero section |
| Native CSS masonry (`masonry` value) | Experimental, not production-safe in 2026 |
| GSAP | `motion` package covers all needs; GSAP adds complexity for no gain here |
| Real-time admin push for gallery | ISR revalidation is sufficient |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| VIS-01 | Phase 1 | Pending |
| VIS-02 | Phase 1 | Pending |
| VIS-03 | Phase 1 | Pending |
| VIS-04 | Phase 1 | Pending |
| VIS-05 | Phase 1 | Pending |
| VIS-06 | Phase 1 | Pending |
| HERO-01 | Phase 1 | Pending |
| HERO-02 | Phase 1 | Pending |
| HERO-03 | Phase 1 | Pending |
| HERO-04 | Phase 1 | Pending |
| SCRL-01 | Phase 1 | Pending |
| SCRL-02 | Phase 1 | Pending |
| SCRL-03 | Phase 1 | Pending |
| GMOD-01 | Phase 2 | Pending |
| GMOD-02 | Phase 2 | Pending |
| GMOD-03 | Phase 2 | Pending |
| GMOD-04 | Phase 2 | Pending |
| GMOD-05 | Phase 2 | Pending |
| GALL-01 | Phase 3 | Pending |
| GALL-02 | Phase 3 | Pending |
| GALL-03 | Phase 3 | Pending |
| GALL-04 | Phase 3 | Pending |
| GALL-05 | Phase 3 | Pending |
| GADM-01 | Phase 3 | Pending |
| GADM-02 | Phase 3 | Pending |
| GADM-03 | Phase 3 | Pending |
| GADM-04 | Phase 3 | Pending |
| GADM-05 | Phase 3 | Pending |
| GADM-06 | Phase 3 | Pending |

**Coverage:**
- v1 requirements: 29 total (note: original doc stated 24 — actual count from listed requirements is 29)
- Mapped to phases: 29/29
- Unmapped: 0

---
*Requirements defined: 2026-04-12*
*Last updated: 2026-04-12 after roadmap creation — full traceability populated*
