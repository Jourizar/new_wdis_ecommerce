# External Integrations

**Analysis Date:** 2026-04-12

## APIs & External Services

**Medusa Backend API (internal):**
- The storefront communicates exclusively with the Medusa backend REST API
- SDK/Client: `@medusajs/js-sdk` — instantiated in `storefront/src/lib/config.ts` as `sdk`
- Base URL: `MEDUSA_BACKEND_URL` env var (default: `http://localhost:9000`)
- Auth: `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` passed as `x-publishable-api-key` header
- All store data functions in `storefront/src/lib/data/` (cart, customer, orders, products, regions, payment, fulfillment, categories, collections, variants) call this API

**AWS S3 (external image hosting):**
- Medusa's public demo product images are hosted on AWS S3
- Allowed hostnames in `storefront/next.config.js`:
  - `medusa-public-images.s3.eu-west-1.amazonaws.com`
  - `medusa-server-testing.s3.amazonaws.com`
  - `medusa-server-testing.s3.us-east-1.amazonaws.com`
- Custom Medusa Cloud S3 bucket configurable via `MEDUSA_CLOUD_S3_HOSTNAME` + `MEDUSA_CLOUD_S3_PATHNAME`
- No AWS SDK installed; images served directly via Next.js `<Image>` component remote patterns

## Data Storage

**Databases:**
- PostgreSQL 15 (primary datastore for Medusa backend)
  - Connection: `DATABASE_URL` env var (backend `/.env.template`)
  - Client: Medusa's built-in MikroORM-based data layer (abstracted via `@medusajs/framework`)
  - Docker: `postgres:15-alpine` container defined in `docker-compose.yml`, db name `medusa_store`, user/pass `medusa`/`medusa`, port 5432
  - Custom module `merch-events` stores `merch_event` records defined in `src/modules/merch-events/models/merch-event.ts`

**File Storage:**
- Local filesystem only (current configuration in `medusa-config.ts`)
  - Provider: `@medusajs/file-local`
  - Upload directory: `/uploads` at project root
  - Backend URL for file serving: `http://localhost:9000`
  - S3 or cloud storage not configured on the backend (configurable via additional file providers)

**Caching:**
- Redis 7 (job queue and event bus for Medusa backend)
  - Connection: `REDIS_URL` env var (default: `redis://localhost:6379`)
  - Docker: `redis:7-alpine` container defined in `docker-compose.yml`, port 6379
  - Storefront uses Next.js built-in fetch caching (`force-cache`, `revalidate`, cache tags) — no separate Redis for storefront
  - Cache tag invalidation via `REVALIDATE_SECRET` env var on the storefront

## Authentication & Identity

**Auth Provider:**
- Medusa's built-in auth system (JWT + cookie-based)
  - Backend: JWT secret via `JWT_SECRET` env var, cookie secret via `COOKIE_SECRET` env var (both configured in `medusa-config.ts`)
  - Storefront reads auth tokens from cookies via `storefront/src/lib/data/cookies.ts`
  - Customer auth headers injected in all authenticated requests via `getAuthHeaders()` helper
  - Publishable API key required for store API access: `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY`

**Admin Auth:**
- Medusa built-in admin authentication (no external identity provider)
- Admin panel served via `@medusajs/admin-sdk` at `http://localhost:9000/app` (default Medusa admin path)

## Payment Processing

**Stripe:**
- SDK: `@stripe/stripe-js` 8.2.0 and `@stripe/react-stripe-js` 5.3.0 (storefront)
- Integration: `storefront/src/modules/checkout/components/payment-wrapper/stripe-wrapper.tsx` wraps checkout with `<Elements>` provider
- Initialization: `storefront/src/modules/checkout/components/payment-wrapper/index.tsx` calls `loadStripe()` using `NEXT_PUBLIC_STRIPE_KEY` or `NEXT_PUBLIC_MEDUSA_PAYMENTS_PUBLISHABLE_KEY`
- Medusa Payments account support: `NEXT_PUBLIC_MEDUSA_PAYMENTS_ACCOUNT_ID` for Stripe Connect (`stripeAccount` option)
- Payment provider IDs mapped in `storefront/src/lib/constants.tsx`:
  - `pp_stripe_stripe` — standard Stripe credit card
  - `pp_stripe-ideal_stripe` — iDeal (Netherlands)
  - `pp_stripe-bancontact_stripe` — Bancontact (Belgium)
- Session flow: Medusa backend creates payment session with `client_secret`; storefront reads it from cart and initializes Stripe Elements

**PayPal:**
- Provider ID `pp_paypal_paypal` mapped in `storefront/src/lib/constants.tsx`
- Icon component at `storefront/src/modules/common/icons/paypal`
- PayPal SDK not installed in `storefront/package.json` — integration is UI-mapped but may rely on Medusa's PayPal plugin on the backend

**Manual / System Payment:**
- `pp_system_default` — seeded as default payment provider for the Europe region in `src/scripts/seed.ts`
- Used for test/development orders without real payment processing

## Geo-Routing & Localization

**Vercel (geo-detection):**
- Storefront middleware (`storefront/src/middleware.ts`) reads `x-vercel-ip-country` header to auto-detect user country and redirect to the correct country-code URL prefix
- Falls back to `NEXT_PUBLIC_DEFAULT_REGION` env var (default: `us`) when geo header is absent
- Designed for Vercel hosting but works without it (falls back gracefully)

## Monitoring & Observability

**OpenTelemetry (disabled):**
- `instrumentation.ts` at project root contains a commented-out OpenTelemetry setup
- Would use `@medusajs/medusa`'s `registerOtel` with a Zipkin exporter
- Not currently active; requires uncommenting and installing the exporter package

**Error Tracking:**
- Not detected — no Sentry, Datadog, or similar SDK installed

**Logs:**
- Medusa's built-in logger (accessed via `container.resolve(ContainerRegistrationKeys.LOGGER)` in server-side code, e.g., `src/scripts/seed.ts`)
- Next.js fetch logging enabled in `storefront/next.config.js` (`logging.fetches.fullUrl: true`) in development

## CI/CD & Deployment

**Hosting:**
- Storefront: Intended for Vercel (geo-routing via `x-vercel-ip-country` header, Medusa Cloud S3 image support)
- Backend: Any Node.js host; no platform-specific config detected

**CI Pipeline:**
- Not detected — no `.github/workflows/`, CircleCI, or similar config files present

**Containerization:**
- `docker-compose.yml` defines PostgreSQL and Redis services for local development only (no application container defined)

## Webhooks & Callbacks

**Incoming:**
- Not detected — no webhook receiver endpoints found in `src/api/`

**Outgoing:**
- Not detected — no webhook dispatch in subscribers or workflows

## Custom API Endpoints

**Admin API extensions (`src/api/admin/`):**
- `GET/POST /admin/merch-events` — `src/api/admin/merch-events/route.ts`
- `GET/PUT/DELETE /admin/merch-events/[id]` — `src/api/admin/merch-events/[id]/route.ts`
- `GET /admin/custom` — `src/api/admin/custom/route.ts`

**Store API extensions (`src/api/store/`):**
- `GET /store/merch-events` — `src/api/store/merch-events/route.ts`
- `GET /store/custom` — `src/api/store/custom/route.ts`

## Environment Configuration Summary

**Backend required vars (from `/.env.template`):**
- `DATABASE_URL` — PostgreSQL connection string
- `REDIS_URL` — Redis connection string
- `JWT_SECRET` — JWT signing secret
- `COOKIE_SECRET` — Cookie signing secret
- `STORE_CORS` — Allowed storefront origins
- `ADMIN_CORS` — Allowed admin origins
- `AUTH_CORS` — Allowed auth origins

**Storefront required vars (from `/storefront/.env.template`):**
- `MEDUSA_BACKEND_URL` — Medusa API base URL
- `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY` — Publishable API key
- `NEXT_PUBLIC_BASE_URL` — Storefront public URL
- `NEXT_PUBLIC_DEFAULT_REGION` — Fallback region ISO-2 code
- `NEXT_PUBLIC_STRIPE_KEY` — Stripe publishable key (optional if using Medusa Payments)
- `NEXT_PUBLIC_MEDUSA_PAYMENTS_PUBLISHABLE_KEY` — Medusa Payments key (alternative to Stripe key)
- `NEXT_PUBLIC_MEDUSA_PAYMENTS_ACCOUNT_ID` — Medusa Payments Stripe Connect account ID
- `REVALIDATE_SECRET` — Next.js on-demand revalidation secret
- `MEDUSA_CLOUD_S3_HOSTNAME` — Medusa Cloud S3 bucket hostname (optional)
- `MEDUSA_CLOUD_S3_PATHNAME` — Medusa Cloud S3 path pattern (optional)

---

*Integration audit: 2026-04-12*
