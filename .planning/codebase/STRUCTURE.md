# Project Structure

This document describes the directory layout, key file locations, naming conventions, and where to place new code for the `wdis_ecommerce_site` project.

The project is a Medusa v2 e-commerce application with two top-level workspaces:

- **Root** — the Medusa backend (API, modules, admin extensions, workflows)
- **`storefront/`** — a Next.js 15 App Router storefront

---

## Top-Level Layout

```
wdis_ecommerce_site/
├── src/                        # Medusa backend source
├── storefront/                 # Next.js storefront
├── integration-tests/          # HTTP integration test suites
├── uploads/                    # Local file uploads (dev only, gitignored in prod)
├── medusa-config.ts            # Medusa module registration and project config
├── instrumentation.ts          # OpenTelemetry / Node.js instrumentation hook
├── jest.config.js              # Jest config (unit + integration test routing)
├── tsconfig.json               # Root TypeScript config (backend)
├── docker-compose.yml          # Local dev Docker services (Postgres, Redis, etc.)
└── package.json                # Backend dependencies and npm scripts
```

---

## Backend (`src/`)

```
src/
├── admin/                      # Admin UI extensions (Medusa Admin SDK)
│   ├── routes/
│   │   └── merch-events/
│   │       └── page.tsx        # "Merch Drops" admin page (sidebar entry)
│   ├── i18n/
│   │   └── index.ts            # i18n namespace exports (currently empty stub)
│   ├── tsconfig.json           # Admin-specific TS config (targets browser/JSX)
│   └── vite-env.d.ts           # Vite type shims for admin UI
│
├── api/                        # Custom API route handlers
│   ├── admin/
│   │   ├── custom/
│   │   │   └── route.ts        # Stub GET /admin/custom (health/placeholder)
│   │   └── merch-events/
│   │       ├── route.ts        # GET (list all) + POST (create) merch events
│   │       └── [id]/
│   │           └── route.ts    # PUT (update) + DELETE merch events by ID
│   └── store/
│       ├── custom/
│       │   └── route.ts        # Stub GET /store/custom (health/placeholder)
│       └── merch-events/
│           └── route.ts        # GET (list upcoming/live only) for storefront
│
├── jobs/                       # Scheduled background jobs (none implemented yet)
├── links/                      # Module link definitions (none yet)
│
├── modules/                    # Custom Medusa modules
│   └── merch-events/
│       ├── index.ts            # Module registration (exports MERCH_EVENT_MODULE)
│       ├── service.ts          # MerchEventService extends MedusaService
│       ├── models/
│       │   └── merch-event.ts  # MerchEvent data model definition
│       └── migrations/         # Database migrations (empty — Medusa auto-migrates)
│
├── scripts/
│   └── seed.ts                 # Database seeder (run via `npm run seed`)
│
├── subscribers/                # Event subscribers (none yet)
└── workflows/                  # Medusa workflow definitions (none yet)
```

### Backend Conventions

- **Modules** live in `src/modules/<module-name>/`. Each module needs `index.ts` (registers the module and exports its string key constant), `service.ts` (extends `MedusaService`), and `models/` for data models.
- **API routes** use file-system routing under `src/api/`. Files must be named `route.ts`. Dynamic segments use bracket notation: `[id]/route.ts`. Admin routes go under `src/api/admin/`, public storefront routes under `src/api/store/`.
- **Admin UI pages** go under `src/admin/routes/<path>/page.tsx`. The sidebar label is set via `defineRouteConfig({ label: "..." })` exported as `config`.
- **Module key constants** (e.g., `MERCH_EVENT_MODULE = "merch_event"`) are defined in the module's `index.ts` and imported wherever the module's service is resolved from the DI container.
- Modules must be registered in `medusa-config.ts` under the `modules` array.

---

## Storefront (`storefront/`)

```
storefront/
├── src/
│   ├── app/                            # Next.js App Router pages
│   │   ├── layout.tsx                  # Root layout (fonts, global providers)
│   │   ├── not-found.tsx               # Root 404 page
│   │   ├── opengraph-image.jpg         # OG image
│   │   └── [countryCode]/             # Dynamic country/locale segment
│   │       ├── (main)/                 # Route group: main storefront shell
│   │       │   ├── layout.tsx          # Nav + footer wrapper
│   │       │   ├── not-found.tsx
│   │       │   ├── page.tsx            # Home page
│   │       │   ├── account/            # Account pages (parallel routes: @dashboard, @login)
│   │       │   ├── cart/               # Cart page
│   │       │   ├── categories/         # Category listing/detail pages
│   │       │   ├── collections/        # Collection listing/detail pages
│   │       │   ├── order/              # Order confirmation / details
│   │       │   ├── products/
│   │       │   │   └── [handle]/
│   │       │   │       └── page.tsx    # Product detail page
│   │       │   └── store/              # Store/catalog browse page
│   │       └── (checkout)/             # Route group: checkout shell
│   │           └── checkout/           # Checkout page
│   │
│   ├── modules/                        # Feature modules (UI components + templates)
│   │   ├── account/
│   │   ├── cart/
│   │   ├── categories/
│   │   ├── checkout/
│   │   ├── collections/
│   │   ├── common/
│   │   ├── home/
│   │   ├── layout/
│   │   │   ├── components/
│   │   │   └── templates/
│   │   │       ├── footer/
│   │   │       └── nav/
│   │   ├── merch-events/
│   │   │   └── components/
│   │   │       └── upcoming-drops/
│   │   │           └── index.tsx       # Async RSC — fetches + renders merch drops
│   │   ├── order/
│   │   ├── products/
│   │   ├── shipping/
│   │   ├── skeletons/
│   │   └── store/
│   │
│   ├── lib/                            # Shared utilities and data-fetching helpers
│   │   ├── config.ts                   # Medusa JS SDK client instance
│   │   ├── constants.tsx               # App-wide constants
│   │   ├── context/
│   │   │   └── modal-context.tsx       # Modal open/close React context
│   │   ├── data/                       # Server-side data fetchers (one file per domain)
│   │   │   ├── cart.ts
│   │   │   ├── categories.ts
│   │   │   ├── collections.ts
│   │   │   ├── cookies.ts
│   │   │   ├── customer.ts
│   │   │   ├── fulfillment.ts
│   │   │   ├── orders.ts
│   │   │   ├── payment.ts
│   │   │   ├── products.ts
│   │   │   ├── regions.ts
│   │   │   └── variants.ts
│   │   ├── hooks/
│   │   │   ├── use-in-view.tsx
│   │   │   └── use-toggle-state.tsx
│   │   └── util/                       # Pure utility functions
│   │       ├── compare-addresses.ts
│   │       ├── env.ts
│   │       ├── get-locale-header.ts
│   │       ├── get-product-price.ts
│   │       ├── money.ts
│   │       └── sort-products.ts
│   │
│   ├── styles/
│   │   └── globals.css                 # Tailwind base + custom global CSS
│   │
│   └── types/
│       ├── global.ts                   # Global TypeScript type declarations
│       └── icon.ts                     # Icon component type helper
│
├── public/
│   └── favicon.ico
│
├── next.config.js                      # Next.js config (image domains, env checks)
├── tailwind.config.js                  # Tailwind + brand design tokens
├── postcss.config.js
├── next-sitemap.js                     # Sitemap generation config
├── check-env-variables.js              # Startup env-var validation
├── tsconfig.json
└── package.json                        # Storefront dependencies and scripts
```

### Storefront Conventions

- **Pages** live in `src/app/[countryCode]/(main)/` for the main shell or `(checkout)/` for checkout. All user-facing routes are nested under the `[countryCode]` dynamic segment.
- **Feature UI** lives in `src/modules/<feature>/`. Each feature module contains a `components/` subdirectory and optionally a `templates/` subdirectory for page-level compositions.
- **Data fetching** (server-side) goes in `src/lib/data/<domain>.ts`. Plain async functions consumed by Server Components in `src/app/`.
- **Client hooks** go in `src/lib/hooks/`.
- **Pure utilities** go in `src/lib/util/`.
- **Async React Server Components** (RSCs) are the default for data-fetching UI — see `upcoming-drops/index.tsx` as the pattern example.
- **Tailwind brand tokens** defined in `tailwind.config.js` under `theme.extend.colors.brand`:
  - `brand-purple` `#77269A`
  - `brand-cyan` `#51D6FF`
  - `brand-pink` `#EC69D4`
  - `brand-slate` `#5F5980`
  - `brand-black` `#000000`
  - `brand-cream` `#EEEFC5`
- **Font families**: `font-sans` (body) and `font-display` (headings/labels)
- **Responsive breakpoints** (custom): `2xsmall` (320px), `xsmall` (512px), `small` (1024px), `medium` (1280px), `large` (1440px), `xlarge` (1680px), `2xlarge` (1920px)

---

## Integration Tests

```
integration-tests/
└── http/
    ├── README.md
    └── health.spec.ts              # Basic health-check smoke test
```

Run with: `npm run test:integration:http`

---

## Where to Place New Code

| What you're adding | Where it goes |
|---|---|
| New backend data model | `src/modules/<module>/models/<model>.ts` |
| New Medusa module | `src/modules/<module>/` (index, service, models) + register in `medusa-config.ts` |
| New admin API route | `src/api/admin/<resource>/route.ts` |
| New storefront API route | `src/api/store/<resource>/route.ts` |
| New admin UI page | `src/admin/routes/<path>/page.tsx` |
| New storefront page | `storefront/src/app/[countryCode]/(main)/<path>/page.tsx` |
| New UI feature module | `storefront/src/modules/<feature>/components/` |
| New server data fetcher | `storefront/src/lib/data/<domain>.ts` |
| New client hook | `storefront/src/lib/hooks/use-<name>.tsx` |
| New utility function | `storefront/src/lib/util/<name>.ts` |
| New TypeScript types | `storefront/src/types/global.ts` or co-located with feature |
| New background job | `src/jobs/<job-name>.ts` |
| New event subscriber | `src/subscribers/<event-name>.ts` |
| New workflow | `src/workflows/<workflow-name>.ts` |
| New module link | `src/links/<link-name>.ts` |
| Seed data changes | `src/scripts/seed.ts` |

---

## Key Configuration Files

| File | Purpose |
|---|---|
| `medusa-config.ts` | Registers modules, sets DB URL, CORS origins, JWT/cookie secrets, file provider |
| `instrumentation.ts` | Node.js instrumentation (OpenTelemetry) loaded before the server |
| `jest.config.js` | Routes tests by `TEST_TYPE` env var to unit / integration configs |
| `docker-compose.yml` | Local Postgres + Redis services for development |
| `storefront/next.config.js` | Image remote patterns, env checks, build flags |
| `storefront/tailwind.config.js` | Brand color tokens, custom screens, font families |
| `storefront/check-env-variables.js` | Validates required env vars at startup (fails fast) |

---

## API Surface Summary

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/admin/merch-events` | Admin JWT | List all merch events |
| `POST` | `/admin/merch-events` | Admin JWT | Create a merch event |
| `PUT` | `/admin/merch-events/:id` | Admin JWT | Update a merch event |
| `DELETE` | `/admin/merch-events/:id` | Admin JWT | Delete a merch event |
| `GET` | `/store/merch-events` | Publishable API key | List upcoming + live events (storefront) |
| `GET` | `/admin/custom` | Admin JWT | Placeholder / health check |
| `GET` | `/store/custom` | Publishable API key | Placeholder / health check |
