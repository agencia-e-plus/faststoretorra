# Section CSS & data patterns (reusable)

Proven, store-agnostic recipes extracted from shipped FastStore v4 sections. Copy-paste
and adapt. All snippets assume a section's SCSS module wraps everything in
`@layer components { … }` (so theme tokens in `@layer theme` win without `!important`) and
is imported as a CSS Module (`styles.module.scss`). No global SCSS, no Tailwind.

Pair with `faststore-datalayer-analytics` for the analytics wiring and
`FRAMEWORK-CONSTRAINTS.md` for the foot-guns each of these dodges.

---

## 1. The 1320 centered container (align to Hero / Navbar)

Every custom page section should sit in the same centered column as the native Hero and
Navbar, with a 16px gutter on each side that collapses gracefully on narrow screens:

```scss
.section {
	box-sizing: border-box;
	width: min(var(--fs-grid-max-width, 1320px), 100% - 32px);
	margin-inline: auto;
}
```

`--fs-grid-max-width` is the framework's grid token (fallback `1320px`). `100% - 32px`
gives the 16px side gutters. Never hardcode `max-width: 1320px; padding: 0 16px` — the
`min()` form keeps the section flush with the rest of the page at every width.

---

## 2. Equal-height cards

Two situations, two techniques.

### 2a. One-row card grid — flex stretch

Cards in a single row that must share the tallest card's height (so buttons line up):

```scss
.row {
	display: flex;
	gap: 18px;
	align-items: stretch;
} // stretch = equal heights
.card {
	display: flex;
	flex-direction: column;
	flex: 1;
	min-width: 0;
}
.body {
	flex: 1;
} // fills remaining card height
.cta {
	margin-top: auto;
} // bottom-aligns the CTA across cards
```

`align-items: stretch` (the flex default, stated for clarity) makes every card as tall as
the row. `min-width: 0` stops long text from blowing out the track. `.body { flex: 1 }` +
`.cta { margin-top: auto }` is what actually bottom-aligns CTAs when some cards have an
extra element (e.g. a discount box) and others don't.

### 2b. Crossfade carousel — grid-stacking (no height flick)

When slides crossfade in place, every slide must occupy the **same** cell so the container
is always the tallest slide's height and switching slides never resizes it:

```scss
.card {
	display: grid;
	grid-template-areas: 'stack'; // one named cell
	min-height: 560px; // floor; tallest slide can exceed it
}
.slide {
	grid-area: stack; // ALL slides share the one cell → equal height
	opacity: 0;
	pointer-events: none;
	transition: opacity 500ms ease;
}
.slide[data-active='true'] {
	opacity: 1;
	pointer-events: auto;
}
```

Inactive slides keep their layout box (only `opacity`/`pointer-events` change), so they
still contribute to the shared cell's height — that's what removes the flick you get from
`display: none` toggling. Drive `data-active` from React state; a `--seconds` autoplay
timer maps straight to a CMS number prop (`setInterval(next, seconds * 1000)`).

---

## 3. Per-view carousel (configurable items-per-view)

A horizontal, scroll-snapping card row where a CMS prop decides how many cards are visible
per view; anything beyond that scrolls. Separate desktop/mobile counts.

**SCSS** — card width derived so exactly N fill the container minus the gaps:

```scss
.cards {
	--gap: 18px;
	--per-view: var(--per-view-d, 5);
	display: flex;
	gap: var(--gap);
	align-items: stretch;
	overflow-x: auto;
	scroll-snap-type: x mandatory;
	scroll-behavior: smooth;
	scrollbar-width: none;
	&::-webkit-scrollbar {
		display: none;
	}
}
.card {
	flex: 0 0 calc((100% - (var(--per-view) - 1) * var(--gap)) / var(--per-view));
	scroll-snap-align: start;
}
@media (max-width: 767px) {
	.cards {
		--per-view: var(--per-view-m, 1);
	} // mobile count (fractional peek OK, e.g. 1.2)
}
```

**TSX** — feed the two counts in as CSS vars, and track scroll to drive arrow state:

```tsx
<div
  className={styles.cards}
  ref={trackRef}
  style={{ "--per-view-d": String(perViewDesktop),
           "--per-view-m": String(perViewMobile) } as React.CSSProperties}
>

// scrollable / canPrev / canNext state:
const updateNav = useCallback(() => {
  const el = trackRef.current; if (!el) return
  const max = el.scrollWidth - el.clientWidth
  setNav({ scrollable: max > 4, canPrev: el.scrollLeft > 4, canNext: el.scrollLeft < max - 4 })
}, [])
useEffect(() => {
  updateNav()
  const el = trackRef.current; if (!el) return
  el.addEventListener("scroll", updateNav, { passive: true })
  window.addEventListener("resize", updateNav)
  return () => { el.removeEventListener("scroll", updateNav); window.removeEventListener("resize", updateNav) }
}, [updateNav, edges.length])                       // re-measure when data loads async

const paginate = (dir: number) => {
  const el = trackRef.current; if (!el) return
  el.scrollBy({ left: dir * el.clientWidth * 0.9, behavior: "smooth" })
}
```

A fractional `--per-view-m` (e.g. `1.2`) shows a peek of the next card on mobile — a good
swipe affordance. Hide the arrow buttons on mobile and let touch drive the scroll.

---

## 4. IS-backed custom shelf (real products, CMS overlays)

Render a bespoke card design over **real Intelligent Search products**, keeping only the
promo/badge bits in CMS. Reuse the framework's persisted `ClientManyProductsQuery` — do
**not** author a new `gql()` op (that would need a dev-server restart + persisted-query
regen, and duplicates a query the framework already ships):

```tsx
import { useProductsQuery } from 'src/sdk/product/useProductsQuery'; // framework SDK alias
import { useSession } from 'src/sdk/session';

const { currency } = useSession();
const data = useProductsQuery({
	first: numberOfItems > 0 ? numberOfItems : 5,
	sort: (sort || 'score_desc') as never,
	term: term || '', // full-text search term
	selectedFacets: facets, // [{ key, value }], both required
});
const edges = (data as any)?.search?.products?.edges ?? [];
```

Fields available on each `edge.node` (IS `ProductSummary`):

| Field                          | Path                                          |
| ------------------------------ | --------------------------------------------- |
| name                           | `node.name`                                   |
| slug (→ PDP link `/${slug}/p`) | `node.slug`                                   |
| brand / category label         | `node.brand.name` (or `node.brand.brandName`) |
| image                          | `node.image[0].url` (+ `.alternateName`)      |
| selling price                  | `node.offers.lowPrice`                        |
| list (strike-through) price    | `node.offers.offers[0].listPrice`             |

Price formatting via `Intl.NumberFormat` + the session currency:

```tsx
const format = (v?: number) =>
	typeof v === 'number' && v > 0
		? new Intl.NumberFormat('pt-BR', { style: 'currency', currency: currency?.code || 'BRL' }).format(v)
		: '';
```

**CMS overlays merge by index** — the `badges[]` array from CMS is applied to the product
at the same 0-based position (`badgeList[index]`), so editors control per-card promos
(video badge, discount box) while the base card data stays 100% catalog-driven.

**Cross-selling is the SAME query with one special facet.** To fetch products related to
the current PDP product (native `CrossSellingShelf` behavior), pass
`selectedFacets: [{ key: kind, value: productGroupID }]` where `kind ∈ "buy" | "view"`
and `productGroupID = String(usePDP()?.data?.product?.isVariantOf?.productGroupID ??
product?.id)`. Combine both modes in one section: a `crossSellingKind` prop adds that
facet, otherwise fall back to the editor's `term` / `selectedFacets`.

> ⚠️ **An empty `term` with no `selectedFacets` returns ZERO products** — IS needs a query
> context, so a shelf with no config silently renders nothing (the section vanishes). Give
> it a real term/facet, or a fallback: e.g. the current product's category from
> `usePDP()?.data?.product?.breadcrumbList?.itemListElement` (use the deepest category
> `name` — the last element is usually the product itself, so take `names[length-2]`).

**Add-to-cart per card:** wrap each card in a small child component (so `useBuyButton` is
called once per product) and build the full generated `CartItem` shape from the node
(`id`, `sku` → `node.sku`/`isVariantOf.productGroupID`/`id`, `seller.identifier` →
`node.offers.offers[0].seller.identifier`, price from `offers.lowPrice`). See the buy-box
section for the exact `as unknown as CartItem` shape the production build requires.

> Local caveat: the BFF often 500s for product/session GraphQL without a live session, so
> the shelf renders empty on localhost — verify on the WebOps branch deploy. See
> `FRAMEWORK-CONSTRAINTS.md`.

---

## 5. media-gallery widget (uploadable image / gif / video field)

To give a CMS field an upload button (instead of a bare URL text input), attach the native
media-gallery widget. Copy the shape the native Hero uses:

```jsonc
"src": {
  "title": "Media",
  "type": "string",
  "widget": {
    "ui:widget": "media-gallery",
    "restrictMediaTypes": {
      "video": true,
      "image": ["png", "jpg", "jpeg", "gif", "svg", "webp"]
    }
  }
}
```

The field stores the uploaded asset's URL as a string; the component reads it as a normal
`src`. Drop `"video": true` to restrict to images.

---

## 6. Inline-SVG icon module (avoid the public/ allowlist foot-gun)

FastStore only serves specific asset types from `public/` root (subdirs are dropped; some
raster formats too — see `FRAMEWORK-CONSTRAINTS.md`), and any `public/` change needs a dev
restart. For small UI glyphs, skip `public/` entirely — ship them as an inline-SVG module
drawn in `currentColor` so callers size/color via CSS:

```tsx
import type { SVGProps } from 'react';

export function PlayIcon(props: SVGProps<SVGSVGElement>) {
	return (
		<svg viewBox="0 0 24 24" width="9" height="9" fill="currentColor" aria-hidden {...props}>
			<path d="M8 5v14l11-7L8 5z" />
		</svg>
	);
}
```

`color` on the parent flows into the icon; no asset pipeline, no restart, no allowlist.

---

## 7. Raw analytics event (stores with no helper layer)

**Prefer** the store's `src/sdk/analytics/` helpers when they exist (see
`faststore-datalayer-analytics`). Only when a store has **no** helper layer, send events
directly via the SDK. `select_promotion` / `view_promotion` aren't in the SDK's typed
catalog, so cast loosely:

```tsx
function sendSelectPromotion(name: string) {
	const params = {
		creative_slot: 'product_shelf_custom',
		promotion_id: slug(name || 'product'),
		promotion_name: name || 'Product',
	};
	import('@faststore/sdk').then(({ sendAnalyticsEvent }) => {
		(sendAnalyticsEvent as (event: unknown) => void)({ name: 'select_promotion', params });
	});
}
```

---

## 8. Custom PDP — one section, sticky buy-box rail

FastStore blocks custom page templates except `/pvt/account` (forking
`src/pages/[slug]/p.tsx` → `error - Only these prefix pages: (/pvt/account) are allowed`).
So build the PDP as **one custom section** composed of sub-components, NOT a page fork and
NOT separate top-level sections. Why one section: `position: sticky` only holds while its
**containing block** is on screen — a buy box that must stay beside a tall left column of
content has to share ONE grid with that content. Separate top-level PDP sections render as
flat, full-width siblings (no shared 2-col wrapper we own), so a buy box in one can't stay
sticky beside the others.

```scss
@layer components {
	.grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 384px; // left rail + buy-box rail
		gap: 32px;
		align-items: start;
		width: min(var(--fs-grid-max-width, 1320px), 100% - 32px);
		margin-inline: auto;
	}
	.left {
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 16px;
	} // badges,gallery,info…
	.right {
		position: sticky;
		top: 24px;
		align-self: start;
	} // buy box
	@media (max-width: 1023px) {
		.grid {
			grid-template-columns: minmax(0, 1fr);
		}
		.right {
			position: static;
		}
	}
}
```

Product data in any child: `const product = usePDP()?.data?.product` (from `@faststore/core`);
SKU variants via the repo's `useProductVariantsWithPrices`; add-to-cart via `useBuyButton`
(`src/sdk/cart/useBuyButton`). Expose only the editorial/shelf bits as CMS props (nest child
prop groups under the parent section's schema, e.g. `badges` / `gallery` / `bundle` / `buyBox`).

**Un-stick the global header on the PDP** (a sticky navbar at `top:0` with a high z-index
overlaps the sticky buy box and hides the price). Scope it to the PDP with a root class the
PDP section toggles on mount, and react to it from the navbar module via `:global`:

```tsx
// in the PDP section component
useEffect(() => {
	const root = document.documentElement;
	root.classList.add('pdp-static-header');
	return () => root.classList.remove('pdp-static-header');
}, []);
```

```scss
// in the navbar section's *.module.scss — UNLAYERED so it beats the @layer components sticky
:global(html.pdp-static-header) .section {
	position: static;
}
```

This drops the header out of sticky on the PDP only; every other page keeps the sticky header.

The dynamic `import()` keeps the SDK out of the initial bundle. Golden rule #14 still
applies: ask the user which events the section should emit before wiring any of this.
