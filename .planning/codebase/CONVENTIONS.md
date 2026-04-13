# Coding Conventions

**Analysis Date:** 2026-04-12

## Naming Patterns

**Files:**
- Backend API route files: `route.ts` (flat name, directory provides context: `src/api/admin/merch-events/route.ts`)
- Backend model files: `kebab-case.ts` (e.g., `src/modules/merch-events/models/merch-event.ts`)
- Backend service files: `service.ts` per module (e.g., `src/modules/merch-events/service.ts`)
- Backend module index files: `index.ts` (e.g., `src/modules/merch-events/index.ts`)
- Storefront component files: `index.tsx` inside a named directory (e.g., `storefront/src/modules/account/components/account-info/index.tsx`)
- Storefront utility files: `kebab-case.ts` (e.g., `storefront/src/lib/util/get-product-price.ts`)
- Exception: `isEmpty.ts` uses camelCase — this is inconsistent with the kebab-case norm
- Storefront hook files: `use-kebab-case.tsx` (e.g., `storefront/src/lib/hooks/use-toggle-state.tsx`)
- Admin UI page files: `page.tsx` inside a named directory (e.g., `src/admin/routes/merch-events/page.tsx`)

**Functions:**
- camelCase for all functions: `retrieveCart`, `getOrSetCart`, `listProducts`, `getMerchEvents`
- Async server actions in storefront are `export async function` at top level
- React components: PascalCase (e.g., `MerchEventsPage`, `UpcomingDrops`, `AccountInfo`)
- Custom hooks: `use` prefix + camelCase (e.g., `useToggleState`, `useInView`)
- Event handlers: `handle` prefix + PascalCase action (e.g., `handleSubmit`, `handleEdit`, `handleDelete`, `handleImageUpload`)

**Variables:**
- camelCase throughout: `merchEventService`, `editingId`, `defaultSalesChannel`
- SCREAMING_SNAKE_CASE for module-level constants: `MERCH_EVENT_MODULE`, `EMPTY_FORM`, `STATUS_LABELS`, `STATUS_COLORS`, `STATUS_STYLES`
- Private/temporary variables use underscore prefix as needed: `_pageParam`

**Types / Interfaces:**
- PascalCase for type aliases and interfaces: `MerchEvent`, `AccountInfoProps`, `StateType`
- Prop types use `ComponentNameProps` pattern (e.g., `AccountInfoProps`)
- Local types defined inline in the same file as the component/function that uses them
- No separate `types/` files per module — types stay co-located

**Constants (Module-level):**
- SCREAMING_SNAKE_CASE for exported constants: `MERCH_EVENT_MODULE`
- Object-constant maps use SCREAMING_SNAKE_CASE keys: `STATUS_LABELS`, `STATUS_COLORS`, `STATUS_STYLES`

## Code Style

**Formatting:**
- No Prettier config in the backend (`wdis_ecommerce_site/`) — code relies on editor defaults
- Storefront uses Prettier 2.x (`storefront/package.json`), but no `.prettierrc` file was found — defaults apply
- 2-space indentation observed throughout all `.ts` and `.tsx` files
- No trailing semicolons in backend TypeScript files (except `src/api/admin/custom/route.ts` and `src/api/store/custom/route.ts` which use semicolons — inconsistency between template-generated and hand-written files)
- Storefront TypeScript files consistently omit trailing semicolons

**Linting:**
- Backend: No ESLint config detected — no linting enforced
- Storefront: ESLint via `storefront/.eslintrc.js`, extends `next/core-web-vitals` only
- Next.js build has `ignoreBuildErrors: true` and `eslint.ignoreDuringBuilds: true` in `storefront/next.config.js` — TypeScript and lint errors do not block builds

**TypeScript:**
- Backend: TypeScript 5.6.x, strict mode not explicitly set in tsconfig
- Storefront: TypeScript 5.3.x, `strict: true` in `storefront/tsconfig.json`
- Type casting with `as` is used when necessary (e.g., `req.body as { ... }`, `e as Error`)
- `any` is used in some utility functions (`storefront/src/lib/util/get-product-price.ts`) where Medusa types are incomplete

## Import Organization

**Backend order (observed in `src/api/admin/merch-events/route.ts`):**
1. Framework imports (`@medusajs/framework/http`)
2. Internal module imports (relative paths: `../../../modules/merch-events`)

**Storefront order (observed in `storefront/src/lib/data/cart.ts`):**
1. `"use server"` directive (first line, before imports)
2. Internal lib imports (`@lib/config`, `@lib/util/...`)
3. External package imports (`@medusajs/types`, `next/cache`, `next/navigation`)
4. Internal data layer imports (`./cookies`, `./regions`, `@lib/data/locale-actions`)

**Path Aliases (storefront only):**
- `@lib/*` → `src/lib/*`
- `@modules/*` → `src/modules/*`
- `@pages/*` → `src/pages/*`
- Defined in `storefront/tsconfig.json`

**No path aliases in backend** — backend uses relative imports only.

## Error Handling

**Backend API routes:**
- No try/catch in route handlers — errors propagate to Medusa's framework error handler
- Service methods called directly with `await`; errors bubble up naturally
- Example from `src/api/admin/merch-events/route.ts`:
  ```typescript
  const events = await merchEventService.listMerchEvents({}, { order: { release_date: "ASC" } })
  res.json({ events })
  ```

**Storefront data layer:**
- Silent catch-and-return-null pattern for non-critical data fetches:
  ```typescript
  .catch(() => null)
  ```
- Explicit throws for missing required context:
  ```typescript
  throw new Error(`Region not found for country code: ${countryCode}`)
  ```
- `medusaError` utility at `storefront/src/lib/util/medusa-error.ts` re-throws with user-readable messages, logging error details to `console.error`

**Storefront components:**
- State-based error display using `const [error, setError] = useState<string | null>(null)`
- Error caught and set to state string: `setError(\`Failed to load events: ${(e as Error).message}\`)`
- Error cleared on new submission attempts: `setError(null)`
- Always wrapped in `try/catch/finally` with loading state reset in `finally`

**Custom API fetch wrapper (admin UI):**
- `apiFetch` helper in `src/admin/routes/merch-events/page.tsx` throws `new Error(\`${res.status}: ${text}\`)` on non-ok responses

## Logging

**Backend:**
- Uses Medusa's built-in logger resolved from container: `container.resolve(ContainerRegistrationKeys.LOGGER)`
- `logger.info()` for progress messages in scripts (e.g., `src/scripts/seed.ts`)
- No direct `console.log` in backend source

**Storefront:**
- `console.error` used in `storefront/src/lib/util/medusa-error.ts` for debugging
- No structured logging library

## Comments

**When to Comment:**
- JSDoc on exported functions for parameters and return values (e.g., `retrieveCart` in `storefront/src/lib/data/cart.ts`)
- Inline comments for non-obvious logic (e.g., `// Get auth token from localStorage — Medusa v2 admin stores it here`)
- TODO comments for known gaps: `// TODO: Update this to grab the actual max inventory`

**JSDoc usage:**
- Used on some storefront data functions (not consistent across all functions)
- Format: `@param name - description`, `@returns description`
- Example from `storefront/src/lib/data/cart.ts`:
  ```typescript
  /**
   * Retrieves a cart by its ID. If no ID is provided, it will use the cart ID from the cookies.
   * @param cartId - optional - The ID of the cart to retrieve.
   * @returns The cart object if found, or null if not found.
   */
  ```

## Function Design

**Size:** Functions are kept short and focused. Data-fetching functions handle one resource type each.

**Parameters:**
- Single object parameter for complex inputs: `listProducts({ pageParam, queryParams, countryCode, regionId })`
- Direct typed parameters for simple cases: `retrieveCart(cartId?: string, fields?: string)`

**Return Values:**
- Data functions return typed data or `null` (never `undefined` for nullable returns)
- API route handlers call `res.json({ key })` or `res.status(201).json({ key })`
- DELETE handlers return `{ id, deleted: true }`
- Always use `await` — no `.then()` chains except in `retrieveCart` (mixed style)

## Module Design (Backend)

**Module structure:**
```
src/modules/<module-name>/
├── index.ts          # Module registration: exports MODULE constant + Module()
├── service.ts        # Service class extending MedusaService
└── models/
    └── <model>.ts    # Model definition using model.define()
```

**Exports:**
- Module constant exported as named export from `index.ts`: `export const MERCH_EVENT_MODULE`
- Module definition exported as default: `export default Module(...)`
- Service exported as default: `export default MerchEventService`
- Models exported as default: `export default MerchEvent`

**Barrel files:** Not used. Each file is imported directly by path.

## React Component Design (Storefront + Admin)

**Component pattern:**
- Functional components only — no class components
- Server Components used by default in storefront (Next.js App Router)
- `"use client"` directive added only when client-side interactivity is needed
- `"use server"` directive on all data layer files in `storefront/src/lib/data/`

**Props:**
- Props type defined as a `type` (not `interface`) immediately before the component
- `data-testid` passed as prop for test targeting (e.g., `'data-testid'?: string` in `AccountInfoProps`)

**State:**
- State grouped by concern: loading states, form state, error state as separate `useState` calls
- Initial form state extracted as a named constant: `const EMPTY_FORM = { ... }`

**Styling:**
- Storefront: Tailwind CSS utility classes exclusively
- Admin UI (`src/admin/routes/merch-events/page.tsx`): Inline `React.CSSProperties` objects (no Tailwind in admin routes)
- Brand colors defined in `storefront/tailwind.config.js` as `brand.*` tokens: `brand-purple`, `brand-cyan`, `brand-pink`, `brand-slate`, `brand-black`, `brand-cream`

---

*Convention analysis: 2026-04-12*
