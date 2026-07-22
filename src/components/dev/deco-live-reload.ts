// Dev-only live reload for Deco CMS block edits.
//
// The `.deco/blocks` watcher (src/server/deco-cms-adapter.ts) serves edited content from
// memory instantly and pushes a Server-Sent Event from a tiny side-port server. This client
// listens for it and calls `location.reload()`, which re-runs `getStaticProps` and renders
// the fresh content — with no webpack recompile. Imported only on the client under
// `NODE_ENV === 'development'` (see src/components/index.tsx), so it never ships to prod.

export function startDecoLiveReload(): void {
	const globalState = globalThis as typeof globalThis & { __decoLiveReloadStarted?: boolean };
	// A single connection survives client-side navigations; guard against duplicates.
	if (globalState.__decoLiveReloadStarted) return;
	globalState.__decoLiveReloadStarted = true;

	// The server derives the same `port + 1` from the port FastStore serves on, so this stays
	// correct even when a workspace overrides PORT.
	const port = Number(window.location.port || '3000') + 1;
	const url = `${window.location.protocol}//${window.location.hostname}:${port}/deco-live-reload`;

	// EventSource reconnects on its own after dev-server restarts (the server sends `retry`).
	const source = new EventSource(url);
	source.onmessage = (event) => {
		if (event.data === 'reload') {
			console.info('[deco-cms] block change detected — reloading');
			window.location.reload();
		}
	};
}
