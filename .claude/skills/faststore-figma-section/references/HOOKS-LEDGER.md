# FastStore hooks ledger

> Single source of truth for "what's publicly reachable today" to wire a Figma element
> in a VTEX FastStore v4 storefront. Cite this in every plan that names a hook.
> **Refresh on every framework upgrade** by re-running the grep at the bottom of this
> file against the project's `node_modules`.

This ledger is framework-level (applies to any FastStore v4 store). Per-project
implementation references (e.g. a parallel cart store at `src/sdk/cart/index.ts`)
are notes — the API surface is the same.

---

## `@faststore/core/experimental` — `*_unstable` exports

Re-run the grep against your project's `node_modules` to confirm parity with this
ledger. The set of exports varies across `@faststore/core` versions.

### Cart

| Hook                                           | Mutates    | Notes                                                                                                                                                                                                       |
| ---------------------------------------------- | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `useBuyButton_unstable(item, shouldOpenCart?)` | yes        | Adds `item.quantity` to cart (auto-merges by id). Calls `openCart()` by default.                                                                                                                            |
| `useCartToggleButton_unstable()`               | open/close | Returns `{ onClick, 'data-items': totalItems }`. Single source of badge count.                                                                                                                              |
| `useCheckoutButton_unstable()`                 | navigate   | Wires the checkout button → `/checkout`.                                                                                                                                                                    |
| `useRemoveButton_unstable(item)`               | yes        | Removes a row entirely (sets qty to 0).                                                                                                                                                                     |
| `useCart_unstable()`                           | —          | **NOT EXPORTED.** To read live cart items + subtotal, create a parallel `createCartStore` from `@faststore/sdk` with namespace `fs::cart`. Reference the project's `src/sdk/cart/index.ts` for the pattern. |
| `useUpdateItemsQuantity_unstable()`            | —          | **NOT EXPORTED.** Quantity changes must go through the parallel `cartStore.updateItemQuantity(id, n)` then `syncFrameworkCart()` (dispatches `focus` to nudge the framework's persisted store).             |

### Product

| Hook                                               | Mutates | Notes                                |
| -------------------------------------------------- | ------- | ------------------------------------ |
| `useDiscountPercent_unstable(listPrice, price)`    | —       | Returns `0–100`.                     |
| `useFormattedPrice_unstable(value)`                | —       | Locale-aware currency string.        |
| `useLocalizedVariables_unstable()`                 | —       | Channel + locale facets for queries. |
| `useProductGalleryQuery_unstable()`                | —       | PLP gallery data.                    |
| `useProductLink_unstable(product, selectedFacets)` | —       | Resolves PDP URL.                    |
| `useProductQuery_unstable(slug)`                   | —       | PDP page data.                       |
| `useProductsPrefetch_unstable()`                   | —       | Prefetch helper.                     |

### Search

| Hook                              | Mutates | Notes                                                             |
| --------------------------------- | ------- | ----------------------------------------------------------------- |
| `useSuggestions_unstable(term)`   | —       | Autocomplete: returns `data.search.suggestions.{terms,products}`. |
| `useTopSearch_unstable()`         | —       | Top searches: returns `data.search.suggestions.terms`.            |
| `useSearchHistory_unstable()`     | local   | Persists recent terms.                                            |
| `useDelayedFacets_unstable()`     | —       | PLP facet UI helper.                                              |
| `useDelayedPagination_unstable()` | —       | PLP pagination UI helper.                                         |
| `useFilter_unstable()`            | local   | Toggle facets in URL state.                                       |

### Shipping & session

| Hook                               | Mutates     | Notes                           |
| ---------------------------------- | ----------- | ------------------------------- |
| `useShippingSimulation_unstable()` | —           | Simulate freight for a SKU set. |
| `getShippingSimulation_unstable()` | —           | Imperative variant.             |
| `useAuth_unstable()`               | login state | Auth status + sign-in/out.      |

### Newsletter

| Hook                       | Mutates | Notes              |
| -------------------------- | ------- | ------------------ |
| `useNewsletter_unstable()` | submit  | Newsletter signup. |

### GraphQL

| Hook                                            | Notes                                      |
| ----------------------------------------------- | ------------------------------------------ |
| `useQuery_unstable(query, variables, options?)` | Client-side GraphQL query against the BFF. |
| `useLazyQuery_unstable(query, options?)`        | Lazy variant.                              |

### UI primitives (re-exports from `@faststore/ui`)

| Component                       | Notes                    |
| ------------------------------- | ------------------------ |
| `ButtonSignIn_unstable`         | Sign-in button.          |
| `Image_unstable`                | Optimized image.         |
| `Selectors_unstable`            | SKU variation selectors. |
| `LocalizationSelector_unstable` | Locale picker.           |
| `LocalizationButton_unstable`   | Locale picker trigger.   |

### Misc

| Hook                         | Notes                       |
| ---------------------------- | --------------------------- |
| `useScreenResize_unstable()` | Mobile breakpoint listener. |

---

## `@faststore/sdk` — stable exports

| Symbol                                                                              | Notes                                                                                                                 |
| ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `createCartStore(defaultCart, onValidate?, namespace='fs::cart')`                   | **Critical for cart customization.** Create a parallel store with the same namespace to share IDB with the framework. |
| `createSessionStore()`                                                              | Same pattern for session.                                                                                             |
| `createStore`, `createBaseStore`, `compose`, `optimistic`, `persisted`, `singleton` | Store composition primitives.                                                                                         |
| `UIProvider`, `UIContext`, `useGlobalUIState`                                       | UI provider re-exports.                                                                                               |
| `SearchProvider`, `useSearch`, `usePagination`                                      | Client-side search state.                                                                                             |
| `parseSearchState`, `formatSearchState`, `initSearchState`                          | Search URL serializer.                                                                                                |
| `setFacet`, `toggleFacet`, `toggleFacets`, `removeFacet`, `isSearchSort`            | Facet helpers.                                                                                                        |
| `sendAnalyticsEvent`, `useAnalyticsEvent`                                           | Analytics event dispatch + listener.                                                                                  |
| `ANALYTICS_EVENT_TYPE`, `STORE_EVENT_PREFIX`                                        | Analytics constants.                                                                                                  |
| Many event types (`AddToCartEvent`, `PurchaseEvent`, …)                             | Typed analytics payloads.                                                                                             |

---

## `@faststore/ui` (via `@faststore/components`) — `useUI()`

Returns:

```ts
{
  cart: boolean              // displayCart open state
  modal: boolean
  navbar: boolean            // mobile slide-over
  filter: boolean
  toasts: Toast[]
  popover: Popover
  regionSlider: RegionSlider

  openCart(), closeCart()
  openNavbar(), closeNavbar()
  openFilter(), closeFilter()
  openModal(), closeModal()
  pushToast(t), popToast()
  openPopover(p), closePopover()
  openRegionSlider(type), closeRegionSlider()
}
```

This is the same `useUI` the framework's own components use. Reading `cart` here =
reading `displayCart` in the framework. Cross-component cart-open synchronization is
"free" via this hook.

---

## Common Figma elements → which row to use

| Figma element            | Hook(s)                                                         | Notes                                                            |
| ------------------------ | --------------------------------------------------------------- | ---------------------------------------------------------------- |
| Add-to-cart button       | `useBuyButton_unstable`                                         | Opens cart by default.                                           |
| Cart icon badge          | `useCartToggleButton_unstable`                                  | `data-items` is single source of truth.                          |
| Cart panel item list     | parallel `createCartStore('fs::cart')` + `useSyncExternalStore` | No public `useCart`. See your project's `src/sdk/cart/index.ts`. |
| Quantity selector (+/-)  | parallel `cartStore.updateItemQuantity` + `syncFrameworkCart()` | No public update hook.                                           |
| Remove from cart         | `useRemoveButton_unstable`                                      | `onClick` handler ready.                                         |
| Checkout button          | `useCheckoutButton_unstable`                                    | Routes to `/checkout`.                                           |
| Price (spot/list/strike) | `useFormattedPrice_unstable`                                    | Format only; values come from the product / cart.                |
| Search autocomplete      | `useSuggestions_unstable(term)` + `useTopSearch_unstable()`     | 3-zone layouts in custom Navbars.                                |
| Sign-in button           | `ButtonSignIn_unstable` (component) or `useAuth_unstable`       | UI vs state.                                                     |
| Locale picker            | `LocalizationSelector_unstable`                                 | Drop-in.                                                         |
| Mobile menu open         | `useUI().openNavbar()`                                          | Slide-over wraps `NavbarSlider*` components.                     |
| Custom GraphQL fetch     | `useQuery_unstable` / `useLazyQuery_unstable`                   | For BFF extensions.                                              |
| Shipping estimate        | `useShippingSimulation_unstable`                                | PDP / cart estimator.                                            |
| PDP page data            | `useProductQuery_unstable`                                      | Hydrates `usePDP` context.                                       |
| PLP page data            | `useProductGalleryQuery_unstable`                               | Hydrates `usePLP` context.                                       |
| Wishlist toggle          | (none public)                                                   | Currently a plain `<a href="/account/wishlist">`.                |

---

## Maintenance

To refresh this ledger against the current project's framework version:

```bash
grep -E "^export" node_modules/@faststore/core/src/experimental/index.ts
grep -E "^export" node_modules/@faststore/sdk/dist/index.d.ts
cat   node_modules/@faststore/components/dist/hooks/UIProvider.d.ts
```

When VTEX upgrades the framework, diff this file against the new grep output and
update the `Common Figma elements` table accordingly. If a hook moves from
`fork-required` to `public-hook` (or vice versa), update every project's
`HOOKS-LEDGER.md` mirror and the SECTION-MAP-TEMPLATE accordingly.
