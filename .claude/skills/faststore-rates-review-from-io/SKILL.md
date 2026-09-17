---
name: faststore-rates-review-from-io
description: >
    How to add product ratings & reviews to a VTEX FastStore v4 storefront by integrating the
    legacy VTEX IO app `vtex.reviews-and-ratings` (the "old IO app") through FastStore's BFF.
    FastStore has NO native data wiring for reviews — `StoreProduct.review` / `aggregateRating`
    resolve empty and there is no native reviews UI — so this skill is the source of truth for
    doing it via the IO app's REST API. Use this whenever the task involves product reviews,
    star ratings, "avaliações", review counts, a reviews section, submitting/rendering reviews,
    showing rating stars on product cards / shelves / PLP / PDP, or wiring `reviews-and-ratings`
    into FastStore — even if the user doesn't name the app. Covers the install prerequisite
    first, then the BFF + UI code. Phase 1 (shelf card ratings) is fully implemented; PDP
    (reviews list + submit form) is documented as the next phase and will be expanded later.
metadata:
    type: project
    status: phase-1-shelves-done
---

# VTEX Reviews & Ratings in FastStore (via the `vtex.reviews-and-ratings` IO app)

## Why this skill exists

FastStore v4 exposes the schema.org review types (`StoreReview`, `StoreAggregateRating`) and
the `StoreProduct.review` / `StoreProduct.aggregateRating` fields, **but the VTEX platform
resolver returns them empty** — `review: () => []`, `aggregateRating: () => ({})` in
`node_modules/@faststore/api/src/platforms/vtex/resolvers/product.ts`. There is also **no
native reviews section or UI** in `@faststore/core`. So out of the box a FastStore store has
nowhere reviews come from and nothing renders them.

The data source we use is the **legacy VTEX IO app `vtex.reviews-and-ratings`** (the same app
the IO/Store-Framework storefront used). It ships a documented **REST API** and an admin for
moderation. We feed FastStore from that REST API through the **BFF extension** pattern
(`src/graphql/vtex/`) and render with FastStore UI. The IO app also has a GraphQL surface, but
from a FastStore (non-IO) stack the REST API is the clean, dependency-free path — so prefer REST.

> Golden rule: the IO app's API only exists once the app is **installed** on the account. If
> `/reviews-and-ratings/api/...` 404s from the render-server, the app is not installed. **Do
> the install step first.**

---

## Step 1 — Prerequisite: install the IO app (do this BEFORE any code)

The reviews API lives on the account's IO, served at
`https://{account}.myvtex.com/reviews-and-ratings/api/...`. It does not exist until installed.

1. Install `vtex.reviews-and-ratings` on the account — VTEX **App Store**
   (`https://apps.vtex.com/vtex-reviews-and-ratings/p`) or the CLI:
    ```bash
    vtex install vtex.reviews-and-ratings
    ```
2. **Verify it responds (read-only).** Reads are **public** (no auth) on the `myvtex.com`
   host — a clean way to confirm install + see the data shape:
    ```bash
    curl -s "https://{account}.myvtex.com/reviews-and-ratings/api/rating/{anyProductId}" \
      -H 'Accept: application/json'
    # installed →  {"average":0,"starsFive":0,...,"totalCount":0}
    # NOT installed → an HTML 404 page from vtex.render-server  (stop and install first)
    ```
    Note: `vtexcommercestable.com.br` is NOT the right host for these routes (returns HTML);
    always use `{account}.myvtex.com`.

If you only have an app token (no UI), you can confirm/probe with the app-token → VtexId flow
(same pattern as `faststore-cms-content-push-v4/scripts/cp-push-content.mjs` `authenticate()`),
but plain unauthenticated `curl` against `{account}.myvtex.com` is enough for reads.

---

## Step 2 — API reference (verified against a live account)

Base: `https://{account}.myvtex.com/reviews-and-ratings/api`

| Method       | Path                                                                         | Auth                                     | Purpose / shape                                                                                                          |
| ------------ | ---------------------------------------------------------------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| GET          | `/rating/{productId}`                                                        | **public**                               | `{ average, starsFive, starsFour, starsThree, starsTwo, starsOne, totalCount }`                                          |
| GET          | `/reviews?product_id=X&from=0&to=9&status=true&order_by=ReviewDateTime:desc` | **public**                               | `{ data: [ {id, productId, rating, title, text, reviewerName, reviewDateTime, approved, ...} ], range:{total,from,to} }` |
| POST         | `/review`                                                                    | **user token** (`VtexIdclientAutCookie`) | create one review. Body (all required): `{ productId, rating(int 1-5), title, text, reviewerName, approved(bool) }`      |
| GET          | `/review/{reviewId}`                                                         | public                                   | one review                                                                                                               |
| PATCH/DELETE | `/review/{reviewId}`, `/reviews`                                             | user token                               | moderation (approve/edit/delete)                                                                                         |

Key facts learned the hard way:

- **Reads need no permissions** and work anonymously on `{account}.myvtex.com`. Cache them.
- **`average` and `totalCount` are 0** until there are _approved_ reviews. New stores read all 0
  → render nothing (don't fake a score).
- **POST requires a VtexId user token.** For an anonymous storefront form, submit server-side
  with an app-token-exchanged token (`approved:false` → moderated) and/or use the logged-in
  shopper's session. `approved:false` keeps it out of `average` until an admin approves.
- The IO app config controls **anonymous reviews** and **auto-approval** — confirm the store's
  moderation policy before choosing `approved` true/false.

Discover/verify endpoints with the `vtex-developer` MCP: `search_endpoints("reviews and
ratings")`, then `get_endpoint_details(<id>)`.

---

## Step 3 — Code: Phase 1 (DONE) — real ratings on shelf product cards

Goal: replace the hardcoded `5.0` star mock on the custom shelf card with the real aggregate
rating, hidden when a product has no reviews. Pattern is reusable for PLP/PDP later.

### 3a. BFF — expose a `reviewSummary` field on `StoreProduct`

We add a **new** field rather than filling the native `aggregateRating` — the native field has
its own (empty) resolver and the merge precedence of overriding it is uncertain, so a new field
is unambiguous. Extends the existing `src/graphql/vtex/` tree.

`src/graphql/vtex/typeDefs/product.graphql`:

```graphql
extend type StoreProduct {
	reviewSummary: ProductReviewSummary!
}
type ProductReviewSummary {
	average: Float!
	totalCount: Int!
}
```

`src/graphql/vtex/resolvers/product.ts` — the resolver fetches the public rating endpoint
server-side. It **must be resilient**: a shelf renders N products → N calls, and a slow/down
reviews API must never slow or break product listings. So: short timeout, error → `0/0`, and a
small in-memory TTL cache.

```ts
const REVIEWS_ACCOUNT =
  process.env.VTEX_ACCOUNT || process.env.NEXT_PUBLIC_STORE_ID || '{account}'
const REVIEWS_TTL_MS = 5 * 60 * 1000
const REVIEWS_TIMEOUT_MS = 2500
const EMPTY_SUMMARY = { average: 0, totalCount: 0 }
const ratingCache = new Map<string, { value: typeof EMPTY_SUMMARY; expires: number }>()

async function fetchReviewSummary(productId: string) {
  if (!productId) return EMPTY_SUMMARY
  const cached = ratingCache.get(productId)
  if (cached && cached.expires > Date.now()) return cached.value
  let value = EMPTY_SUMMARY
  try {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), REVIEWS_TIMEOUT_MS)
    const res = await fetch(
      `https://${REVIEWS_ACCOUNT}.myvtex.com/reviews-and-ratings/api/rating/${encodeURIComponent(productId)}`,
      { headers: { Accept: 'application/json' }, signal: controller.signal }
    )
    clearTimeout(timer)
    if (res.ok) {
      const data: any = await res.json()
      value = { average: Number(data?.average) || 0, totalCount: Number(data?.totalCount) || 0 }
    }
  } catch { value = EMPTY_SUMMARY }
  ratingCache.set(productId, { value, expires: Date.now() + REVIEWS_TTL_MS })
  return value
}

// inside the StoreProduct resolver map:
reviewSummary: (root: any) =>
  fetchReviewSummary(String(root?.productId ?? root?.id ?? '')),
```

`src/graphql/vtex/resolvers/index.ts` already spreads the product resolver — no change.

**Restart `yarn dev` after this** — adding a `gql()` field/resolver requires codegen to
regenerate types + persisted-query metadata. (A green dev server that predates the change won't
have the field.)

### 3b. Consume it in the custom shelf query + card

`src/components/sections/Shelf/useShelfProducts.ts` — add to the product node:

```graphql
reviewSummary { average totalCount }
```

`src/components/sections/Shelf/ShelfProductCard.tsx`:

- extend the `ShelfProduct` interface: `reviewSummary?: { average: number; totalCount: number }`
- derive and render, **hiding when there are no reviews**:

```tsx
const ratingAverage = product.reviewSummary?.average ?? 0;
const hasRating = (product.reviewSummary?.totalCount ?? 0) > 0 && ratingAverage > 0;
// ...
{
	hasRating && (
		<span className={styles.cardRating} aria-label={`Avaliação ${ratingAverage.toFixed(1)} de 5`}>
			{ratingAverage.toFixed(1)}
			<StarIcon />
		</span>
	);
}
```

### 3c. Verify

1. Restart dev, then query the BFF directly (no reviews yet → all zeros, card hides rating):
    ```bash
    curl -s localhost:3000/api/graphql -H 'Content-Type: application/json' --data \
    '{"query":"query($l:[IStoreSelectedFacet!]!){product(locator:$l){productID reviewSummary{average totalCount}}}","variables":{"l":[{"key":"id","value":"<id>"}]}}'
    ```
2. Confirm shelves render cards but **no** card shows a rating (correct for a 0-review catalog).
   To see the render path with data, temporarily inject a `reviewSummary` into one card via
   `preview_eval` and screenshot, then revert — or, with the user's explicit OK, create ONE
   real review (`POST /review`, `approved:true`) for a known product, reload, screenshot, then
   delete it. Treat the POST as a live write (golden-rule confirmation).
3. `npx tsc --noEmit` (ignore `@faststore/core/experimental` codegen noise), then `yarn build`.

No CMS schema/content change is involved in Phase 1 — it's BFF + card only, so nothing to push.

---

## Phase 2 (NEXT — to be expanded when we build the product page)

When the PDP work happens, extend this skill with the concrete code. Planned shape:

- **PDP reviews section** (new custom section, e.g. `ProductReviews`): get `productId` from
  `usePDP()`; render with FastStore UI `Rating` (display) and `RatingField` / `RatingActionable`
  (input — both in `@faststore/ui`). Show the rating summary, a **paginated reviews list**
  (`GET /reviews?product_id=…&from&to&status=true`), and a **submit-review form**. Add the
  section to the `pdp` CMS content (schema + content push, gated per golden rule #13).
- **Submit auth — support both** (store policy here is anonymous _and_ logged-in):
    - logged-in shopper → submit with their session token;
    - anonymous → submit server-side via an app-token-exchanged VtexId token, `approved:false`
      (moderated in the VTEX Admin). Keep app credentials server-side only (see
      `headless-bff-architecture`); never expose `VTEX_APP_KEY`/`TOKEN` to the browser.
- **Inline PDP-title rating** → override the native `ProductDetails` section to show stars next
  to the title.
- **PLP native cards** → override the native `ProductCard` to surface `reviewSummary`.
- **Reviews list / submit** likely warrant a `thirdParty` query + mutation
  (`productReviews(productId, from, to)`, `submitProductReview(...)`) consumed via
  `useQuery_unstable` / `useLazyQuery_unstable`, rather than per-product fields, so the list is
  fetched lazily only on the PDP.

## Gotchas checklist

- App not installed → 404 HTML from render-server. Install first; verify with `curl`.
- Use `{account}.myvtex.com` for the API host (not `vtexcommercestable.com.br`).
- Reads are public + cacheable; **always cache** (per-product fan-out on shelves/PLP).
- Always degrade gracefully to `{average:0,totalCount:0}` — reviews must never break listings.
- Native `aggregateRating`/`review` stay empty; we use a custom field instead.
- Restart `yarn dev` after adding/altering the `gql()` field (codegen).
- `average`/`totalCount` are 0 until reviews are **approved** — don't render a fake score.
- POST needs a user token + a moderation decision (`approved`); respect the app's anon/approve config.
