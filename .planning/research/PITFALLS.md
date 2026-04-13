# Domain Pitfalls

**Project:** WDIS Ecommerce — Frontend Redesign + Gallery Module
**Researched:** 2026-04-12
**Scope:** Performance/scroll animation pitfalls (Next.js 15) + Medusa v2 module pitfalls

---

## HIGH Risk Pitfalls

Mistakes that cause rewrites, broken deploys, or Core Web Vitals failures.

---

### [HIGH-1] Hero Animation Tanks LCP Before First Paint

**What goes wrong:** The glitch/scanline intro animation starts before the LCP element (hero heading or background image) has been painted. If the animation modifies `opacity`, `clip-path`, or `visibility` on the element that Chrome picks as the LCP candidate — or if a blocking CSS animation delays its initial render — LCP score blows past the 2.5s "good" threshold.

**Why it happens:** Browsers measure LCP against the element's *first render*, not its animated-in state. If the LCP candidate starts hidden (`opacity: 0`, `clip-path: inset(100%)`, `visibility: hidden`) and becomes visible only after a JS-driven animation fires, the timer keeps running until that reveal. Heavy animation libraries initializing on the main thread before hydration make this worse.

**Specific risk for this project:** The hero glitch + scanline animation is described as an "intro animation transitioning into parallax." If GSAP or Framer Motion begins this sequence synchronously on mount and the hero heading/image is the LCP element, the 300–800ms library init + animation delay gets counted in LCP. PROJECT.md explicitly flags this: "Animations must not tank LCP — hero glitch runs after initial paint."

**Consequences:** Google Search ranking penalty. CrUX field data degrades over real users. Hard to fix after launch because it requires changing animation architecture, not just tuning.

**Prevention:**
1. Render the LCP candidate at full visibility (`opacity: 1`, no `clip-path`) in the initial HTML. The glitch animation should be an *overlay* effect (scanlines, noise) not a reveal of the element itself.
2. Mark the hero heading/image as `fetchpriority="high"` if it is an `<img>`. Never `loading="lazy"` on LCP images.
3. If using GSAP: use `gsap.registerPlugin()` inside a `useEffect` with `{ once: true }` and start the animation only after `document.readyState === 'complete'` or a `requestIdleCallback`.
4. If using Framer Motion: set `initial={{ opacity: 1 }}` on the LCP element and apply the glitch via a separate overlay `<div>` with its own animation.
5. Verify with Lighthouse in CI: target LCP < 2.5s on throttled mobile.

**Detection:** Chrome DevTools Performance panel → "LCP" marker. Lighthouse "Largest Contentful Paint" report. Check which element Chrome identifies as the LCP candidate before assuming.

---

### [HIGH-2] localStorage JWT Scan — Fragile Auth That Silently Breaks

**What goes wrong:** The existing `getAuthHeaders()` function in `src/admin/routes/merch-events/page.tsx` scans localStorage for any string starting with `"ey"` that contains a dot. This is a heuristic, not a contract. It works today but is a brittle dependency on Medusa's internal storage key, which is not part of the public API.

**Why it happens:** Medusa v2 admin uses a session cookie (`medusa-admin-session`) for admin authentication when accessed through the admin dashboard iframe. The localStorage JWT approach exists because the codebase had no better pattern available when merch-events was built. The four hardcoded key names (`medusa_auth_token`, `medusa-auth-token`, `_medusa_jwt`, `medusa_dashboard_token`) are all guesses — none is the actual key Medusa v2 uses.

**Specific risk for this project:** The gallery admin extension will duplicate this pattern. If Medusa changes its auth storage key in a patch version (which is an internal implementation detail and can change without a semver bump), every admin extension that does localStorage scanning breaks silently — the API returns 401, and the admin UI shows a generic error.

**The actual Medusa v2 admin auth mechanism:** Medusa v2's admin dashboard is a Vite React SPA. Custom admin route extensions run *inside* that same SPA context. The admin app already has an authenticated `fetch` wrapper. The correct approach is to use `credentials: "include"` on fetch calls to the Medusa backend, because the admin session cookie (`HttpOnly`) is sent automatically by the browser on same-origin requests. The `Authorization: Bearer` header is only needed for non-cookie flows (e.g., headless API clients). The existing code already sets `credentials: "include"` — so the localStorage scan may be entirely redundant and the auth already works via the cookie.

**Consequences:** Gallery admin page returns 401 after a Medusa upgrade. Developer has to hunt down the new localStorage key. Pattern proliferates across modules.

**Prevention:**
1. Remove `getAuthHeaders()` from the gallery admin extension entirely. Keep only `credentials: "include"` on fetch calls.
2. Test: log out of admin, log back in, open the gallery page. If the CRUD calls work with only `credentials: "include"` and no `Authorization` header, the cookie-based auth is sufficient.
3. If a Bearer token is genuinely required (e.g., calling from outside the admin SPA), use Medusa's `@medusajs/js-sdk` initialized with `apiKey` or `token` from the session, not a localStorage scan.
4. The gallery admin extension should use the exact same `apiFetch` pattern as merch-events but strip the auth header injection and validate it works.

**Detection:** Network tab in DevTools — if the request to `/admin/gallery` includes a `Cookie: medusa-admin-session=...` header (set by the browser), cookie auth is working. If the request works without the `Authorization` header, the localStorage scan was never necessary.

---

### [HIGH-3] MikroORM Migration Not Generated / Not Run Before First Request

**What goes wrong:** The gallery module defines a MikroORM model via `model.define()` from `@medusajs/framework/utils`. Medusa does NOT auto-create tables. If you start the server without generating and running the migration, every gallery service call throws a PostgreSQL "relation does not exist" error.

**Why it happens:** Medusa v2 separates `db:generate` (creates the migration file) and `db:migrate` (runs it). New developers (or CI pipelines) that just run `medusa develop` without the migration step get a runtime crash, not a startup warning. The module registers fine, the service resolves fine — it only crashes on the first database operation.

**Specific risk for this project:** The existing merch-events module almost certainly required this same two-step. The gallery module will need it again. Easy to forget in a dev handoff or a fresh environment setup.

**Consequences:** Server starts, looks healthy, first admin page load → 500 error. Database errors logged but no clear pointer to "run migration."

**Prevention:**
1. After creating `src/modules/gallery/models/gallery-image.ts`, immediately run:
   ```bash
   npx medusa db:generate gallery_module
   npx medusa db:migrate
   ```
2. Add to `README` or dev setup docs: new modules require migration generation and run.
3. In CI: add `npx medusa db:migrate` to the test/build pipeline before running integration tests.
4. The module key name passed to `db:generate` must exactly match the `Module(KEY, ...)` second argument in `index.ts`. A mismatch means migration generates for a different namespace and the gallery table never gets created.

**Detection:** `medusa develop` startup log shows no migration error; first API call to `/admin/gallery` returns `500` with a PostgreSQL relation error in server logs.

---

### [HIGH-4] `will-change` Layer Explosion on Scroll-Animated Gallery Grid

**What goes wrong:** Applying `will-change: transform` (or `transform: translateZ(0)` / `transform3d(0,0,0)`) to every gallery image card to "enable GPU acceleration" creates one compositor layer per card. A masonry grid of 50+ images means 50+ GPU layers held in VRAM simultaneously.

**Why it happens:** Developers add `will-change: transform` to cards that are about to animate in via IntersectionObserver reveals. The intent is correct for the moment of animation — but if the style persists in CSS (not added/removed dynamically), every card that is in the DOM holds a compositor layer even when off-screen and not animating.

**Specific risk for this project:** The gallery page is a masonry grid of brand photos. If each card gets permanent `will-change: transform` for its reveal animation, and the gallery grows to 100+ images, GPU memory pressure on mid-range mobile devices causes frame drops and — paradoxically — slower animation than no GPU promotion at all.

**Consequences:** Janky scroll on mobile. GPU memory warnings in Chrome DevTools Layers panel. The "performance optimization" makes things worse.

**Prevention:**
1. Only apply `will-change: transform` immediately before the animation starts (via JS, adding a class), and remove it when the animation ends.
2. Prefer using CSS `@keyframes` with `transform` and `opacity` — these animate on the compositor thread without requiring explicit `will-change` for `opacity` and `transform`.
3. For IntersectionObserver reveals: add a class like `.is-revealing` that carries `will-change: transform` when `isIntersecting`, remove it in the `animationend` event handler.
4. Keep compositor layer count under ~20 at any given scroll position — check Chrome DevTools → More Tools → Layers.

**Detection:** Chrome DevTools → More Tools → Layers panel. High layer count (>30 on a single page) with small GPU memory budget = risk. Paint profiler showing per-frame GPU texture uploads = confirmed problem.

---

## MEDIUM Risk Pitfalls

Mistakes that cause bugs, performance degradation, or failed features — fixable without rewrites.

---

### [MED-1] Scroll Event Listeners Blocking the Main Thread (Parallax)

**What goes wrong:** Attaching `window.addEventListener('scroll', handler)` without `{ passive: true }` forces the browser to wait for the handler to complete before scrolling — preventing the compositor from scrolling freely. Even with `passive: true`, a heavy handler running on every scroll tick (60/120fps) causes main thread jank.

**Why it happens:** Parallax effects naturally want to update element positions on every scroll frame. The naive approach: `window.addEventListener('scroll', () => { element.style.transform = ... })`. This fires synchronously on the scroll thread and causes layout thrashing if any `getBoundingClientRect()` or `offsetTop` reads happen inside it.

**Specific risk for this project:** The homepage hero transitions into a parallax scroll. If this is implemented with scroll event listeners rather than CSS scroll-driven animations or a rAF loop, and reads `scrollY` + writes `style.transform` in the same tick, it triggers layout-paint-composite on every frame.

**Prevention:**
1. **Preferred (2025):** CSS scroll-driven animations via `animation-timeline: scroll()` — zero JavaScript, compositor-thread only. Safari 26+ support means this works for the majority of users with a `@supports` fallback.
2. **Fallback / JS parallax:** Use `requestAnimationFrame` with a dirty-flag pattern — read `scrollY` outside rAF, batch all DOM writes inside rAF. Never read layout properties inside the rAF write phase.
3. Always use `{ passive: true }` on scroll listeners. If `preventDefault()` is needed, use a different event.
4. For GSAP ScrollTrigger: it handles rAF batching internally — this pitfall applies to hand-rolled scroll handlers, not GSAP.

**Example of the correct rAF pattern:**
```js
let scrollY = 0
let rafPending = false

window.addEventListener('scroll', () => { scrollY = window.scrollY }, { passive: true })

function onFrame() {
  rafPending = false
  heroEl.style.transform = `translateY(${scrollY * 0.3}px)`
}

window.addEventListener('scroll', () => {
  if (!rafPending) { rafPending = true; requestAnimationFrame(onFrame) }
}, { passive: true })
```

---

### [MED-2] CSS Scroll-Driven Animations — Firefox / Safari Partial Support

**What goes wrong:** CSS scroll-driven animations (`animation-timeline: scroll()`, `@scroll-timeline`) are fully supported in Chrome/Edge 115+ and Safari 26+ (released 2025), but Firefox is still behind a flag as of early 2026. The exact Safari version mapping to "26+" means users on Safari < 26 (iOS 17 and earlier) get no animation — acceptable for progressive enhancement but not if the layout depends on the animated state.

**Why it happens:** The spec was finalized in Chrome 115 (mid-2023), Safari caught up in 2025, Firefox has been slow. The `@supports (animation-timeline: scroll())` guard is easy to forget.

**Specific risk for this project:** If the parallax hero or scroll-triggered reveals are implemented entirely with CSS scroll-driven animations and no fallback, Firefox users see static elements. The scanline/glitch intro animation may also remain in its initial state.

**Prevention:**
1. Wrap all scroll-driven animation CSS in `@supports (animation-timeline: scroll()) { ... }`.
2. For the fallback path (Firefox): use IntersectionObserver for reveal animations and a rAF-based parallax. Both are well-supported everywhere.
3. Design the static (no-animation) state as intentional: elements in their final visible position, no awkward half-animated states.
4. Check with `@supports not (animation-timeline: scroll())` to verify the fallback renders correctly.

---

### [MED-3] IntersectionObserver Leaks in React — Missing Cleanup

**What goes wrong:** Creating an `IntersectionObserver` inside `useEffect` without returning a cleanup function that calls `observer.disconnect()` means the observer keeps running after the component unmounts. In a masonry gallery with many items, this accumulates observers that fire callbacks on disconnected React trees, causing "Can't perform a React state update on an unmounted component" warnings and potential memory leaks.

**Why it happens:** The `useEffect` cleanup return is easy to forget. React 18+ StrictMode also double-invokes effects in development, which doubles observer instances if cleanup is absent.

**Specific risk for this project:** Every gallery image card will likely use an IntersectionObserver for its reveal animation. If implemented naively with 50+ cards, that is 50+ observers. If the gallery page unmounts (navigation) without cleanup, 50+ live observers with stale closures remain.

**Prevention:**
```tsx
useEffect(() => {
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true)
        observer.unobserve(entry.target) // stop after first trigger
      }
    },
    { threshold: 0.1 }
  )

  const el = ref.current
  if (el) observer.observe(el)

  return () => {
    if (el) observer.unobserve(el)
    observer.disconnect()
  }
}, [])
```
1. Always return a cleanup from `useEffect` that calls `observer.disconnect()`.
2. If the animation should only fire once (reveal-on-enter), call `observer.unobserve(entry.target)` inside the callback when `isIntersecting` — this stops observation immediately and reduces active observer count.
3. For many items: consider a single shared `IntersectionObserver` instance at the page level that observes all cards, rather than one observer per card.

---

### [MED-4] Module Key Mismatch Between `Module()` and `medusa-config.ts`

**What goes wrong:** The `Module(KEY, { service })` call in `index.ts` and the `resolve` path in `medusa-config.ts` must be consistent, but in a different way than expected. The `resolve` path points to the module directory; the `KEY` string (e.g., `"gallery"`) becomes the DI container identifier used in `req.scope.resolve(GALLERY_MODULE)`. If the KEY contains hyphens and the resolve path does not match the expected naming, Medusa may silently skip the module or fail to resolve the service.

**Why it happens:** Medusa v2 uses the module key as the namespace for its database schema (table names are prefixed). Changing the key after migrations have been run means old tables are orphaned and new tables with a new prefix are created on next migrate.

**Specific risk for this project:** The gallery module should use a stable key like `"gallery"` (not `"gallery-module"` or `"gallery_images"`). Once chosen and migrated, the key is locked in. The merch-events module uses `"merch_event"` (singular) — note the convention: the existing pattern uses singular form with underscore.

**Prevention:**
1. Choose the module key before running the first migration. Convention: lowercase singular, underscores. E.g., `"gallery_item"` or `"gallery"`.
2. Keep the exported constant (`GALLERY_MODULE`) and the `Module(KEY, ...)` call in sync.
3. The `resolve` path in `medusa-config.ts` should be `"./src/modules/gallery"` — the directory that contains `index.ts`.
4. Never rename the module key after the first migration without a manual database rename migration.

---

### [MED-5] `medusa-config.ts` — `loadEnv()` Must Precede All Config

**What goes wrong:** If `loadEnv()` is not called at the top of `medusa-config.ts` before the `defineConfig()` block, `process.env.DATABASE_URL` and other env vars are `undefined` when the config object is constructed. The result is a server that starts with a null database URL and throws a cryptic connection error rather than a clear missing-env error.

**Why it happens:** The existing config already has this correct (`loadEnv(process.env.NODE_ENV || 'development', process.cwd())` on line 3). The pitfall is when copy-pasting module config snippets from docs that show `defineConfig` without the `loadEnv` preamble.

**Prevention:** Keep `loadEnv()` as the first statement. If adding a new provider (e.g., S3 file provider for production), the S3 credentials (`AWS_ACCESS_KEY_ID`, etc.) must be added to `.env` and referenced in the `options` block — they won't be available otherwise.

---

### [MED-6] File Provider Access Control — Gallery Images Default to Private

**What goes wrong:** The Medusa file service `createFiles()` method defaults to `access: "private"` if the `access` field is not explicitly set. A privately-stored image generates a presigned URL with a limited expiry (default: 1 hour for local provider, configurable for S3). A gallery page that caches the HTML for 24 hours via ISR will contain expired presigned URLs.

**Why it happens:** The merch-events admin uses `/admin/uploads` directly with `FormData`, which does not set `access: "public"`. The response URL may be a presigned URL that expires. This works for admin previews (short-lived) but breaks gallery images shown on the public storefront.

**Specific risk for this project:** The gallery `/gallery` page will fetch gallery items from Medusa and render image URLs. If those URLs are presigned S3 URLs with a 1-hour TTL and the page has `revalidate: 3600`, half the images will be broken links by the time Next.js revalidates.

**Prevention:**
1. When creating gallery image uploads, explicitly pass `access: "public"` to the file service. Public access returns a permanent CDN URL, not a presigned URL.
2. If using S3 with the `@medusajs/file-s3` provider, configure the bucket with a public-read policy for gallery images and set `access: "public"` in the upload call.
3. For the current `@medusajs/file-local` provider (used in dev), the `backend_url` + path is always accessible — the access issue only manifests with S3. Document this as a production prerequisite.

---

### [MED-7] ISR Revalidation — Next.js 15 No Longer Caches `fetch()` by Default

**What goes wrong:** In Next.js 13/14, `fetch()` in Server Components was cached by default (equivalent to `{ cache: 'force-cache' }`). **Next.js 15 changed this default to `{ cache: 'no-store' }`** — meaning gallery data fetched from the Medusa API on the `/gallery` page now re-fetches on every request unless explicitly configured for caching.

**Why it happens:** The Next.js 15 caching change was a breaking behavioral change. Code that worked as ISR in Next.js 14 becomes fully dynamic (SSR) in Next.js 15 without any code changes.

**Specific risk for this project:** The gallery page will likely use a Server Component that fetches from `/store/gallery`. Without explicit `revalidate` configuration, this page will always be dynamic, defeating the intent of a mostly-static gallery with infrequent updates.

**Prevention:**
1. Opt gallery data fetches back into caching explicitly:
   ```ts
   // In the gallery Server Component:
   export const revalidate = 3600 // 1 hour static, then revalidate

   // Or per-fetch:
   const data = await fetch(url, { next: { revalidate: 3600 } })
   ```
2. For on-demand revalidation when admin publishes a new image, implement a webhook or server action in the gallery admin that calls the Next.js revalidation route:
   ```ts
   // storefront/src/app/api/revalidate/route.ts
   import { revalidatePath } from 'next/cache'
   export async function POST(req: Request) {
     const { secret } = await req.json()
     if (secret !== process.env.REVALIDATE_SECRET) return Response.json({ error: 'unauthorized' }, { status: 401 })
     revalidatePath('/gallery')
     return Response.json({ revalidated: true })
   }
   ```
   The `REVALIDATE_SECRET` env var is already in the storefront `.env.template`.
3. Tag-based revalidation with `revalidateTag('gallery')` is cleaner than path-based if multiple pages consume gallery data.

---

## LOW Risk Pitfalls

Common oversights that are easy to fix once noticed.

---

### [LOW-1] `transform3d(0,0,0)` Hack — Obsolete on Modern Browsers

**What goes wrong:** The `transform: translateZ(0)` or `transform: translate3d(0,0,0)` "GPU hack" was necessary on old mobile browsers (pre-2017) to force compositing. On modern Chrome, Safari, and Firefox, this hack is unnecessary for `transform` and `opacity` animations — they already composite without it. Using it adds an extra compositor layer with no benefit.

**Why it happens:** Copy-pasted from older tutorials and StackOverflow answers. Still common in CSS animation codebases.

**Prevention:** Remove any `transform: translateZ(0)` applied solely for "GPU acceleration" on modern targets. Only keep actual 3D transform values when the animation genuinely needs 3D. Verify with Chrome DevTools Layers panel that layer counts are reasonable.

---

### [LOW-2] `sort_order` Field — MikroORM Integer Sorting Gotcha

**What goes wrong:** Gallery items need a user-defined sort order for the admin reorder/sort requirement. If `sort_order` is stored as a nullable integer and items are fetched with `ORDER BY sort_order ASC`, items with `NULL` sort_order will sort differently in PostgreSQL (NULLs last by default in ASC) vs. MySQL. On sort order conflicts (two items with the same value), Medusa's `listGalleryImages()` returns a non-deterministic order.

**Prevention:**
1. Define `sort_order` as `model.number().default(0)` (not nullable) in the model.
2. Add `NULLS LAST` explicitly or initialize all items with a default sort order based on creation order.
3. When implementing drag-to-reorder in the admin UI, update all affected items' `sort_order` values in a single transaction rather than firing N individual PATCH requests.

---

### [LOW-3] Admin Route File Upload — `files` vs `file` Form Field Name

**What goes wrong:** The Medusa `/admin/uploads` endpoint expects the form field to be named `"files"` (plural), not `"file"` (singular). The existing merch-events admin already uses the correct name (`formData.append("files", file)`). Copying the pattern incorrectly with `"file"` results in a 400 response with an unhelpful message.

**Prevention:** Always use `formData.append("files", file)` for `/admin/uploads`. Mirror the exact merch-events pattern.

---

### [LOW-4] Next.js Image Component — Remote Hostname Not Whitelisted

**What goes wrong:** If gallery images are served from a new S3 bucket hostname or a different Medusa Cloud S3 path, the Next.js `<Image>` component will throw a runtime error: "Invalid src prop... hostname is not configured under images in next.config.js."

**Why it happens:** `storefront/next.config.js` already has allowed hostnames for `localhost` and the current S3 configuration (noted in STACK.md). A production gallery using a different S3 bucket or CDN prefix needs to be added.

**Prevention:** When setting up the production file provider, add the new hostname to `remotePatterns` in `next.config.js` before deploying gallery. Include both the raw S3 hostname and any CDN alias.

---

## Phase-Specific Warnings

| Phase Topic | Likely Pitfall | Mitigation |
|---|---|---|
| Hero animation build | LCP candidate hidden before paint [HIGH-1] | Use overlay-based glitch, not reveal-based |
| Animation library choice | Layer explosion from `will-change` [HIGH-4] | Add/remove `will-change` dynamically, not in base CSS |
| Parallax implementation | Scroll event main thread blocking [MED-1] | CSS scroll-driven animations + rAF fallback |
| Gallery card reveals | IntersectionObserver leak [MED-3] | Single shared observer + cleanup + `unobserve` on trigger |
| Gallery module creation | Migration not run [HIGH-3] | `db:generate` + `db:migrate` in dev setup |
| Gallery module creation | Module key mismatch [MED-4] | Lock key before first migration |
| Gallery admin extension | localStorage JWT scan [HIGH-2] | Remove `getAuthHeaders`, use `credentials: "include"` only |
| Gallery image uploads | S3 images default private [MED-6] | Pass `access: "public"` to file service |
| `/gallery` page data | Next.js 15 no default fetch cache [MED-7] | Add `export const revalidate = 3600` + on-demand `revalidatePath` |
| `medusa-config.ts` additions | `loadEnv` not first [MED-5] | Verify `loadEnv` precedes all config |

---

## Sources

- web.dev/articles/optimize-lcp — LCP element render delay causes (HIGH confidence, official Google documentation)
- web.dev/articles/animations-guide — Safe properties to animate, `will-change` usage guidance (HIGH confidence, official)
- web.dev/articles/stick-to-compositor-only-properties-and-manage-layer-count — Layer explosion pitfall, GPU memory cost (HIGH confidence, official)
- developer.chrome.com/docs/css-ui/scroll-driven-animations — Browser support: Chrome 115+, Safari 26+, Firefox behind flag (MEDIUM confidence, official Chrome docs)
- developer.mozilla.org/en-US/docs/Web/CSS/CSS_scroll-driven_animations — Spec status, `@supports` fallback pattern (HIGH confidence, MDN)
- web.dev/articles/intersectionobserver — `unobserve`/`disconnect` API (HIGH confidence, official)
- docs.medusajs.com/learn/fundamentals/modules — `MedusaService` inheritance requirement, module registration (HIGH confidence, official Medusa docs v2)
- docs.medusajs.com/learn/configurations/medusa-config — `loadEnv`, `resolve` path, plugin vs module distinction (HIGH confidence, official)
- docs.medusajs.com/resources/references/file-service — `access` field default, base64 encoding, `createFiles` (MEDIUM confidence, official reference)
- Codebase inspection: `src/admin/routes/merch-events/page.tsx` — localStorage JWT scan pattern confirmed in existing code (HIGH confidence, direct source)
- Codebase inspection: `medusa-config.ts` — existing module registration pattern, file provider config (HIGH confidence, direct source)
- Next.js 15 caching default change (fetch no-store) — known breaking change from Next.js 15 release notes (MEDIUM confidence — verify against project's actual Next.js 15.3.9 behavior in testing)
