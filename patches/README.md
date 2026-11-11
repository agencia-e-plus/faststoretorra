# FastStore patches

`@decocms/nextjs+8.18.0+001+studio-bridge-subpath` adds one entry to the package's `exports`, `./studio-bridge` (its compiled `StudioBridge`, unchanged). The package root also re-exports `DraftPreviewIndicator`, which imports React 19's `cache`; FastStore pins React 18, so importing `StudioBridge` from the root fails the webpack build (`'cache' is not exported from 'react'`). `src/components/deco/studio-bridge.tsx` imports the subpath instead. Drop the patch once the package exposes the bridge without React 19 APIs (or FastStore moves to React 19), and recheck it on every `@decocms/nextjs` upgrade.

The Core patch is tied to Core 4.10.2 and uses patch-package's numbered sequence. `001+password-preview` skips the store password gate for Deco preview (`?__draft=` with any value, including `off`, and cookie `__deco_draft`) and for `?disablepw` (cookie `__fs_disablepw`). Its unchanged context includes the method and the development-mode condition so an already-applied patch cannot match its own inserted `return false` branch.

`002+critical-css` was removed when the CLI moved to 4.9.2. Core 4.10.2 `next.config.js` still builds its own `experimental` object and does not forward `experimental.optimizeCss`. This store keeps `optimizeCss: false` in `discovery.config.js` because the Beasties pass blocked the event loop on large PLPs. Do not restore that hunk unless the experiment is explicitly turned back on and rechecked.

The project `build` script applies patches with `--error-on-fail` before FastStore generates `.faststore/`. The CLI copies the installed Core template during generation, so build-time application is required in addition to `postinstall`. Recheck patch application whenever upgrading FastStore.
