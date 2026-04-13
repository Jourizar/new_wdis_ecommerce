# Technology Stack

**Analysis Date:** 2026-04-12

## Languages

**Primary:**
- TypeScript 5.6 (backend) / 5.3 (storefront) - All source code in `src/` and `storefront/src/`
- TSX - React components in `storefront/src/modules/`, `storefront/src/app/`

**Secondary:**
- JavaScript - Config files (`jest.config.js`, `storefront/next.config.js`, `storefront/tailwind.config.js`, `storefront/postcss.config.js`)

## Runtime

**Environment:**
- Node.js >= 20 (enforced via `engines` field in `package.json`)

**Package Managers:**
- Backend: npm 11.6.2 — lockfile: `package-lock.json` present
- Storefront: Yarn 4.12.0 — lockfile: `storefront/yarn.lock` expected

## Frameworks

**Backend (Medusa server):**
- `@medusajs/medusa` 2.13.6 — headless commerce engine, runs on port 9000
- `@medusajs/framework` 2.13.6 — core utilities, module system, workflow SDK
- `@medusajs/admin-sdk` 2.13.6 — admin dashboard UI extension layer
- `@medusajs/cli` 2.13.6 — CLI for build/dev/seed/start commands

**Storefront:**
- Next.js 15.3.9 — App Router, runs on port 8000 with Turbopack in dev
- React 19.0.5
- React DOM 19.0.5

**Testing:**
- Jest 29.7.0 — test runner (backend only)
- `@medusajs/test-utils` 2.13.6 — Medusa-specific test helpers
- `@swc/jest` 0.2.36 — SWC transformer for fast TypeScript compilation in tests

**Build/Dev:**
- `@swc/core` 1.7.28 — SWC compiler (used by ts-node for backend)
- Vite 5.4.14 — bundler for admin UI extensions
- Turbopack — Next.js dev bundler for storefront (via `next dev --turbopack`)

## Key Dependencies

**Critical (Backend):**
- `@medusajs/medusa` 2.13.6 — provides all commerce modules (products, orders, inventory, cart, payments, regions, sales channels, fulfillment, tax)
- `@medusajs/framework` 2.13.6 — workflow SDK (`createWorkflow`, `WorkflowResponse`, `transform`), module system, DI container

**Critical (Storefront):**
- `@medusajs/js-sdk` (latest) — HTTP client for all Medusa API calls, initialized in `storefront/src/lib/config.ts`
- `@medusajs/ui` (latest) — Medusa UI component library
- `@medusajs/icons` (latest) — icon set
- `@medusajs/types` (latest) — shared TypeScript types (`HttpTypes`, etc.)

**Payment:**
- `@stripe/stripe-js` 8.2.0 — Stripe browser SDK (`loadStripe`)
- `@stripe/react-stripe-js` 5.3.0 — `<Elements>` provider for Stripe UI components

**UI Components:**
- `@headlessui/react` 2.2.0 — accessible headless components
- `@radix-ui/react-accordion` 1.2.1 — Radix accordion primitive
- `tailwindcss` 3.0.23 — utility CSS framework
- `@medusajs/ui-preset` (latest) — Tailwind preset for Medusa design system
- `tailwindcss-radix` 2.8.0 — Radix UI Tailwind plugin

**Utility:**
- `lodash` 4.17.21 — general utilities (storefront)
- `qs` 6.12.1 — query string serialization
- `react-country-flag` 3.1.0 — country flag component
- `pg` 8.11.3 — PostgreSQL client (storefront, likely for direct DB queries if any)
- `server-only` 0.0.1 — Next.js guard to prevent server modules from being imported client-side

## Configuration

**Backend:**
- `medusa-config.ts` — main Medusa config (modules, database URL, CORS, JWT/cookie secrets)
- `tsconfig.json` — TypeScript config targeting ES2021, Node16 module resolution, outputs to `.medusa/server/`
- `jest.config.js` — Jest config with SWC transform, three test type modes
- `instrumentation.ts` — OpenTelemetry stub (disabled/commented out)

**Storefront:**
- `storefront/next.config.js` — Next.js config; strict mode, allowed remote image hostnames (localhost, AWS S3, Medusa Cloud S3)
- `storefront/tailwind.config.js` — Tailwind with Medusa preset, custom brand color palette, custom breakpoints
- `storefront/tsconfig.json` — strict mode, path aliases (`@lib/*`, `@modules/*`, `@pages/*`)
- `storefront/postcss.config.js` — PostCSS config

**Environment:**
- Backend env vars: `DATABASE_URL`, `REDIS_URL`, `JWT_SECRET`, `COOKIE_SECRET`, `STORE_CORS`, `ADMIN_CORS`, `AUTH_CORS` (see `/.env.template`)
- Storefront env vars: `MEDUSA_BACKEND_URL`, `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY`, `NEXT_PUBLIC_BASE_URL`, `NEXT_PUBLIC_DEFAULT_REGION`, `NEXT_PUBLIC_STRIPE_KEY`, `NEXT_PUBLIC_MEDUSA_PAYMENTS_PUBLISHABLE_KEY`, `NEXT_PUBLIC_MEDUSA_PAYMENTS_ACCOUNT_ID`, `REVALIDATE_SECRET`, `MEDUSA_CLOUD_S3_HOSTNAME`, `MEDUSA_CLOUD_S3_PATHNAME` (see `/storefront/.env.template`)

## Platform Requirements

**Development:**
- Node.js >= 20
- Docker (optional, for PostgreSQL 15 + Redis 7 via `docker-compose.yml`)
- PostgreSQL instance with `DATABASE_URL` set
- Redis instance with `REDIS_URL` set

**Production:**
- Medusa backend deployable to any Node.js host (port 9000)
- Storefront deployable to Vercel (middleware uses `x-vercel-ip-country` header for geo-routing) or any Next.js-compatible host (port 8000)
- PostgreSQL database (production URL in `DATABASE_URL`)
- Redis (for Medusa event queue and job scheduler)

---

*Stack analysis: 2026-04-12*
