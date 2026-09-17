# Event Catalog — GA4 field specs, helper APIs, wiring examples

Every event below is emitted through a helper in `src/sdk/analytics/`. The helper
owns the item mapping; you supply the product/cart data and (for views) the
element to observe. GA4 references are linked per event.

## Contents

- [Enrichment envelope (context.ts)](#enrichment-envelope-contextts)
- [Shared item shape](#shared-item-shape)
- [view_item](#view_item)
- [view_item_list](#view_item_list)
- [view_promotion / select_promotion](#view_promotion--select_promotion)
- [view_cart](#view_cart)
- [add_to_cart / remove_from_cart](#add_to_cart--remove_from_cart)
- [add_to_wishlist](#add_to_wishlist)
- [search](#search)
- [categoryTree enrichment (cart)](#categorytree-enrichment-cart)
- [Adding a new event](#adding-a-new-event)
- [Checkout readiness (TODO)](#checkout-readiness-todo)

---

## Enrichment envelope (context.ts)

`withEventContext(params, name)` in [`context.ts`](../../../src/sdk/analytics/context.ts)
is called by every helper. It returns `params` plus `event_id`, `event_time`, and
nested `page` / `traffic` / `consent` / `user`, then **deep-compacts** (drops
`undefined`/`null`/`''`/empty objects — keeps `0`/`false`). Ecommerce events nest the
whole thing under `ecommerce`; `search` stays flat.

```jsonc
// add_to_cart (ecommerce)
{
	"event": "add_to_cart",
	"ecommerce": {
		"event_id": "add_to_cart-<uuid>",
		"event_time": 1782261432,
		"page": { "page_type": "home", "page_path": "/", "language": "pt-BR", "country": "BR", "...": "..." },
		"traffic": { "gclid": "...", "utm_source": "google", "client_id": "111.170...", "landing_page": "/" },
		"user": { "login_status": "logged_out", "visitor_type": "guest" },
		"currency": "BRL",
		"value": 1.2,
		"items": [
			/* shared item shape */
		],
	},
}
```

Helpers for the readers: `getPageContext()`, `getTraffic()` (first-touch, persisted to
`localStorage`), `getConsent()` (omitted unless a CMP/Consent-Mode signal exists),
`getUser()`, `currencyCode()`, `compact()`. Session context arrives via
`AnalyticsSessionBridge` (mounted in `NavbarCustom`) → `setAnalyticsSession()`.

**Not enriched (framework-emitted):** `page_view` comes from core code under
`.faststore/` and can't be wrapped from `src/` — handle it at GTM/server or via a
`@faststore/core` patch. The shelf buy button IS enriched (it uses a custom handler,
not `useBuyButton` — see add_to_cart below); any remaining native `useBuyButton`
usage (KitShelf, native PDP) still emits the framework's bare event.

---

## Shared item shape

All product-bearing events build their `items[]` from the same fields so GA4 can
join them across the funnel:

| GA4 field                            | Source                                          |
| ------------------------------------ | ----------------------------------------------- |
| `item_id`                            | `isVariantOf.productGroupID`                    |
| `item_name`                          | `isVariantOf.name ?? name`                      |
| `item_brand`                         | `brand.name`                                    |
| `item_variant`                       | `sku`                                           |
| `item_category`, `item_category2..5` | `categoriesFromTree(categoryTree)`              |
| `price`                              | offer/low price                                 |
| `index`                              | 0-based position in the list (where applicable) |
| `product_reference_id`               | `gtin`                                          |

`categoriesFromTree(tree)` (in `src/sdk/analytics/itemList.ts`) maps an ordered
category-name array to `item_category` + `item_category2..5`, dropping absent
levels. `toGa4Item(product, index, listName?, listId?)` builds a full list item.

---

## view_item

Fires once per product when the PDP opens.
GA4: <https://developers.google.com/analytics/devguides/collection/ga4/reference/events#view_item>

- **Params:** `currency`, `value`, `items[]` (normally the single product being
  viewed).
- **Who emits it:** core's `ProductDetails` section sends this natively — **but only
  while you use it**. The moment the store ships its own ProductDetails/ProductInfo
  override, the event disappears silently and the PDP goes untracked. Check which
  one is live before wiring, or you will either lose the event or double it.

**Wire it:** unlike list events, `view_item` belongs on mount rather than on
scroll-into-view — the shopper opening the page _is_ the view, and the product
block is above the fold anyway. Fire once per product id so a variant switch that
re-renders the page doesn't re-count:

```tsx
// dedupe on the product id; the ref survives StrictMode's double-invoke,
// so this stays at one event per product in dev as well as prod
const sentFor = useRef<string | null>(null);
useEffect(() => {
	if (sentFor.current === product.id) return;
	sentFor.current = product.id;
	sendViewItem(product);
}, [product.id]);
```

Keep the component holding this hook free of early `return null` guards above it —
a conditional hook is a rules-of-hooks violation. If the surrounding component
already returns early (common in PDP info components), put the effect in a tiny
child component rendered inside the JSX instead.

---

## view_item_list

Fires once when a product list scrolls into view.
GA4: <https://developers.google.com/analytics/devguides/collection/ga4/reference/events#view_item_list>

- **Params:** `item_list_id?`, `item_list_name?`, `items[]` (each item also carries
  `item_list_name` / `item_list_id`).
- **Files:** `src/sdk/analytics/itemList.ts` (`sendViewItemList`, `toGa4Item`),
  `src/sdk/analytics/useViewItemList.ts` (IntersectionObserver hook).

**Wire it:** give the hook a ref on the list container, the products array, and a
list name. It fires once per view and re-arms when `listName` / products change
(so each tab of a tabbed shelf fires its own event).

```tsx
const trackRef = useRef<HTMLUListElement>(null)
useViewItemList(trackRef, products, listName, { listId })
// ...
<ul ref={trackRef}>{products.map((p, i) => <Card key={p.id} product={p} index={i} />)}</ul>
```

`list_name` convention: the section title; for tabbed shelves use
`` `${title} — ${tabLabel}` `` so tabs are distinguishable in GA4. On a PLP or
search page use the heading the shopper sees (collection name, or the search term)
and an `item_list_id` that says which surface it is — e.g. `product_listing` vs
`search_results`.

**Infinite scroll changes the rule.** A paginated grid accumulates, so firing the
whole array again on page 2 re-reports page 1 and inflates impressions. Report only
the products that just appeared, keep `index` absolute across pages, and reset the
"already reported" set when the term, sort or facets change (that's a new list, not
more of the old one). A quick check: after scrolling three pages, the number of
distinct `item_id`s across all `view_item_list` pushes should equal the number of
cards on the page, with none repeated.

---

## view_promotion / select_promotion

A banner that links somewhere is a GA4 "promotion". `view_promotion` fires when it
scrolls into view; `select_promotion` on click.
GA4: <https://developers.google.com/analytics/devguides/collection/ga4/reference/events#view_promotion>

- **Params:** `promotion_id?`, `promotion_name?`, `creative_name?`, `creative_slot?`,
  `items[]` (carrying the same promotion fields).
- **Files:** `src/sdk/analytics/promotion.ts` (`sendViewPromotion`,
  `sendSelectPromotion`), `src/sdk/analytics/PromotionLink.tsx` (the wrapper that
  fires both automatically).

**Wire it — the automatic path.** Render the banner's link through `PromotionLink`
instead of a raw `<a href>`. It observes itself for the view event and fires select
on click. Any new banner section gets tracking for free.

```tsx
<PromotionLink
	href={slide.link} // no href → renders children unwrapped, no events
	className={styles.slideLink}
	active={isCurrent} // carousels: only the visible slide tracks
	promotion={{
		promotion_id: slide.link, // we use the destination href as the id
		promotion_name: slide.caption || slide.alt,
		creative_name: 'hero', // the section type
		creative_slot: `hero_${i + 1}`, // section type + 1-based position
	}}
>
	{inner}
</PromotionLink>
```

Field convention (derived from existing CMS props — no dedicated CMS fields):
`promotion_name` ← caption/alt/title/name, `creative_name` ← section type (`hero`,
`banner`, `banner_grid`, `occasion`, `special_shelf`, `featured_product`),
`creative_slot` ← `${creative_name}_${n}`. The section may pass `promotion_id: href`,
but **`PromotionLink` normalizes it** at emit time (`buildPromotion`): a path-like id
is replaced with a **stable** `` `${page_type}_${creative_slot}` `` (e.g.
`home_hero_1`, never `/`), and the href is classified into
`promotion_destination: { type, url }` (`product`/`category`/`external`/`unknown`).

`PromotionLink` props: `href?`, `promotion`, `active?` (default true; for carousels
pass the slide's visibility so off-screen slides don't fire), `fallbackAs?`
(`'div' | 'span'` element to render when there's no href; default is no wrapper),
plus any anchor attributes (`className`, `tabIndex`, `onClick` — your `onClick` runs
after the select event).

---

## view_cart

Fires once each time the minicart opens.
GA4: <https://developers.google.com/analytics/devguides/collection/ga4/reference/events#view_cart>

- **Params:** `currency`, `value` (Σ price × qty), `items[]`.
- **Files:** `src/sdk/analytics/cart.ts` (`sendViewCart`), wired in
  `src/components/sections/CartSidebar/CartSidebar.tsx`.

**Wire it:** fire once on the open transition, after items are loaded. Reset a ref
on close so it re-fires next open. See `CartSidebar` for the full pattern, including
the [categoryTree enrichment](#categorytree-enrichment-cart) that guarantees
`item_category*` for items added outside our shelves.

```tsx
const sentRef = useRef(false);
useEffect(() => {
	if (!open) {
		sentRef.current = false;
		return;
	}
	if (sentRef.current || !items.length || missingSkus.length) return;
	sentRef.current = true;
	sendViewCart(items); // enriched items — see below
}, [open, items, missingSkus]);
```

---

## add_to_cart / remove_from_cart

Fires on a cart quantity delta (minicart +/− and the shelf buy button).
GA4: <https://developers.google.com/analytics/devguides/collection/ga4/reference/events#add_to_cart>

- **Params:** `currency`, `value`, `items[]` (single line).
- **Files:** `src/sdk/analytics/cart.ts` (`sendCartItemDelta`), wired in
  `src/components/sections/CartSidebar/CartItemRow.tsx` (minicart +/−) and
  `src/components/sections/Shelf/ShelfProductCard.tsx` (buy button).
- **Shelf buy button pattern:** to avoid the framework's bare `add_to_cart`, the
  shelf does NOT use `useBuyButton`. It fires `sendCartItemDelta(cartItem, +1, …)`,
  then `cartStore.addItem(cartItem)` + `syncFrameworkCart()` (store mutation is
  analytics-silent), then `useUI().openCart()` — one enriched event, no duplicate.
  Reuse this for any other custom add-to-cart control.

```ts
// delta > 0 → add_to_cart ; delta < 0 → remove_from_cart
sendCartItemDelta(item, next - quantity, currencyCode, { index, coupon });
```

For add-to-cart from a product card, build the cart item with the shared
`toCartItem` (in `ShelfProductCard.tsx`) so it carries `categoryTree` — the native
PDP path does not (that's why the cart enrichment below exists).

---

## add_to_wishlist

Fires when a favorite control is activated (add transition only — not on un-favorite).
GA4: <https://developers.google.com/analytics/devguides/collection/ga4/reference/events#add_to_wishlist>

- **Params:** `currency`, `value` (item price), `items[]` (single product).
- **Files:** `src/sdk/analytics/wishlist.ts` (`sendAddToWishlist`), wired in
  `src/components/sections/Shelf/ShelfProductCard.tsx`.

```tsx
const [favorited, setFavorited] = useState(false);
const onFavorite = () =>
	setFavorited((prev) => {
		if (!prev) sendAddToWishlist(product, index); // only when ADDING
		return !prev;
	});
// <button aria-pressed={favorited} onClick={onFavorite}>…</button>
```

The shelf heart is currently a visual mock (no public FastStore wishlist hook), so
this is analytics-only; `aria-pressed` gives it accessible state. If a real
wishlist backend appears, fire the event from the successful mutation instead.

---

## search

Fires when the user performs a search action.
GA4: <https://developers.google.com/analytics/devguides/collection/ga4/reference/events#search>

- **Params:** `search_term`. **Not an ecommerce event** — `sendSearch` sets
  `isEcommerceEvent: false` so the core AnalyticsHandler pushes it **flat**
  (`{ event: 'search', search_term }`), not nested under `ecommerce`. Without that
  flag the handler wraps every event's params in `ecommerce`, which is wrong for a
  non-ecommerce event.
- **Files:** `src/sdk/analytics/search.ts` (`sendSearch`), wired in
  `src/components/sections/NavbarCustom/NavbarCustom.tsx`.

**Wire it:** fire on the actual search action. The navbar search has several entry
points that all navigate to `/s?q=<term>` — wire each so suggestion clicks count too:
the desktop + mobile form `onSubmit`, the suggested-term links (`SearchTermList`),
and the "Ver todos os resultados" link.

```tsx
onSubmit={() => { sendSearch(trimmed); setOpen(false) }}
// term link / "see all":
onClick={() => { sendSearch(term); onPick() }}
```

Note: we fire from the search input (our code), **not** the `/s` results page — that
page is framework-owned (`.faststore/`, never edited) and renders only native
sections on this store. Firing on the action is also the correct GA4 semantic, so
direct-URL / back-button visits to `/s` intentionally don't count. The SDK is
already loaded on every page (core AnalyticsHandler), so the dynamic import resolves
from cache and the push lands before the form's GET navigation.

---

## categoryTree enrichment (cart)

**Why it exists:** cart events read `item_category*` from
`itemOffered.categoryTree`, our custom BFF field. Items added via **our shelves**
carry it (the shelf `toCartItem` includes it). Items added via the **native
FastStore PDP** are built from the framework's own cart fragment, which omits it —
so those lines would show empty categories.

**The fix:** `CartSidebar` resolves the missing trees from the BFF and merges them
into the items it hands to both `view_cart` and `CartItemRow` (so `add_to_cart` is
covered too). The lookup is `CategoryTreeProbe.tsx` — a hidden component, one per
SKU missing the field, running `ClientCartCategoryTreeQuery`
(`product(locator:[{key:"id",value:sku}]){ categoryTree }`). `view_cart` waits
until all probes resolve before firing.

If you touch the cart, keep this invariant: **the items passed to any cart event
must carry `categoryTree`** for every line, regardless of how it was added.

---

## Adding a new event

1. Check the [GA4 ecommerce events reference](https://developers.google.com/analytics/devguides/collection/ga4/reference/events)
   for a recommended event before inventing a custom one.
2. Add a helper to `src/sdk/analytics/` that dynamically imports `@faststore/sdk`,
   builds `items[]` from the shared shape (reuse `toGa4Item` / `categoriesFromTree`),
   and calls `sendAnalyticsEvent({ name, params })`. No-op on empty input.
3. For a "view" event, reuse the `IntersectionObserver` pattern (`useViewItemList`
   is a good template) — fire once, re-arm on data change.
4. Adding a new `gql()` op (like the cart probe) requires a `yarn dev` restart so
   codegen regenerates persisted-query metadata.
5. Verify by capturing `window.dataLayer` in the browser: wrap `dataLayer.push`,
   trigger the interaction, and confirm the `{ event, ecommerce }` shape. The
   framework resets `dataLayer` per event, so a live `push` wrapper is the reliable
   way to capture (scanning the array afterwards can miss them).

---

## Checkout readiness (TODO)

Future checkout events should reuse the existing building blocks — do NOT invent a
parallel path:

- Item shape → `toGa4Item` / `cartItemToGa4` (keeps `item_id`/`item_variant`/
  categories consistent with list & cart).
- Envelope → `withEventContext(params, name)` (event_id, event_time, page, traffic,
  consent, user).
- Customer matching → `buildUserData()` (consent-gated; normalized email/phone +
  external_id; **never** CPF/CNPJ or payment data).

Events to add when the checkout/confirmation pages exist: `begin_checkout`,
`add_shipping_info`, `add_payment_info`, `purchase`. `purchase` should carry:
`transaction_id`, `affiliation`, `currency`, `value`, `tax`, `shipping`, `coupon`,
`payment_type`, `shipping_tier`, `cart_id`, `cart_quantity`, `customer_type`,
`items`, `user_data`. These pages are framework/native today — wiring will likely
need a custom section or a framework patch (same constraint class as `page_view`).
