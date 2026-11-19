# FastStore patches

The patches are tied to Core 4.10.2 and uses patch-package's numbered sequence. `001+password-preview` skips the store password gate for Deco preview (`?__draft=` with any value, including `off`, and cookie `__deco_draft`) and for `?disablepw` (cookie `__fs_disablepw`). Its unchanged context includes the method and the development-mode condition so an already-applied patch cannot match its own inserted `return false` branch.

`002+main-landmark` wraps the page sections (between the global header and footer sections) of `RenderSections` in a single `<main id="main-content">`, so page content sits inside a landmark for screen readers. The email-capture lock selector in `src/sdk/email-capture/rules.ts` targets the children of that `<main>`.

The former `002+critical-css` was removed when the CLI moved to 4.9.2. Core 4.10.2 `next.config.js` still builds its own `experimental` object and does not forward `experimental.optimizeCss`. This store keeps `optimizeCss: false` in `discovery.config.js` because the Beasties pass blocked the event loop on large PLPs. Do not restore that hunk unless the experiment is explicitly turned back on and rechecked.

The project `build` script applies patches with `--error-on-fail` before FastStore generates `.faststore/`. The CLI copies the installed Core template during generation, so build-time application is required in addition to `postinstall`. Recheck patch application whenever upgrading FastStore.

`002+security-headers` makes Core `next.config.js` forward `headers` from `discovery.config.js` (single place for HSTS, nosniff, Referrer-Policy, Permissions-Policy and COOP/COEP/CORP) and sets `poweredByHeader: false`.
