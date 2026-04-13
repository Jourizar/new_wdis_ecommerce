# Architecture: Gallery Feature

**Project:** WDIS Ecommerce Site
**Researched:** 2026-04-12
**Confidence:** HIGH (codebase verified) / MEDIUM (library choices verified via official sources)

---

## 1. CSS Masonry in 2026 — Use CSS Columns, Not Native

### Native CSS Grid Masonry: NOT Production-Ready

MDN classifies `grid-template-rows: masonry` (CSS Grid Level 3) as **Experimental / Limited Availability** as of April 2026. It does not work in all major browsers without flags. Do not use it without a full fallback strategy.

**Verdict: Skip native CSS masonry entirely for this project.**

### CSS Columns Approach: Works Today, Zero JS

```css
.masonry {
  column-count: 3;
  column-gap: 1rem;
}
.masonry-item {
  break-inside: avoid;
  margin-bottom: 1rem;
}
```

**Pros:** No JS dependency, SSR-safe, works everywhere, Tailwind-friendly (`columns-3`, `break-inside-avoid`).
**Cons:** Columns fill top-to-bottom, not left-to-right. Visual order follows reading order within each column, not insertion order. For a brand gallery this is acceptable — items aren't numbered or sequentially ordered.

**Tailwind equivalent:**
```html
<div class="columns-1 sm:columns-2 lg:columns-3 gap-4">
  <div class="break-inside-avoid mb-4">...</div>
</div>
```

### JS Library Option: react-photo-album

If true masonry (shortest-column-first) is needed, use **react-photo-album v3.5.1** (released February 2026, actively maintained, 750 GitHub stars).

- Supports rows, columns, and masonry layouts
- SSR-friendly — produces server-rendered markup that looks correct on the client
- Next.js Image integration via `render.image` prop
- **Requires known image dimensions** (`width` + `height`) on each photo object — must be stored in the data model or queried at fetch time
- MIT licensed

```bash
# in storefront/
yarn add react-photo-album
```

**Recommendation: Start with CSS columns.** It matches the brutalist aesthetic (raw column stacking) and avoids a client-side JS dependency on the public page. Add react-photo-album only if the client demands true shortest-column-first placement.

### react-masonry-css: Do Not Use

Last commit April 2021. Abandoned. 25 open issues with no response. Skip.

---

## 2. next/image with Masonry Grids

### Key Facts

- `next/image` requires either explicit `width`/`height` props **or** the `fill` prop with a positioned parent.
- For masonry, images have variable heights — `fill` mode does not work naturally because it fills its parent container (requires known height).
- The practical approach for masonry with next/image:

**Option A — Store dimensions in the data model** (recommended):

Store `width` and `height` on the `GalleryItem` model (e.g., `width: model.number(), height: model.number()`). On upload, extract dimensions client-side via `new Image()` before saving. Then use `<Image src={url} width={w} height={h} />` with `className="w-full h-auto"` to let CSS control the rendered width while preserving aspect ratio.

**Option B — Use a plain `<img>` tag for the gallery**

The gallery is purely decorative/editorial. Server-side optimization via next/image is valuable but not critical. An `<img>` with `loading="lazy"` and `w-full h-auto` is simpler and fully valid for this use case.

**Recommendation: Option B for MVP, Option A if performance becomes a concern.** The brutalist aesthetic doesn't require pixel-perfect next/image optimization. Plain `<img loading="lazy" className="w-full h-auto" />` ships faster and sidesteps the dimension requirement entirely.

### next.config.js: Image Domains

The storefront's `next.config.js` already has `localhost` in `remotePatterns`. Local file uploads via `@medusajs/file-local` return URLs like `http://localhost:9000/uploads/filename.jpg` — already covered.

If S3 is added later, add the S3 hostname to `remotePatterns` (the config already has a conditional block for `MEDUSA_CLOUD_S3_HOSTNAME`).

---

## 3. Drag-to-Reorder in Admin: Use @dnd-kit

### Recommendation: @dnd-kit/sortable

**@dnd-kit** (monorepo at github.com/clauderic/dnd-kit) is actively maintained — latest release `@dnd-kit/collision@0.3.2` on February 19, 2026. 17,000 GitHub stars, 1,389 commits, 383 releases.

It is purpose-built for React sortable lists and is the de-facto standard, replacing the abandoned `react-beautiful-dnd`.

**Packages needed:**
```bash
# These go in the backend package.json (admin extension context)
npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities
```

**Core pattern for a sortable gallery list:**

```tsx
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core"
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"

// In the page component:
const sensors = useSensors(useSensor(PointerSensor))

function handleDragEnd(event) {
  const { active, over } = event
  if (active.id !== over.id) {
    const oldIndex = items.findIndex(i => i.id === active.id)
    const newIndex = items.findIndex(i => i.id === over.id)
    const reordered = arrayMove(items, oldIndex, newIndex)
    setItems(reordered)
    // PATCH /admin/gallery-items/reorder with { ids: reordered.map(i => i.id) }
  }
}

// Wrap list:
<DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
  <SortableContext items={items} strategy={verticalListSortingStrategy}>
    {items.map(item => <SortableItem key={item.id} item={item} />)}
  </SortableContext>
</DndContext>
```

**SortableItem component pattern:**
```tsx
function SortableItem({ item }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: item.id })
  const style = { transform: CSS.Transform.toString(transform), transition }
  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      {/* item UI */}
    </div>
  )
}
```

### Why Not HTML5 Drag API

No visual feedback during drag, no touch support, no accessible keyboard navigation. @dnd-kit solves all three. Not worth the DIY cost.

### Why Not react-beautiful-dnd

Abandoned in 2023 by Atlassian. Do not use.

---

## 4. Gallery Data Model

Mirrors the merch-events model pattern exactly. File location:
`src/modules/gallery/models/gallery-item.ts`

```typescript
import { model } from "@medusajs/framework/utils"

const GalleryItem = model.define("gallery_item", {
  id: model.id().primaryKey(),
  title: model.text(),
  caption: model.text().nullable(),
  image_url: model.text(),
  sort_order: model.number().default(0),
  published: model.boolean().default(false),
  width: model.number().nullable(),   // optional: for next/image optimization
  height: model.number().nullable(),  // optional: for next/image optimization
  created_at: model.dateTime(),       // auto-managed by Medusa
})

export default GalleryItem
```

**Field notes:**
- `sort_order`: integer, lower = shown first. Admin sets this via drag-reorder. Default 0. The reorder endpoint receives an ordered array of IDs and bulk-updates `sort_order` by array index.
- `published`: boolean toggle. Store API filters to `published: true`. Admin sees all.
- `image_url`: stores the URL returned by `POST /admin/uploads` (the `url` field from `data.files[0].url`).
- `width`/`height`: nullable. Only needed if you use next/image with explicit dimensions. Skip for MVP.
- `created_at`: Medusa's model DSL auto-manages this — do not declare it explicitly unless you need to override behavior. The `id` field via `model.id()` also generates `created_at` and `updated_at` automatically.

**Revised minimal model (drop width/height for MVP):**
```typescript
const GalleryItem = model.define("gallery_item", {
  id: model.id().primaryKey(),
  title: model.text(),
  caption: model.text().nullable(),
  image_url: model.text(),
  sort_order: model.number().default(0),
  published: model.boolean().default(false),
})
```

---

## 5. Medusa v2 /admin/uploads Flow

### How It Works (verified from Medusa source)

`POST /admin/uploads` accepts `multipart/form-data` with a `files` field. The existing merch-events admin page already does this:

```typescript
const formData = new FormData()
formData.append("files", file)
const data = await apiFetch("/admin/uploads", { method: "POST", body: formData })
```

### Response Shape

The Medusa file module service (`FileModuleService.upload`) internally maps provider results to a `FileDTO`:

```typescript
// FileDTO
{ id: string, url: string }
// where id = the file's storage key (e.g., "1234567890-filename.jpg")
// and url = the full accessible URL (e.g., "http://localhost:9000/uploads/1234567890-filename.jpg")
```

The admin API wraps this in a `files` array:
```json
{
  "files": [
    { "id": "1234567890-filename.jpg", "url": "http://localhost:9000/uploads/..." }
  ]
}
```

The existing upload handler in `merch-events/page.tsx` already handles the response correctly:
```typescript
const url = data.files?.[0]?.url ?? data.uploads?.[0]?.url ?? ""
```

**Copy this pattern exactly.** Store `url` in `image_url`.

### Current File Provider

`medusa-config.ts` uses `@medusajs/file-local` with `upload_dir: "uploads"` and `backend_url: "http://localhost:9000"`. Files are served at `http://localhost:9000/uploads/<key>`. No S3 configuration exists yet — this is fine for development. Production will need `@medusajs/file-s3`.

---

## 6. Module & API Route File Structure

Following the merch-events pattern exactly:

```
src/
  modules/
    gallery/
      index.ts              # Module(GALLERY_MODULE, { service })
      service.ts            # class GalleryService extends MedusaService({ GalleryItem })
      models/
        gallery-item.ts     # model.define("gallery_item", {...})
      migrations/           # generated by: npx medusa db:generate gallery

  api/
    admin/
      gallery-items/
        route.ts            # GET (list all), POST (create)
        [id]/
          route.ts          # PUT (update), DELETE (delete)
      gallery-items/reorder/
        route.ts            # POST (bulk sort_order update)

    store/
      gallery-items/
        route.ts            # GET (published only, ordered by sort_order ASC)

  admin/
    routes/
      gallery/
        page.tsx            # Admin UI: upload + CRUD + drag-reorder + publish toggle
```

### medusa-config.ts addition

```typescript
{
  resolve: "./src/modules/gallery",
},
```

---

## 7. Reorder API Pattern

The drag-reorder operation sends a POST to a dedicated endpoint with the new ordered array of IDs. The endpoint bulk-updates `sort_order`.

```typescript
// src/api/admin/gallery-items/reorder/route.ts
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const galleryService = req.scope.resolve(GALLERY_MODULE)
  const { ids } = req.body as { ids: string[] }

  await Promise.all(
    ids.map((id, index) =>
      galleryService.updateGalleryItems({ id }, { sort_order: index })
    )
  )

  res.json({ success: true })
}
```

The admin page calls this after every `onDragEnd` with `reordered.map(i => i.id)`.

---

## 8. Public Gallery Page

### Route Location

Following the existing storefront pattern, the gallery page lives at:
```
storefront/src/app/[countryCode]/(main)/gallery/page.tsx
```

This gives it the full site nav/footer layout (same layout group as `/store`, `/products`, etc.) and the country-code routing middleware.

### Data Fetch Pattern

Mirror `UpcomingDrops` exactly — a Server Component that fetches from the store API:

```typescript
// storefront/src/lib/data/gallery.ts
export async function getGalleryItems() {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL}/store/gallery-items`,
    { next: { revalidate: 300 } }  // 5-minute ISR — gallery changes infrequently
  )
  if (!res.ok) return []
  const data = await res.json()
  return data.items ?? []
}
```

No publishable API key header needed — custom store routes are unauthenticated (same as merch-events store route).

### Component Structure

```
storefront/src/modules/gallery/
  components/
    gallery-grid/
      index.tsx    # Server Component — renders masonry columns
    gallery-item/
      index.tsx    # Single image card with title + caption overlay
  templates/
    gallery-template.tsx  # Page-level composition
```

### Masonry Implementation (CSS Columns)

```tsx
// gallery-grid/index.tsx
export default function GalleryGrid({ items }) {
  return (
    <div className="columns-1 sm:columns-2 lg:columns-3 gap-4">
      {items.map(item => (
        <div key={item.id} className="break-inside-avoid mb-4">
          <GalleryItem item={item} />
        </div>
      ))}
    </div>
  )
}
```

```tsx
// gallery-item/index.tsx
export default function GalleryItem({ item }) {
  return (
    <div className="relative group border border-brand-purple overflow-hidden">
      <img
        src={item.image_url}
        alt={item.title}
        loading="lazy"
        className="w-full h-auto block"
      />
      {(item.title || item.caption) && (
        <div className="absolute inset-x-0 bottom-0 bg-black/80 p-3
                        translate-y-full group-hover:translate-y-0 transition-transform">
          <p className="font-display font-bold text-brand-cream text-sm uppercase tracking-wide">
            {item.title}
          </p>
          {item.caption && (
            <p className="text-brand-slate text-xs mt-1">{item.caption}</p>
          )}
        </div>
      )}
    </div>
  )
}
```

---

## 9. Pagination vs Infinite Scroll

**Recommendation: Static fetch with ISR, no pagination for MVP.**

Rationale:
- A brand gallery typically holds 20-60 images, not thousands.
- Fetching all published items in one request at page load is negligible (one `fetch` call returning IDs, URLs, and short strings — well under 50KB).
- ISR with `revalidate: 300` means the page rebuilds every 5 minutes after a publish/unpublish, keeping the public page fast without real-time polling.
- Pagination adds UI complexity (buttons, URL state) and infinite scroll adds client-side JS for a page that benefits from being a pure Server Component.

**Add pagination only if the gallery grows past ~100 published items and page load becomes measurable.**

If pagination is eventually needed, use cursor-based pagination via `limit`/`offset` query params on the store route, not page numbers — consistent with how Medusa's built-in list endpoints work.

---

## 10. Admin UI Pattern (page.tsx)

The gallery admin page at `src/admin/routes/gallery/page.tsx` follows `merch-events/page.tsx` exactly, with these additions:

1. **Publish/draft toggle** — a boolean field in the edit form (checkbox or toggle button calling PUT with `{ published: !item.published }`)
2. **Drag-to-reorder list** — wrap the item list in `DndContext` + `SortableContext` from `@dnd-kit/sortable`; call the reorder endpoint on `onDragEnd`
3. **Same `apiFetch` + `getAuthHeaders` pattern** — copy verbatim from merch-events

**@dnd-kit install location:** The admin extension runs inside the Medusa backend package, so install in the root `package.json` (not `storefront/package.json`):

```bash
npm install @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities
```

---

## 11. Complete Component / File Checklist

### Backend (root package)

| File | Purpose |
|------|---------|
| `src/modules/gallery/models/gallery-item.ts` | Data model |
| `src/modules/gallery/service.ts` | MedusaService wrapper |
| `src/modules/gallery/index.ts` | Module export + GALLERY_MODULE constant |
| `src/api/admin/gallery-items/route.ts` | GET all, POST create |
| `src/api/admin/gallery-items/[id]/route.ts` | PUT update, DELETE |
| `src/api/admin/gallery-items/reorder/route.ts` | POST bulk sort_order update |
| `src/api/store/gallery-items/route.ts` | GET published items, sorted |
| `src/admin/routes/gallery/page.tsx` | Admin UI |
| `medusa-config.ts` | Add gallery module registration |

### Storefront

| File | Purpose |
|------|---------|
| `storefront/src/app/[countryCode]/(main)/gallery/page.tsx` | Public gallery page |
| `storefront/src/modules/gallery/components/gallery-grid/index.tsx` | Masonry CSS columns layout |
| `storefront/src/modules/gallery/components/gallery-item/index.tsx` | Single image card |
| `storefront/src/modules/gallery/templates/gallery-template.tsx` | Page-level composition |

### Migrations

After creating the module, run:
```bash
npx medusa db:generate gallery
npx medusa db:migrate
```

---

## 12. Key Decisions Summary

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Masonry layout | CSS columns (`columns-3 break-inside-avoid`) | No JS, SSR-safe, brutalist aesthetic suits column-stacking, native CSS masonry not production-ready |
| JS masonry fallback | react-photo-album v3.5.1 | Actively maintained (Feb 2026), SSR-friendly, Next.js Image support — use only if column order is a problem |
| Drag-to-reorder | @dnd-kit/sortable | Actively maintained (Feb 2026), React-first, accessibility-aware, replaces abandoned react-beautiful-dnd |
| Image rendering | `<img loading="lazy" className="w-full h-auto" />` | Avoids next/image dimension requirement; CSS columns gives natural aspect-ratio preservation |
| Upload flow | Mirror existing `apiFetch("/admin/uploads")` + `data.files[0].url` | Pattern already proven in merch-events admin; FileDTO returns `{ id, url }` |
| Store endpoint auth | Unauthenticated (no publishable API key) | Consistent with merch-events store route pattern |
| ISR revalidation | `revalidate: 300` (5 minutes) | Gallery changes rarely; avoids real-time fetch overhead; much less frequent than drops (60s) |
| Pagination | None for MVP | Gallery expected to stay under 100 items; single fetch is cheap; keeps page a pure Server Component |

---

## Confidence Assessment

| Area | Confidence | Basis |
|------|------------|-------|
| Module/service/route patterns | HIGH | Read directly from existing codebase source |
| Upload response shape (`data.files[0].url`) | HIGH | Verified from Medusa source (FileModuleService maps `key`→`id`, `url`→`url`) + existing working admin code |
| @dnd-kit sortable | HIGH | Official GitHub repo confirmed active maintenance Feb 2026 |
| CSS masonry (columns approach) | HIGH | Standard CSS, no version dependency |
| Native CSS masonry status | HIGH | MDN confirms "Experimental / Limited Availability" April 2026 |
| react-photo-album | MEDIUM | GitHub confirmed v3.5.1 Feb 2026, SSR-friendly, Next.js compatible — but not tested against this specific stack |
| next/image with masonry | MEDIUM | Known constraint (requires dimensions for fixed size, fill requires known parent height) — recommendation to use plain `<img>` is conservative |

---

*Sources:*
- *Medusa source: `packages/modules/file/src/services/file-module-service.ts` — FileDTO shape confirmed*
- *MDN: https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout/Masonry_layout — native masonry status*
- *react-photo-album: https://github.com/igordanchenko/react-photo-album — v3.5.1, Feb 19 2026*
- *@dnd-kit: https://github.com/clauderic/dnd-kit — @dnd-kit/collision@0.3.2, Feb 19 2026*
- *Codebase: `src/admin/routes/merch-events/page.tsx`, `src/modules/merch-events/`, `src/api/admin/merch-events/` — patterns verified by direct read*
