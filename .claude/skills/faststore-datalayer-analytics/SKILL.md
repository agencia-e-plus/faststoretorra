---
name: faststore-datalayer-analytics
description: "Project conventions for GA4 / dataLayer analytics events in this VTEX FastStore storefront — view_item_list, view_promotion, select_promotion, view_cart, add_to_cart / remove_from_cart, add_to_wishlist. Use this whenever you build, override, or modify a storefront section (shelves, banners, product lists, cart, PDP, wishlist) so the section ships with the right ecommerce tracking. Load it at the START of any section work to decide which events apply, and to reuse the shared helpers in src/sdk/analytics/ instead of hand-rolling sendAnalyticsEvent. Also use it whenever GTM, Partytown or gtmContainerId come up, when an event fires twice or not at all, or when you override a core component that was emitting an event (ProductDetails, CartSidebar, SearchInput, ProductCard links, buy buttons) — overriding silently drops its event. Triggers on: analytics, dataLayer, GA4, ecommerce events, tracking, view_item, view_item_list, view_promotion, select_promotion, view_cart, add_to_cart, remove_from_cart, add_to_wishlist, search / search_term, item_url, duplicated or missing events, 'measure this section', GTM, Partytown."
---

# FastStore DataLayer Analytics — Project Conventions

This storefront measures its funnel with GA4 ecommerce events pushed to
`window.dataLayer`. Events are emitted with `sendAnalyticsEvent` from
`@faststore/sdk`; the framework's default `AnalyticsHandler` (in `@faststore/core`)
turns each event into a `{ event, ecommerce }` push on `window.dataLayer`. **No GTM
container id is required** for the push to happen (`discovery.config.js`
`gtmContainerId` may be empty) — see the framework reference
[`faststore-storefront/references/analytics-events-and-gtm.md`](../faststore-storefront/references/analytics-events-and-gtm.md).

The point of this skill: every section that shows products, banners, or cart
content should ship with the matching event, built from the **shared helpers in
`src/sdk/analytics/`** — not a bespoke `sendAnalyticsEvent` call. That keeps the
item shape identical across the whole funnel (so GA4 reports stitch together) and
means a new section is one helper call away from being measured.

> **The rule that makes this stick:** when you build or override any section,
> proactively ask the user which dataLayer events the section should emit (see
> [§ When developing a section](#when-developing-a-section)). This is mirrored as a
> standing rule in the project `CLAUDE.md`.

> ⚠️ **`src/sdk/analytics/` may not exist yet.** On a freshly reset or newly
> scaffolded storefront these helpers have not been written. **Check first**
> (`ls src/sdk/analytics/`). If the directory is absent, this skill is the **spec to
> build it from**, not a description of existing code — create each helper with the
> shape documented in
> [`references/event-catalog.md`](references/event-catalog.md) as you wire the first
> section that needs it, and build only the helpers that section actually uses. File
> links below resolve only once the helpers exist.

---

## The events, and the sections that typically carry them

Section names below are **illustrative** — they name the kind of section each event
belongs to, not components guaranteed to exist in this repo. Map them to whatever the
current storefront actually calls its shelf, banner, minicart and navbar sections.

| Event                              | Fires when                                             | Typically wired in                                   | Helper                                 |
| ---------------------------------- | ------------------------------------------------------ | ---------------------------------------------------- | -------------------------------------- |
| `view_item_list`                   | a product list scrolls into view                       | any product shelf / tabbed shelf                     | `useViewItemList` + `sendViewItemList` |
| `view_promotion`                   | a linked banner scrolls into view                      | hero, banner, banner-grid, featured-product sections | `PromotionLink` (auto)                 |
| `select_promotion`                 | a linked banner is clicked                             | same as above                                        | `PromotionLink` (auto)                 |
| `view_cart`                        | the minicart opens                                     | the cart sidebar section                             | `sendViewCart`                         |
| `add_to_cart` / `remove_from_cart` | a minicart line qty changes; shelf buy button          | cart line row, shelf buy button                      | `sendCartItemDelta`                    |
| `add_to_wishlist`                  | the shelf favorite (heart) is clicked (add only)       | the shelf product card                               | `sendAddToWishlist`                    |
| `search`                           | the user performs a search (submit / suggestion click) | the navbar / search section                          | `sendSearch`                           |

Full GA4 field specs + each helper's signature are in
[`references/event-catalog.md`](references/event-catalog.md) — read it before
adding or changing an event.

---

## The enrichment envelope (every project-emitted event)

Every helper wraps its params with `withEventContext(params, name)` from
[`context.ts`](../../../src/sdk/analytics/context.ts), which adds — and then
**deep-compacts** (drops `undefined`/`null`/`''`/empty objects) — these fields:

- `event_id` — unique per action (`name-uuid`); CAPI/Pixel dedup-ready.
- `event_time` — Unix **seconds**.
- `page` — `{ page_location, page_path, page_title, page_referrer, page_type,
language, country }` (lightweight; never the CMS payload).
- `traffic` — first-touch `gclid/gbraid/wbraid/fbclid/ttclid/msclkid/utm_*`
  (persisted to `localStorage`), `landing_page`, `client_id` (from `_ga`). Only
  present keys; never fabricated.
- `consent` — Consent Mode/CMP state if available, else omitted (no CMP today).
- `user` — `{ user_id, login_status, visitor_type }` (internal id only; never PII).

For **ecommerce** events these land inside `ecommerce` (nested objects); for
**`search`** (flat, `isEcommerceEvent:false`) they ride at the top level. Session
context (`currency`/`country`/`language`/`user_id`) reaches the plain-function
helpers via `AnalyticsSessionBridge` (mounted in `NavbarCustom`), which feeds a
non-sensitive snapshot into the context store. `buildUserData()` + `normalizeEmail`/
`normalizePhone` exist for **future checkout** (consent-gated) — not attached to any
current event.

> **The shelf buy button is enriched too.** It does NOT use the framework's
> `useBuyButton` (which would fire its own bare `add_to_cart`); instead
> `ShelfProductCard` mutates the shared local cart store directly (analytics-silent,
> like the minicart) + calls `openCart()`, and fires ONE enriched `add_to_cart` via
> `sendCartItemDelta`. So both add paths (shelf + minicart) carry the full envelope.
>
> **Still framework-locked: `page_view`** (core `usePageViewEvent`) — pushed by
> framework code under `.faststore/`, no `src/` override, so it carries neither the
> envelope nor the slim page context. Handle it at the GTM/server container, or via a
> `patch-package` patch on `@faststore/core` (revisit on upgrade). Note: any _native_
> section that still uses `useBuyButton` (e.g. KitShelf, native PDP) will emit the
> framework's bare `add_to_cart` — route those through the same custom-handler pattern
> to enrich them.

---

## Core conventions (apply to every event)

1. **Use the shared helpers, never a raw `sendAnalyticsEvent`.** They centralize
   the item mapping so the payload is identical across events. If a new event type
   is genuinely needed, add a helper to `src/sdk/analytics/` rather than inlining.
2. **`item_id` is the product group** (`isVariantOf.productGroupID`), `item_variant`
   is the SKU. This is consistent across cart, list, and wishlist events.
3. **Categories come from the `categoryTree` BFF field**, flattened to GA4
   `item_category` / `item_category2..5` by `categoriesFromTree` (in
   [`itemList.ts`](../../../src/sdk/analytics/itemList.ts)). `categoryTree` is a
   custom resolver on `StoreProduct` (`src/graphql/vtex/resolvers/product.ts`) —
   any product query that needs categories must request it.
4. **"View" events fire once, on scroll-into-view**, via `IntersectionObserver`
   (threshold ~0.3), not on mount — that's the GA4 intent ("the user saw it"). Reuse
   `useViewItemList` / `PromotionLink`; don't re-implement observers.
5. **`sendAnalyticsEvent` is dynamically imported** (`import('@faststore/sdk')`) so
   the SDK stays out of the main bundle. All helpers already do this.
6. **Guard against empty/missing data** — helpers no-op on empty arrays and drop
   absent fields so the dataLayer never carries `undefined`s.
7. **Never write a component that pushes to `window.dataLayer`.** Core's
   `AnalyticsHandler` already subscribes to `useAnalyticsEvent` and pushes every
   event, with the `{ ecommerce: null }` clear GA4 wants in between. A second
   bridge — easy to write, because the framework docs show the shape — makes every
   event land **twice**, and the duplicate is near-invisible: identical payload,
   distinguishable only by key order (`{event, ecommerce}` from core vs whatever
   yours emits). Symptom is doubled revenue and impressions in GA4. Your job stops
   at `sendAnalyticsEvent`; the dataLayer is core's.
8. **Build `item_url` defensively.** `slug` has no leading slash and no `/p`
   suffix, so `` `${origin}${slug}` `` silently yields `https://loja.com.brtc001-…`.
   PDP products carry no `slug` at all. Resolve in this order: `slug` →
   `isVariantOf.skuVariants.slugsMap` matched on the SKU id → `seo.canonical`.
   Canonical alone is not enough — it points at the product group, so the SKU
   suffix is lost and every variant reports the same URL.
9. **Paginated lists report only what just appeared.** With infinite scroll the
   grid accumulates, so re-sending the whole array on each page makes GA4 count
   page 1's items again on page 2. Track the ids already reported and emit only the
   new ones, keeping `index` absolute across pages; reset when term, sort or facets
   change.
10. **Verify in the rendered dataLayer, never by reading the source.** Config
    merging, `isEcommerceEvent`, and Partytown forwarding are all resolved at render
    time — source reading gets this wrong in both directions. Load the page, then
    inspect `window.dataLayer`: check each event fires exactly once, that no two
    entries share an event name _and_ payload, and that item ids aren't repeated
    across list events.

---

## When developing a section

Before writing the component, decide what it should emit. Map the section to the
catalog and **ask the user to confirm** (the project `CLAUDE.md` requires this):

- **Renders a product list/grid/carousel?** → `view_item_list` on scroll-in. Pass a
  `listName` down to where the products + index live and call `useViewItemList`
  (see `ShelfBody`).
- **Renders a banner / image / card that links somewhere?** → wrap the link in
  `PromotionLink` and it emits `view_promotion` + `select_promotion` automatically.
  This is the "free tracking for new banner sections" path — prefer it over a raw
  `<a href>`.
- **Adds to cart?** → `sendCartItemDelta` (reuse the shelf's `toCartItem` shape so
  `categoryTree` is carried).
- **Shows cart contents?** → `sendViewCart` once on open.
- **Has a favorite/wishlist control?** → `sendAddToWishlist` on the add transition.

If the section is a new _kind_ (e.g. a comparison, a quiz, a store locator) that
doesn't map to an existing event, surface that to the user and propose either a
GA4 recommended event or a documented custom event — don't silently ship it
untracked.

### The Figma → analytics checklist (add to the section's MAP)

When the work comes from a Figma node (the `faststore-figma-section` pipeline), add
one line to the Figma → API inventory for **each measurable element**: the element,
the event it triggers, and the helper. Treat "no event" as an explicit decision the
user signed off on, not an omission.

---

## Overriding a core component? Re-wire the event it was sending

This is the quietest way to lose tracking. Several GA4 events are emitted by core
components, not by this project — so replacing one with a custom version removes
its event with no error, no warning, and no visible change until someone asks why a
report is empty. A storefront that overrides most of its UI ends up missing most of
its funnel.

| event              | emitted by core in                   | lost when you override                              |
| ------------------ | ------------------------------------ | --------------------------------------------------- |
| `view_item`        | `components/sections/ProductDetails` | a custom ProductDetails / ProductInfo               |
| `view_cart`        | `components/cart/CartSidebar`        | a custom minicart                                   |
| `select_item`      | `sdk/product/useProductLink`         | a custom ProductCard link                           |
| `remove_from_cart` | `sdk/cart/useRemoveButton`           | a custom cart item                                  |
| `search`           | `components/search/SearchInput`      | a custom searchbar                                  |
| `add_to_cart`      | `useBuyButton`                       | a buy button that writes to the cart store directly |

When you override any of these, re-emit the event from the replacement in the same
pass — not as follow-up work. `page_view` is the exception noted above: it has no
`src/` override point.

The inverse matters too: if you re-emit an event core still emits, you get the same
double-count as convention 7. Check which one is live before wiring.

---

## Reference files

- [`references/event-catalog.md`](references/event-catalog.md) — every event's GA4
  field spec, the matching helper signature, and a copy-paste wiring example. Read
  this before adding or modifying any event.

## Related skills / docs

- `faststore-storefront` — core coding rules; load first for any storefront work.
- `faststore-figma-section` — the section pipeline; this skill plugs into its MAP
  phase (the analytics checklist above).
- `faststore-storefront/references/analytics-events-and-gtm.md` — the framework-level
  `sendAnalyticsEvent` / `useAnalyticsEvent` / GTM reference this project builds on.
  **Read its GTM section before touching container config**: deleting
  `analytics.gtmContainerId` inherits VTEX's default container rather than disabling
  it, and while it is set core runs GTM inside Partytown _and_ forwards
  `dataLayer.push` into the worker — which silently starves any container you add on
  the main thread.
