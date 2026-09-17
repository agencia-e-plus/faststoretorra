# Methodologies for reliable FastStore section sessions

> 10 working habits that prevent the failure modes most often seen across VTEX
> FastStore v4 storefront sessions. Each is cheap to perform; each closes a
> specific class of bug.

---

1. **Plan-time API check.** Before declaring a plan ready, grep
   `node_modules/@faststore/core/experimental/index.ts` (and `@faststore/sdk`,
   `@faststore/ui`) for every hook the plan names. If absent, the plan stops and
   surfaces a blocker decision (fork / scope cut / pause) via `AskUserQuestion`.
   Single biggest predictor of session outcome.

2. **Side-by-side as the done-gate.** Every "done" response includes a screenshot
   at the target viewport AND a comparison call-out vs the Figma node (which id,
   which dimensions, which colors). `textContent` checks confirm presence, not
   fidelity — never sufficient on their own.

3. **Assets-before-code.** When new visual assets are involved (icons, brand
   images, fonts), get them committed before any code touches them. If we need
   an icon Figma can't produce in the right form, ask first.

4. **Real-data verification.** For interactive flows (cart, login, search, checkout),
   seed via the real entry point (PDP buy button, login form, real search), never
   fake data. Synthetic IDB writes get rejected by validation.

5. **Read the package's `exports` field before importing a subpath.** Saves an
   entire round-trip refactor when Next.js rejects the import at build time.

6. **Restart-discipline checklist after edits.** Any of (new `public/` asset, new
   font, new icon sprite symbol, new `gql()` op, theme SCSS change, schema change)
   → restart `yarn dev`. Don't rely on HMR for these. Reduces investigation time
   on stale-bundle errors.

7. **Visit Figma constraints UP FRONT.** Pull node metadata (height, width,
   padding, variant axes) on first MAP call and compare against current
   implementation BEFORE shipping behavior. Dimension mismatches caught at Phase 1
   cost nothing; caught at Phase 7 cost a rebuild.

8. **Adversarial verify the plan.** Before ExitPlanMode, ask: "what's the most
   likely runtime constraint that would force me to degrade this?" — and
   pre-answer with a fallback the user can sign off on.

9. **One section per branch, one commit per increment.** Cheaper rollback when a
   single increment misses; cleaner PR review.

10. **Memory write-throughs for hard-won facts.** Every framework constraint
    discovered live (CLI copy path, exports field, IDB key, undocumented gotcha)
    is saved to user `MEMORY.md` immediately, so the next session inherits the
    lesson. Use the `consolidate-memory` skill when batches accumulate.

11. **Throwaway-swap preview for page sections (no CMS push).** A brand-new
    **page** section has no slot in the remote page content, so it can't render
    on localhost from a local `cms/content/*.json` edit alone. To verify it
    BEFORE the push, temporarily point a registry key that IS already in the
    remote content (e.g. a global slot like the hero/banner) at the new
    component, plus bake the component's CMS-driven props as in-file defaults so
    it renders with real images/data. Screenshot, then **revert both edits**
    (registry key + default props) so production state is untouched. A throwaway
    that survives the session is a bug — always revert. (**Global** sections —
    footer, navbar, topbar — render on localhost the moment the registry name is
    swapped, no throwaway needed, because their slot already exists remotely; the
    swap is the intended permanent override.)

12. **Reuse over rebuild; vary by prop, not by fork.** Before authoring a new
    section, check whether an existing one covers it with a thin wrapper or a new
    prop. A shelf over a dark banner is the standard shelf body + a `theme="dark"`
    prop on the shared card, not a second card. A flash-sale/kit/tabs shelf is the
    same product-fetch hook with different query variables. New code is for
    genuinely new layout/behavior only — composition and a small prop beat a fork.

13. **Surface scope on interactive elements with no public hook — never degrade
    silently.** Favorites/wishlist, star ratings, and SKU swatches have no public
    framework hook today. When a Figma card shows them, raise the decision
    (`AskUserQuestion`): static mock vs fork/BFF vs scope-cut — and record the
    answer. A control that looks interactive but isn't is worse than an explicit
    mock the stakeholder signed off on.
