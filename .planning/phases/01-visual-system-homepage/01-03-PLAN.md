---
phase: 01-visual-system-homepage
plan: 03
type: execute
wave: 2
depends_on:
  - "01-01"
files_modified:
  - storefront/src/modules/layout/templates/nav/index.tsx
  - storefront/src/modules/layout/components/side-menu/index.tsx
  - storefront/src/modules/products/components/product-preview/index.tsx
autonomous: false
requirements:
  - VIS-02
  - VIS-03
  - VIS-06

must_haves:
  truths:
    - "Nav has a thick 3px cyan bottom border and logo uses Syne weight 800 — reads as brutalist grid, not soft navigation"
    - "Desktop nav shows inline links with vertical rule separators between each cell (SHOP, ACCOUNT, CART)"
    - "Mobile nav (SideMenu popover) uses dark brutalist styling — dark panel, Syne font for menu items, cyan borders"
    - "Product cards display a 2px cyan/30% border with a 4px offset box-shadow creating the brutalist double-border effect"
    - "Product card border and shadow intensify on hover — full cyan opacity + neon glow bloom"
    - "Product names use Syne font-display font-bold — brutalist typography on card labels"
  artifacts:
    - path: "storefront/src/modules/layout/templates/nav/index.tsx"
      provides: "Grid nav layout — 3-column: [logo|links|cart], thick border-b, Syne display type on logo"
    - path: "storefront/src/modules/layout/components/side-menu/index.tsx"
      provides: "Updated SideMenu — dark brutalist panel, Syne type on menu items, cyan borders, hidden on small: breakpoint"
    - path: "storefront/src/modules/products/components/product-preview/index.tsx"
      provides: "Product card with brutalist double-border — border-[2px] border-brand-cyan/30 + shadow-[4px_4px_0px_#51D6FF]"
  key_links:
    - from: "nav/index.tsx"
      to: "side-menu/index.tsx"
      via: "SideMenu imported and rendered — only shown at mobile (hidden small:hidden)"
      pattern: "SideMenu.*small:hidden"
    - from: "product-preview/index.tsx"
      to: "globals.css .text-glow-cream (Plan 01)"
      via: "Product name uses font-display — glow optional, brutalist double-border is the primary VIS-06 deliverable"
      pattern: "shadow-\\[4px_4px_0px"
---

<objective>
Redesign the navigation bar and product cards with the brutalist visual language — thick exposed grid borders, Syne heavy display type, vertical rule separators in nav, and offset double-border on product cards.

Purpose: With the global design system (Plan 01) and hero animations (Plan 02) in place, these component updates complete the site-wide transformation. The nav is the first element users see on every page; the product cards are the primary conversion surface.

Output: Three files updated — nav gets a grid layout rebuild, side-menu gets dark brutalist styling, product-preview gets double-border card treatment.
</objective>

<execution_context>
@$HOME/.claude/get-shit-done/workflows/execute-plan.md
@$HOME/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/PROJECT.md
@.planning/ROADMAP.md
@.planning/phases/01-visual-system-homepage/RESEARCH.md
@.planning/phases/01-visual-system-homepage/01-01-SUMMARY.md

<interfaces>
<!-- Key contracts extracted from the codebase. Use these directly. -->

From storefront/src/modules/layout/templates/nav/index.tsx (current state — Server Component):
```tsx
// async Server Component. Receives: regions, locales, currentLocale from Promise.all
// Current structure:
// <div className="sticky top-0 inset-x-0 z-50 group">
//   <header className="relative h-16 mx-auto border-b duration-200 bg-brand-black border-brand-purple">
//     <nav className="content-container txt-xsmall-plus text-brand-cream flex items-center justify-between w-full h-full">
//       Left: SideMenu (hamburger)
//       Center: WDIS logo link
//       Right: Account link (hidden below small:) + CartButton
//     </nav>
//   </header>
// </div>
//
// KEEP: async function signature, all three data props, SideMenu, CartButton, LocalizedClientLink
// KEEP: "sticky top-0 inset-x-0 z-50" positioning — these are structural
// CHANGE: border-brand-purple → border-brand-cyan, add border-b-[3px]
// CHANGE: height h-16 → remove fixed height, let content define height with py-0
// CHANGE: flex layout → grid with 3 cols [auto_1fr_auto] at small: breakpoint
// CHANGE: logo font → font-display font-extrabold text-xl uppercase
```

From storefront/src/modules/layout/components/side-menu/index.tsx (current state — "use client"):
```tsx
// "use client" — uses HeadlessUI Popover
// Trigger: "Menu" text button
// Panel: h-[calc(100vh-1rem)] backdrop-blur-2xl dark panel bg-[rgba(3,7,18,0.5)]
// Menu items: Home, Store, Account, Cart — text-3xl links
// Footer: LanguageSelect, CountrySelect, copyright text
//
// KEEP: all functional logic (Popover, Transition, region/locale selects, countryToggleState)
// KEEP: data-testid attributes (used by tests)
// CHANGE: trigger button text "Menu" → add brutalist styling
// CHANGE: panel background → darker, add left border border-brand-cyan
// CHANGE: menu item links → font-display font-bold uppercase, add border-b separators
// CHANGE: hide entire SideMenu div at small: breakpoint (desktop uses inline nav instead)
```

From storefront/src/modules/products/components/product-preview/index.tsx (current state — Server Component):
```tsx
// Server Component. Returns:
// <LocalizedClientLink href={`/products/${product.handle}`} className="group">
//   <div data-testid="product-wrapper">
//     <Thumbnail ... />
//     <div className="flex txt-compact-medium mt-4 justify-between">
//       <Text className="text-ui-fg-subtle">{product.title}</Text>
//       <div>
//         {cheapestPrice && <PreviewPrice price={cheapestPrice} />}
//       </div>
//     </div>
//   </div>
// </LocalizedClientLink>
//
// KEEP: all props, all data logic, Thumbnail, PreviewPrice
// CHANGE: outer LocalizedClientLink className → remove "group" (conflicts with new hover pattern)
// CHANGE: data-testid="product-wrapper" div → add brutalist border classes
// CHANGE: product title → font-display font-bold uppercase tracking-tight text-brand-cream
// NOTE: <Text className="text-ui-fg-subtle"> comes from @medusajs/ui — replace with a plain span
//   to avoid Medusa UI light-mode color variable override
```

Brand color tokens (from tailwind.config.js):
```
brand-cyan:  #51D6FF
brand-pink:  #EC69D4
brand-cream: #EEEFC5
brand-black: #000000
```
</interfaces>
</context>

<tasks>

<task type="auto">
  <name>Task 1: Rebuild nav as brutalist grid layout + update SideMenu dark styling</name>
  <files>
    storefront/src/modules/layout/templates/nav/index.tsx,
    storefront/src/modules/layout/components/side-menu/index.tsx
  </files>
  <action>
**Part A — Rewrite nav/index.tsx:**

Replace the existing nav template entirely with the following. Keep all data fetching logic
and all imports. Only the JSX structure and classNames change:

```tsx
import { Suspense } from "react"

import { listRegions } from "@lib/data/regions"
import { listLocales } from "@lib/data/locales"
import { getLocale } from "@lib/data/locale-actions"
import { StoreRegion } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import CartButton from "@modules/layout/components/cart-button"
import SideMenu from "@modules/layout/components/side-menu"

export default async function Nav() {
  const [regions, locales, currentLocale] = await Promise.all([
    listRegions().then((regions: StoreRegion[]) => regions),
    listLocales(),
    getLocale(),
  ])

  return (
    // sticky positioning + z-50 preserved — structural requirement
    <div className="sticky top-0 inset-x-0 z-50">
      <header className="bg-brand-black border-b-[3px] border-brand-cyan">
        {/*
          Brutalist grid nav (VIS-02):
          - 3-column grid: [logo] [links] [cart]
          - Each cell separated by vertical rule (border-r on logo, border-l on cart)
          - No padding on the outer nav — cells carry their own padding for flush border alignment
          - SideMenu is visible only below the `small` (1024px) breakpoint
          - Inline links are visible only at `small:` and above
        */}
        <nav
          className="grid grid-cols-[auto_1fr_auto] items-stretch w-full"
          aria-label="Main navigation"
        >
          {/* === LOGO CELL === */}
          {/* Border-r creates vertical rule separating logo from nav links */}
          <div className="flex items-center border-r-[3px] border-brand-cyan">
            <LocalizedClientLink
              href="/"
              className="font-display font-extrabold text-xl uppercase tracking-tight text-brand-cream px-6 py-4
                         hover:bg-brand-cyan hover:text-brand-black
                         transition-colors duration-150"
              data-testid="nav-store-link"
            >
              WDIS
            </LocalizedClientLink>
          </div>

          {/* === CENTER LINKS CELL (desktop) + SIDEMENU TRIGGER (mobile) === */}
          <div className="flex items-stretch">
            {/*
              SideMenu: visible below small: breakpoint only.
              At small: and above, the inline link row takes over.
              The small: prefix uses the custom screen size from tailwind.config.js: 1024px.
            */}
            <div className="small:hidden flex items-center px-4">
              <SideMenu regions={regions} locales={locales} currentLocale={currentLocale} />
            </div>

            {/* Inline nav links — desktop only (small: and above) */}
            <div className="hidden small:flex items-stretch">
              <LocalizedClientLink
                href="/store"
                className="flex items-center px-6 py-4 text-xs font-bold tracking-[0.2em] uppercase
                           text-brand-cream border-r-[3px] border-brand-cyan/20
                           hover:text-brand-cyan hover:border-brand-cyan
                           transition-colors duration-150"
              >
                Shop
              </LocalizedClientLink>
              <LocalizedClientLink
                href="/account"
                className="flex items-center px-6 py-4 text-xs font-bold tracking-[0.2em] uppercase
                           text-brand-cream border-r-[3px] border-brand-cyan/20
                           hover:text-brand-cyan hover:border-brand-cyan
                           transition-colors duration-150"
                data-testid="nav-account-link"
              >
                Account
              </LocalizedClientLink>
            </div>
          </div>

          {/* === CART CELL === */}
          {/* border-l creates vertical rule on the right side */}
          <div className="flex items-stretch border-l-[3px] border-brand-cyan">
            <Suspense
              fallback={
                <LocalizedClientLink
                  className="flex items-center px-6 py-4 text-xs font-bold tracking-[0.2em] uppercase
                             text-brand-cyan hover:bg-brand-cyan hover:text-brand-black
                             transition-colors duration-150"
                  href="/cart"
                  data-testid="nav-cart-link"
                >
                  Cart (0)
                </LocalizedClientLink>
              }
            >
              <CartButton />
            </Suspense>
          </div>
        </nav>
      </header>
    </div>
  )
}
```

**Part B — Update side-menu/index.tsx styling only:**

The functional logic (Popover, Transition, toggleState, region/locale selects) MUST remain
unchanged — only className values are updated. Make the following targeted className changes:

1. The trigger button (Popover.Button):
   Change from:
   ```tsx
   className="relative h-full flex items-center transition-all ease-out duration-200 focus:outline-none hover:text-ui-fg-base"
   ```
   To:
   ```tsx
   className="relative h-full flex items-center px-4 text-xs font-bold tracking-[0.2em] uppercase text-brand-cream
              hover:text-brand-cyan transition-colors duration-150 focus:outline-none"
   ```

2. The PopoverPanel className — replace the long className string:
   Change from:
   ```tsx
   className="flex flex-col absolute w-full pr-4 sm:pr-0 sm:w-1/3 2xl:w-1/4 sm:min-w-min h-[calc(100vh-1rem)] z-[51] inset-x-0 text-sm text-ui-fg-on-color m-2 backdrop-blur-2xl"
   ```
   To:
   ```tsx
   className="flex flex-col absolute w-full sm:w-[320px] h-[calc(100vh-1rem)] z-[51] inset-x-0 text-sm m-2"
   ```

3. The inner panel div (data-testid="nav-menu-popup") className:
   Change from:
   ```tsx
   className="flex flex-col h-full bg-[rgba(3,7,18,0.5)] rounded-rounded justify-between p-6"
   ```
   To:
   ```tsx
   className="flex flex-col h-full bg-brand-black border-[2px] border-brand-cyan justify-between p-6"
   ```

4. The menu item links inside the `<ul>` map — change from:
   ```tsx
   className="text-3xl leading-10 hover:text-ui-fg-disabled"
   ```
   To:
   ```tsx
   className="font-display font-bold text-3xl uppercase leading-10 text-brand-cream
              border-b-[1px] border-brand-cyan/20 pb-4
              hover:text-brand-cyan transition-colors duration-150"
   ```

5. The copyright Text component at the bottom — change from `txt-compact-small` to:
   ```tsx
   <span className="text-xs text-brand-slate font-sans">
     © {new Date().getFullYear()} WDIS. All rights reserved.
   </span>
   ```
   (Replace the `<Text>` component with a plain `<span>` to avoid Medusa UI color variable issues.)

Do NOT change: Transition props, Popover structure, toggle state logic, LanguageSelect,
CountrySelect, XMark button, data-testid attributes, or the Fragment imports.
  </action>
  <verify>
    `cd storefront && yarn build` — no TypeScript errors.
    At http://localhost:8000, inspect the nav:
    - Must show a 3px cyan bottom border on the nav bar
    - WDIS logo must use heavy display font (Syne Extra Bold) and have a right-side vertical rule
    - Cart area must have a left-side vertical rule
    - On mobile (resize to under 1024px): "Menu" button must appear in the left nav cell
    - On desktop (over 1024px): "Shop" and "Account" inline links must appear, "Menu" must be hidden
    - Click "Menu" on mobile: dark panel with cyan border opens, menu items use large Syne type
  </verify>
  <done>
    nav/index.tsx: grid-cols-[auto_1fr_auto] layout, border-b-[3px] border-brand-cyan, logo uses
    font-display font-extrabold, logo and cart cells have vertical rule borders.
    SideMenu: visible only below small: breakpoint. Inline links visible only at small: and above.
    side-menu/index.tsx: dark panel (bg-brand-black border-brand-cyan), Syne font on menu items,
    plain span for copyright (not Medusa Text component).
    yarn build passes without errors.
  </done>
</task>

<task type="auto">
  <name>Task 2: Apply brutalist double-border treatment to product cards</name>
  <files>
    storefront/src/modules/products/components/product-preview/index.tsx
  </files>
  <action>
Replace the entire content of `product-preview/index.tsx` with the following. All imports,
data logic, and sub-components (Thumbnail, PreviewPrice) are preserved. Only the wrapper
div classNames and the product title element change:

```tsx
import { listProducts } from "@lib/data/products"
import { getProductPrice } from "@lib/util/get-product-price"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Thumbnail from "../thumbnail"
import PreviewPrice from "./price"

export default async function ProductPreview({
  product,
  isFeatured,
  region,
}: {
  product: HttpTypes.StoreProduct
  isFeatured?: boolean
  region: HttpTypes.StoreRegion
}) {
  const { cheapestPrice } = getProductPrice({
    product,
  })

  return (
    <LocalizedClientLink href={`/products/${product.handle}`}>
      {/*
        VIS-06: Brutalist double-border / offset-border pattern.
        The box-shadow at 4px_4px_0px creates a hard offset "second border"
        without requiring extra DOM elements or the outline trick.
        Start with partial opacity (brand-cyan/30) so hover transition has both
        a start and end value for opacity interpolation.
        shadow-[4px_4px_0px_#51D6FF] is the brutalist offset shadow — always visible.
        On hover: border goes full opacity, shadow gains glow bloom.
      */}
      <div
        data-testid="product-wrapper"
        className="relative bg-brand-black
                   border-[2px] border-brand-cyan/30
                   shadow-[4px_4px_0px_#51D6FF]
                   hover:border-brand-cyan
                   hover:shadow-[4px_4px_0px_#51D6FF,0_0_20px_rgba(81,214,255,0.3)]
                   transition-all duration-150
                   group"
      >
        {/* Product image */}
        <Thumbnail
          thumbnail={product.thumbnail}
          images={product.images}
          size="full"
          isFeatured={isFeatured}
        />

        {/*
          Label bar — full-width, separated by top border matching card border style.
          border-t transitions from partial opacity to full on group-hover.
        */}
        <div
          className="border-t-[2px] border-brand-cyan/30 group-hover:border-brand-cyan
                     px-4 py-3 flex items-baseline justify-between
                     transition-colors duration-150"
        >
          {/*
            Product title — Syne font (VIS-03), uppercase, brutalist weight.
            Using a plain span instead of <Text className="text-ui-fg-subtle">
            to avoid Medusa UI light-mode color variables overriding brand-cream.
          */}
          <span
            className="font-display font-bold uppercase tracking-tight text-sm text-brand-cream"
            data-testid="product-title"
          >
            {product.title}
          </span>

          <div className="flex items-center gap-x-2 shrink-0">
            {cheapestPrice && <PreviewPrice price={cheapestPrice} />}
          </div>
        </div>
      </div>
    </LocalizedClientLink>
  )
}
```

Note on `shadow-[4px_4px_0px_#51D6FF]`: This uses Tailwind's arbitrary shadow value syntax.
In Tailwind v3, arbitrary values in `shadow-[...]` do NOT support CSS variables — use hex
values directly. The value `4px_4px_0px` is the X offset, Y offset, and blur — no spread
radius creates a hard-edge shadow (the brutalist "second border" effect).

Note on `hover:shadow-[4px_4px_0px_#51D6FF,0_0_20px_rgba(81,214,255,0.3)]`: CSS can only
transition box-shadow between values with the same number of shadow layers. The base shadow has
ONE layer. The hover shadow has TWO layers. This means CSS cannot interpolate the transition
between them — it will snap rather than animate. This is acceptable (and even on-brand for
brutalism) but if a smooth transition is desired, add a zero-opacity second shadow to the
base state: `shadow-[4px_4px_0px_#51D6FF,0_0_0px_rgba(81,214,255,0)]`. Use the two-layer
base if smooth transition is preferred.
  </action>
  <verify>
    `cd storefront && yarn build` — no TypeScript errors.
    At http://localhost:8000 (with products available):
    1. Product cards must show a thin partial-opacity cyan border with a hard 4px offset shadow
    2. On hover: border goes full cyan and a soft glow bloom appears around the card
    3. Product names must use Syne display font (compare to body text which uses Space Grotesk)
    4. Card label bar has a top border matching the card border
    If no products are visible (empty store), navigate to /store — product grid with brutalist cards
    must be visible there.
  </verify>
  <done>
    product-preview/index.tsx: wrapper div has border-[2px] border-brand-cyan/30 shadow-[4px_4px_0px_#51D6FF]
    hover:border-brand-cyan hover:shadow-[...glow...] transition-all duration-150.
    Product title uses font-display font-bold uppercase text-brand-cream (not Medusa Text component).
    All props and data logic preserved. yarn build passes.
  </done>
</task>

<task type="checkpoint:human-verify" gate="blocking">
  <what-built>
    Brutalist nav and product cards:
    - 3-column grid nav with thick cyan bottom border and vertical rule separators
    - Logo in heavy Syne display type, inline links at desktop, hamburger at mobile
    - Product cards with hard-edge offset double-border and neon glow on hover
  </what-built>
  <how-to-verify>
    1. Open http://localhost:8000 on a desktop browser
    2. Nav check:
       - Bottom of nav bar: 3px cyan line (not purple, not thin)
       - WDIS logo: heavy font, right-side vertical rule
       - CART: left-side vertical rule
       - "Shop" and "Account" links visible in the center with their own right-rule separators
       - Hover WDIS logo: background should invert to cyan, text to black (150ms snap, not ease)
    3. Mobile nav check (resize to < 1024px):
       - "Shop" and "Account" links must be hidden
       - "Menu" text appears in the left nav cell
       - Click "Menu": full-height dark panel slides in with cyan border, large Syne menu items
       - Close button (X) works
    4. Navigate to /store or scroll to product grid:
       - Each product card has a thin cyan border with a hard 4px offset shadow (the "double border" effect)
       - Hover a card: border goes full cyan, soft glow bloom appears
       - Product name text uses a visibly different font from the tab bar / body text (Syne vs Space Grotesk)
    5. Overall site check:
       - Check /cart and /account pages — Medusa UI components there may still show light backgrounds
         (acceptable for Phase 1 — Medusa UI dark override is deferred). Confirm the pages are
         not completely broken (text readable, forms usable).
  </how-to-verify>
  <resume-signal>
    Type "approved" if all checks pass. Describe specific issues if any:
    - "Nav links hidden at desktop" — breakpoint issue in small: class
    - "Logo font not heavy enough" — check font-display font-extrabold is loading Syne correctly
    - "Card shadow missing" — shadow-[4px_4px_0px_#51D6FF] may need quotes around the hex value
    - "Medusa checkout completely broken" — escalate, needs immediate CSS variable fix
  </resume-signal>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| nav/index.tsx → SideMenu (client) | Server Component passes props to Client Component — types must match exactly |
| ProductPreview → Medusa Text component | Replaced with plain span to avoid light-mode CSS var leakage; PreviewPrice (Medusa component) kept as-is |
| class="dark" + @medusajs/ui-preset | Switching nav and cards to brand tokens avoids CSS var conflicts in these components; checkout/account may still show Medusa light-mode styles |

## STRIDE Threat Register

| Threat ID | Category | Component | Disposition | Mitigation Plan |
|-----------|----------|-----------|-------------|-----------------|
| T-03-01 | Tampering | CartButton inside Suspense boundary | accept | CartButton is an existing tested component — its classNames are not changed. The Suspense fallback link is styled to match brutalist nav but is only shown during loading. |
| T-03-02 | Denial of Service | SideMenu Popover hidden via small:hidden but still in DOM | accept | HeadlessUI Popover renders open/closed state in JS — the DOM element is always present. Hidden via `small:hidden` is a display:none; no accessibility issue. |
| T-03-03 | Information Disclosure | data-testid attributes preserved on nav elements | accept | data-testid is for testing only, contains no sensitive data. Confirmed preserved in plan. |
| T-03-04 | Denial of Service | Medusa UI components on checkout/account breaking from dark body | mitigate | Phase 1 uses brand token classes (bg-brand-black, text-brand-cream) on custom components only. Medusa UI components keep their own CSS variables. Human-verify checkpoint confirms checkout/account pages remain usable. |
| T-03-05 | Tampering | Product title rendered from product.title (server data) | accept | product.title comes from Medusa backend, not user-submitted UI input. Rendered as text content (not innerHTML), no XSS risk. |
</threat_model>

<verification>
Overall brutalist component checks:
1. Nav has border-b-[3px] border-brand-cyan (not border-brand-purple)
2. Nav is grid-cols-[auto_1fr_auto] — 3-column grid structure confirmed in DOM
3. WDIS logo link has font-display font-extrabold applied
4. Inline links (Shop, Account) visible at small: breakpoint, SideMenu hidden
5. SideMenu visible at mobile, dark panel with brand-cyan border on open
6. Product card: border-[2px] border-brand-cyan/30 shadow-[4px_4px_0px_#51D6FF] confirmed
7. Product title uses font-display font-bold text-brand-cream (plain span, not Medusa Text)
8. Hover states functional on both nav logo and product cards
9. yarn build passes without TypeScript errors
10. Checkout and account pages not broken (Medusa UI components still readable)
</verification>

<success_criteria>
- nav/index.tsx: grid-cols-[auto_1fr_auto], border-b-[3px] border-brand-cyan, Syne font on logo
- nav/index.tsx: inline links at small:, SideMenu hidden at small: (small:hidden on mobile container)
- side-menu/index.tsx: bg-brand-black border-brand-cyan panel, font-display on menu items
- product-preview/index.tsx: brutalist double-border with offset shadow, hover glow, font-display product title
- yarn build passes without TypeScript errors
- Human checkpoint: nav grid, mobile menu, and card double-border visually confirmed
</success_criteria>

<output>
After completion, create `.planning/phases/01-visual-system-homepage/01-03-SUMMARY.md` with:
- Nav structure: confirmed grid layout, column widths used, breakpoints tested
- SideMenu: confirmed hidden at desktop, working at mobile
- Product card double-border: actual shadow value used, any adjustments needed
- @medusajs/ui color variable conflicts observed (if any) on checkout/account pages
- Any Tailwind v3 arbitrary value syntax issues encountered (shadow values, border values)
</output>
