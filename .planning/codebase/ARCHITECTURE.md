# Architecture

**Analysis Date:** 2026-04-12

## Pattern Overview

**Overall:** Headless e-commerce — decoupled backend + storefront monorepo

**Key Characteristics:**
- Medusa v2 (2.13.6) powers the backend: REST API, admin dashboard extension, module system, workflow engine
- Next.js 15 (App Router) storefront lives in `storefront/` as a separate application with its own `package.json` and git history
- Custom domain logic (Merch Events) is implemented as a first-class Medusa module alongside the storefront-facing API routes and an admin UI extension
- Communication between storefront and backend goes exclusively through HTTP: Medusa JS SDK (`@medusajs/js-sdk`) for commerce data, raw `fetch` for custom endpoints
- Backend runs on port 9000; storefront runs on port 8000

## Layers

**Backend Core (Medusa v2):**
- Purpose: All commerce logic — products, orders, customers, payments, fulfillment, inventory
- Location: `src/`
- Contains: API routes, custom modules, admin extensions, subscribers, workflows, jobs, links, seed scripts
- Depends on: `@medusajs/medusa`, `@medusajs/framework`, PostgreSQL
- Used by: Storefront (via HTTP), Medusa Admin UI

**Custom Module — Merch Events:**
- Purpose: Standalone domain for timed product drops (upcoming/live/sold_out status)
- Location: `src/modules/merch-events/`
- Contains: `index.ts` (module registration), `service.ts` (MedusaService extension), `models/merch-event.ts` (data model), `migrations/`
- Depends on: `@medusajs/framework/utils` (`Module`, `MedusaService`, `model`)
- Used by: Admin API routes, Store API routes, Admin UI extension

**API Routes — Backend:**
- Purpose: Expose REST endpoints for admin and store consumers
- Location: `src/api/admin/` and `src/api/store/`
- Contains: File-system-based route handlers exported as named HTTP-method functions (`GET`, `POST`, `PUT`, `DELETE`)
- Depends on: Module services resolved via `req.scope.resolve(MODULE_KEY)`
- Key routes:
  - `src/api/admin/merch-events/route.ts` — list all events, create event
  - `src/api/admin/merch-events/[id]/route.ts` — update, delete by ID
  - `src/api/store/merch-events/route.ts` — list upcoming/live events (public)
  - `src/api/admin/custom/route.ts` — stub endpoint
  - `src/api/store/custom/route.ts` — stub endpoint

**Admin UI Extension:**
- Purpose: Adds a "Merch Drops" page to the Medusa Admin dashboard
- Location: `src/admin/routes/merch-events/page.tsx`
- Contains: A single self-contained React page component with inline CRUD form, API calls via `apiFetch()`, image upload via `/admin/uploads`
- Depends on: `@medusajs/admin-sdk` (`defineRouteConfig`)
- Auth strategy: Reads JWT from `localStorage` by scanning known key names and fallback JWT pattern

**Storefront:**
- Purpose: Customer-facing Next.js 15 App Router application
- Location: `storefront/`
- Contains: Pages, module-based UI components, server-side data fetchers, context/hooks, types
- Depends on: `@medusajs/js-sdk` (SDK instance at `storefront/src/lib/config.ts`), Medusa backend via HTTP
- Fonts: Space Grotesk (`--font-sans`), Syne (`--font-display`)

**Storefront Data Layer:**
- Purpose: All server-side data fetching and mutations — "use server" functions
- Location: `storefront/src/lib/data/`
- Contains: `products.ts`, `cart.ts`, `customer.ts`, `orders.ts`, `regions.ts`, `categories.ts`, `collections.ts`, `cookies.ts`, `payment.ts`, `fulfillment.ts`, `variants.ts`, `locale-actions.ts`, `locales.ts`, `onboarding.ts`
- Depends on: `sdk` from `storefront/src/lib/config.ts`; cart ID, auth headers, cache tags from `cookies.ts`
- Used by: App Router page components and layouts (Server Components)

**Storefront Module Components:**
- Purpose: Feature-grouped UI components and templates
- Location: `storefront/src/modules/`
- Pattern: Each feature domain has `components/` (atomic) and `templates/` (page-level compositions)
- Key domains: `layout`, `home`, `products`, `cart`, `checkout`, `order`, `account`, `store`, `categories`, `collections`, `merch-events`, `shipping`, `skeletons`, `common`

## Data Flow

**Store product browsing:**
1. Next.js page at `storefront/src/app/[countryCode]/(main)/products/[handle]/page.tsx` calls `listProducts()` from `@lib/data/products`
2. `listProducts` calls `sdk.store.product.list()` which hits `GET /store/products` on the Medusa backend
3. Medusa backend returns priced product data for the detected region
4. Page renders `ProductTemplate` from `storefront/src/modules/products/templates/`

**Upcoming Drops display:**
1. `storefront/src/app/[countryCode]/(main)/page.tsx` (home page) renders `<UpcomingDrops />`
2. `UpcomingDrops` (a Server Component at `storefront/src/modules/merch-events/components/upcoming-drops/index.tsx`) calls raw `fetch` to `{NEXT_PUBLIC_MEDUSA_BACKEND_URL}/store/merch-events` with a 60-second ISR revalidate
3. Custom route handler at `src/api/store/merch-events/route.ts` resolves `MerchEventService` from DI container, calls `listMerchEvents({ status: ["upcoming", "live"] })`
4. Events returned as JSON; storefront renders event cards

**Admin merch event creation:**
1. Admin navigates to "Merch Drops" in Medusa Admin dashboard
2. `src/admin/routes/merch-events/page.tsx` fetches existing events via `GET /admin/merch-events`
3. On form submit, `POST /admin/merch-events` with JSON body; image uploaded separately to `POST /admin/uploads`
4. Route handler calls `MerchEventService.createMerchEvents()` which persists via MikroORM to PostgreSQL

**Cart and checkout:**
1. Cart ID stored in cookie; `retrieveCart()` in `storefront/src/lib/data/cart.ts` fetches cart with `sdk.store.cart.retrieve()`
2. Checkout page (`storefront/src/app/[countryCode]/(checkout)/checkout/page.tsx`) composes `CheckoutForm` + `CheckoutSummary` wrapped in `PaymentWrapper` (Stripe)
3. Payment processing via `@stripe/react-stripe-js` + Stripe payment provider on backend

**State Management:**
- No client-side global state library; state is held in URL params, cookies (cart ID, auth token), and React `useState` within individual client components
- Cart state propagated via Next.js cache revalidation (`revalidateTag`) on mutations
- Auth state read from cookie on the server; customer retrieved per-request in layouts

## Key Abstractions

**MedusaService (custom module service):**
- Purpose: Auto-generates CRUD operations (list, create, update, delete) for a given model
- Examples: `src/modules/merch-events/service.ts`
- Pattern: `class FooService extends MedusaService({ FooModel }) {}`

**Module Registration:**
- Purpose: Declares a custom module with its service and registers it in the DI container
- Examples: `src/modules/merch-events/index.ts`
- Pattern: `export default Module(MODULE_KEY, { service: ServiceClass })`; module key constant exported for use in route handlers

**Data Model (model.define):**
- Purpose: Declares database entities using Medusa's model DSL (backed by MikroORM)
- Examples: `src/modules/merch-events/models/merch-event.ts`
- Pattern: `model.define("table_name", { field: model.fieldType() })`

**SDK Client (storefront):**
- Purpose: Typed HTTP client for all Medusa commerce APIs
- Location: `storefront/src/lib/config.ts`
- Pattern: Single `sdk` instance shared across all `lib/data/` files; locale header injected via middleware-style wrapper on `sdk.client.fetch`

**Page Layout Hierarchy (storefront):**
- `storefront/src/app/layout.tsx` — root HTML/body, fonts, global CSS
- `storefront/src/app/[countryCode]/(main)/layout.tsx` — Nav + Footer + CartMismatchBanner + FreeShippingNudge
- `storefront/src/app/[countryCode]/(checkout)/` — separate layout group, no nav/footer

## Entry Points

**Backend start:**
- Location: Managed by `medusa start` / `medusa develop` CLI commands
- Config: `medusa-config.ts` at project root
- Registers modules, CORS settings, DB URL, file provider

**Backend seed:**
- Location: `src/scripts/seed.ts`
- Triggers: `npm run seed` → `medusa exec ./src/scripts/seed.ts`
- Responsibilities: Creates store, regions, shipping, products, inventory using Medusa core-flows workflows

**Storefront root:**
- Location: `storefront/src/app/layout.tsx`
- Triggers: `next dev` / `next build` / `next start` from `storefront/`
- Responsibilities: Applies fonts (Space Grotesk, Syne), sets metadata base URL

**Admin UI extension:**
- Location: `src/admin/routes/merch-events/page.tsx`
- Triggers: Loaded automatically by Medusa Admin SDK via file-system routing within `src/admin/routes/`

## Error Handling

**Strategy:** Pragmatic — errors are caught at the call site; no global error boundary pattern enforced

**Patterns:**
- Backend API routes: Unhandled; Medusa framework catches unhandled promise rejections and returns 500
- Storefront data functions: `medusaError` utility (`@lib/util/medusa-error`) used selectively to rethrow SDK errors
- `UpcomingDrops` component: `try/catch` returns empty array on fetch failure — component renders nothing, no user-visible error
- Admin UI extension: `try/catch` sets local `error` state string displayed inline in the UI

## Cross-Cutting Concerns

**Logging:** Medusa framework logger resolved from DI container (`ContainerRegistrationKeys.LOGGER`) in scripts; `console.error` in storefront
**Validation:** No explicit validation layer in custom routes; types are asserted via TypeScript casts (`req.body as { ... }`)
**Authentication:** Medusa handles admin auth via JWT cookie; store endpoints use publishable API key header (`x-publishable-api-key`); custom store routes are unauthenticated (public)
**Internationalization:** Country code is a URL segment (`[countryCode]`); locale header injected into SDK calls; `storefront/src/lib/data/locale-actions.ts` and `storefront/src/lib/data/locales.ts` handle locale resolution

---

*Architecture analysis: 2026-04-12*
