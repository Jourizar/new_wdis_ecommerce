# CONCERNS.md
# Technical Debt, Security Issues, Performance Concerns, and Known Issues
# Project: wdis_ecommerce_site (Medusa v2 backend + Next.js 15 storefront)
# Last reviewed: April 2026

---

## BUGS (Confirmed Code Defects)

### BUG-001: Missing `await` on `getCartId()` in `setAddresses`
**File:** `storefront/src/lib/data/cart.ts` — line 342
**Severity:** High — causes silent breakage during checkout

`getCartId()` is an async function. At line 342 inside `setAddresses()`, it is called without `await`:
```ts
const cartId = getCartId()   // BUG: returns a Promise, not the cart ID
if (!cartId) { throw new Error(...) }  // never throws — a Promise is truthy
```
The `if (!cartId)` guard never fires, so the function proceeds with a Promise object instead of a string. The subsequent `updateCart(data)` call will silently fail or behave incorrectly. Every other call to `getCartId()` in the same file correctly uses `await`.

**Fix:** Change to `const cartId = await getCartId()`

---

### BUG-002: Duplicate `<option value={1}>` in cart quantity selector
**File:** `storefront/src/modules/cart/components/item/index.tsx` — lines 86–99
**Severity:** Medium — causes a duplicate "1" option in the dropdown, confusing UX and a React key warning

After the `Array.from` loop that renders options 1 through 10, there is a hardcoded extra `<option value={1} key={1}>1</option>`. This means "1" appears twice in the dropdown.

**Fix:** Remove the extra hardcoded `<option>` block.

---

### BUG-003: `next-sitemap.js` uses array concatenation with `+` instead of spread
**File:** `storefront/next-sitemap.js` — line 6
**Severity:** Low — sitemap exclusion is silently broken

```js
const excludedPaths = ["/checkout", "/account/*"]
exclude: excludedPaths + ["/[sitemap]"],   // BUG: array + array = string
```
In JavaScript, `array + array` coerces to a string. The `exclude` config receives a garbage string instead of an array.

**Fix:** Change to `[...excludedPaths, "/[sitemap]"]`

---

## SECURITY ISSUES

### SEC-001: Hardcoded default secrets in production-adjacent config
**Files:** `medusa-config.ts`, `.env`, `storefront/.env.local`, `storefront/.env.template`
**Severity:** Critical for any non-local deployment

```ts
jwtSecret: process.env.JWT_SECRET || "supersecret",
cookieSecret: process.env.COOKIE_SECRET || "supersecret",
```
The actual `.env` file also sets `JWT_SECRET=supersecret` and `COOKIE_SECRET=supersecret`. The storefront `.env.local` sets `REVALIDATE_SECRET=supersecret`.

**Action required before any production deployment:** Replace all three secrets with cryptographically random strings of at least 32 characters.

---

### SEC-002: Docker Compose exposes PostgreSQL and Redis on all interfaces with weak credentials
**File:** `docker-compose.yml`
**Severity:** High in any networked/shared environment

- PostgreSQL uses `POSTGRES_USER=medusa`, `POSTGRES_PASSWORD=medusa`
- Both Postgres (`5432`) and Redis (`6379`) are bound to `0.0.0.0` (all interfaces)
- Redis has no password configured

**Fix:** Change port bindings to `127.0.0.1:5432:5432` and `127.0.0.1:6379:6379`. Set Redis password. Use strong Postgres credentials.

---

### SEC-003: Admin UI reads auth token by scanning all of localStorage
**File:** `src/admin/routes/merch-events/page.tsx` — lines 34–55
**Severity:** Medium — fragile and potentially unsafe token handling

`getAuthHeaders()` tries four hardcoded `localStorage` key names, then scans all keys for any value that looks like a JWT (`val.startsWith("ey") && val.includes(".")`). Any `localStorage` value resembling a JWT could be sent as the Authorization header.

---

### SEC-004: No server-side input validation on admin merch-events POST/PUT routes
**Files:** `src/api/admin/merch-events/route.ts`, `src/api/admin/merch-events/[id]/route.ts`
**Severity:** Medium

Request body is cast directly without validation:
```ts
const { title, description, release_date, ... } = req.body as { title: string, ... }
```
A malformed `release_date` will silently produce an `Invalid Date` stored in the database.

**Fix:** Add zod (or Medusa's built-in validator) schema validation.

---

### SEC-005: Store-facing merch-events endpoint has no rate limiting
**File:** `src/api/store/merch-events/route.ts`
**Severity:** Low (read-only public data) — no rate limiting anywhere

No `src/api/middlewares.ts` exists. All custom API routes have no protection against scraping or abuse.

---

### SEC-006: `storefront/.env.local` contains publishable API key
**File:** `storefront/.env.local`
**Severity:** Low (publishable keys are public) — hygiene concern

Confirm git history does not contain this file.

---

## TECH DEBT

### TD-001: Three commented-out, non-functional cart features
**File:** `storefront/src/lib/data/cart.ts` — lines 281–322
**Severity:** Medium — dead code that misleads

- `applyGiftCard(code)` — body 100% commented out
- `removeDiscount(code)` — body 100% commented out
- `removeGiftCard(codeToRemove, giftCards)` — body 100% commented out

These functions are exported and give the impression the features work. Unfinished Medusa v2 migration work.

---

### TD-002: Email and password update in account profile are non-functional stubs
**Files:**
- `storefront/src/modules/account/components/profile-email/index.tsx` — lines 18–33
- `storefront/src/modules/account/components/profile-password/index.tsx` — lines 16–18

`updateCustomer` call commented out with `// TODO: It seems we don't support updating emails now?`. Password handler only calls `toast.info("Password update is not implemented")`. Users see forms that silently do nothing.

---

### TD-003: Cart quantity selector ignores actual inventory
**File:** `storefront/src/modules/cart/components/item/index.tsx` — lines 43–45

```ts
// TODO: Update this to grab the actual max inventory
const maxQtyFromInventory = 10
const maxQuantity = item.variant?.manage_inventory ? 10 : maxQtyFromInventory
```
Both branches return hardcoded `10`. Actual inventory is never consulted.

---

### TD-004: `MerchEvent` TypeScript type duplicated in two places
**Files:**
- `src/admin/routes/merch-events/page.tsx` — lines 4–10
- `storefront/src/modules/merch-events/components/upcoming-drops/index.tsx` — lines 1–8

Identical `type MerchEvent` defined locally in both. No shared types package.

---

### TD-005: `src/api/store/custom/route.ts` is a do-nothing stub
**File:** `src/api/store/custom/route.ts`

```ts
export async function GET(req, res) {
  res.sendStatus(200);
}
```
Medusa starter scaffold placeholder. Should be removed.

---

### TD-006: Seed script uses Medusa demo data, not WDIS-specific content
**File:** `src/scripts/seed.ts`

Products are "Medusa T-Shirt", "Medusa Sweatshirt", etc. with Medusa S3 images. Regions are European only (GB, DE, DK, SE, FR, ES, IT). Inventory set to `1,000,000` units.

---

### TD-007: Admin UI uses raw inline styles instead of Tailwind or Medusa UI
**File:** `src/admin/routes/merch-events/page.tsx`

Styled with verbose inline style objects (`inp`, `lbl`, etc.) instead of `@medusajs/ui` components.

---

### TD-008: `pg` listed as storefront dependency but never used
**File:** `storefront/package.json` — `"pg": "^8.11.3"`

No direct database access anywhere in the storefront. All data goes through the Medusa SDK.

**Fix:** Remove from `storefront/package.json`.

---

### TD-009: Medusa UI packages pinned to `latest`
**File:** `storefront/package.json`

```json
"@medusajs/icons": "latest",
"@medusajs/js-sdk": "latest",
"@medusajs/ui": "latest",
```
Any `npm install` could pull a breaking major version without warning.

**Fix:** Pin to specific versions.

---

### TD-010: `src/admin/i18n/index.ts` exports an empty object

Scaffolding placeholder. No i18n configured for admin extension.

---

## PERFORMANCE CONCERNS

### PERF-001: `UpcomingDrops` fetches using native `fetch` instead of Medusa SDK
**File:** `storefront/src/modules/merch-events/components/upcoming-drops/index.tsx` — lines 20–37

Bypasses centralized SDK client with locale headers. Prevents Next.js request deduplication.

---

### PERF-002: Middleware re-fetches region map on every cold start
**File:** `storefront/src/middleware.ts` — lines 13–63

Module-level in-memory cache with 1-hour TTL is useless in serverless/edge environments where each invocation has its own memory. No request coalescing or distributed cache.

---

### PERF-003: `getLocaleHeader()` called on every SDK fetch
**File:** `storefront/src/lib/config.ts` — lines 19–38

SDK client monkey-patched so every API call awaits `getLocaleHeader()`. Empty `catch {}` silently swallows locale errors.

---

### PERF-004: `UpcomingDrops` uses `<img>` instead of Next.js `<Image>`
**File:** `storefront/src/modules/merch-events/components/upcoming-drops/index.tsx` — line 65

Skips Next.js image optimization (resizing, WebP conversion, lazy loading, blur placeholder).

---

## FRAGILE AREAS

### FRAG-001: Admin auth token discovery depends on undocumented Medusa internals
**File:** `src/admin/routes/merch-events/page.tsx` — lines 34–55

Tries four possible localStorage keys then scans all keys for JWT-like values. If Medusa changes token storage, the admin page silently fails with 401s.

---

### FRAG-002: `setAddresses` redirects to unvalidated country code from form data
**File:** `storefront/src/lib/data/cart.ts` — line 385

```ts
redirect(`/${formData.get("shipping_address.country_code")}/checkout?step=delivery`)
```
Empty or malformed `country_code` produces broken URL like `//checkout?step=delivery`.

---

### FRAG-003: `placeOrder` redirects using potentially null country code
**File:** `storefront/src/lib/data/cart.ts` — lines 415–422

```ts
const countryCode = cartRes.order.shipping_address?.country_code?.toLowerCase()
redirect(`/${countryCode}/order/${cartRes?.order.id}/confirmed`)
```
If `country_code` is null/undefined (e.g., digital goods), redirect goes to `/undefined/order/...` — a 404.

---

### FRAG-004: No automatic status transitions for merch events
**Files:** `src/modules/merch-events/models/merch-event.ts`, `src/api/admin/merch-events/[id]/route.ts`

`status` field (`upcoming` / `live` / `sold_out`) must be changed manually. No background job transitions `upcoming` → `live` when `release_date` is reached.

**Mitigation:** Implement a scheduled Medusa job in `src/jobs/` that queries for events where `release_date <= NOW()` and `status = "upcoming"`.

---

### FRAG-005: Migrations directory is empty
**File:** `src/modules/merch-events/migrations/` (empty)

Merch-events table relies solely on Medusa's auto-migration. No schema history, no rollback capability.

---

### FRAG-006: `getBaseURL()` defaults to `https://localhost:8000` (HTTPS for local)
**File:** `storefront/src/lib/util/env.ts` — line 2

```ts
return process.env.NEXT_PUBLIC_BASE_URL || "https://localhost:8000"
```
Local dev servers typically run on `http://`. Can cause SSL certificate errors when env var is unset.

---

## KNOWN TODOS IN CODE

| Location | TODO |
|---|---|
| `storefront/src/lib/data/cart.ts:336` | Pass a POJO instead of a form entity to `setAddresses` |
| `storefront/src/modules/account/components/profile-email/index.tsx:18` | Email update unsupported — silently a no-op |
| `storefront/src/modules/account/components/profile-password/index.tsx:16` | Password change is a stub toast |
| `storefront/src/modules/cart/components/item/index.tsx:43` | Grab actual max inventory (currently hardcoded 10) |
| `storefront/src/modules/cart/components/item/index.tsx:85` | Update with v2 inventory management approach |
| `storefront/src/modules/products/components/thumbnail/index.tsx:9` | Fix image typings (`any[]`) |
| `storefront/check-env-variables.js:4` | Add docs link |

---

## OBSERVABILITY / OPERATIONAL CONCERNS

### OBS-001: OpenTelemetry instrumentation entirely commented out
**File:** `instrumentation.ts`

No tracing, metrics, or structured observability configured for backend.

---

### OBS-002: Only one integration test exists (health check ping)
**File:** `integration-tests/http/health.spec.ts`

The merch-events feature — primary custom development — has zero test coverage.

---

### OBS-003: No error monitoring configured

No Sentry, Datadog, or equivalent in backend or storefront.

---

## DEPENDENCY CONCERNS

- Storefront uses `yarn@4.12.0` (via `packageManager` field); backend uses `npm@11.6.2`. Running `npm install` in storefront may produce unexpected results.
- Not a monorepo workspace — dependency hoisting unavailable, versions can drift.
- `storefront/next.config.js` sets `eslint.ignoreDuringBuilds: true` and `typescript.ignoreBuildErrors: true` — TypeScript errors and ESLint violations do not fail the build.
