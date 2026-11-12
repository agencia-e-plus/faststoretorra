/**
 * The site's redirects, from the Deco CMS release: the one saved block of type `redirects`
 * (`Redirects`), read with `client.redirects()` and matched with the SDK's `matchRoute`. Never a
 * listing: the index and that one block, once per revision.
 *
 * FastStore's `getRedirect()` (src/redirects/index.ts) runs in `getStaticProps` and calls its
 * matcher synchronously, so the rules are held in memory: loaded when the adapter installs (at
 * server start, next to the index read every page needs anyway) and swapped when the release's
 * revision changes (the SDK re-checks the index in the background). Until the first load ends
 * (a cold start's first request, or a CDN outage) the matcher answers no match, and FastStore asks
 * VTEX's redirect-evaluate as it does for every path no rule covers. A failed read keeps the rules
 * already held (if any) and is tried again at most every `REVISION_CHECK_MS`. A draft's rules are
 * never applied: previews redirect as the release does.
 */
import { releaseClient } from './deco-cms';
import type { DecoCms, DecoRuntime } from './deco-runtime';

const HOLDER_KEY = Symbol.for('faststore.decoCms.redirects');
/** How often a match may look for a newer revision (an in-memory check; no request). */
const REVISION_CHECK_MS = 5_000;
/** Redirect matching needs no routes: a constant, so `matchRoute` builds its route trie once. */
const NO_ROUTES: unknown[] = [];

type Holder = {
	rules: unknown[] | null;
	revision: string | null;
	checkedAt: number;
	/** When the last read failed (0: none did). */
	failedAt: number;
	loading: Promise<void> | null;
	refresh(): void;
	matchRoute: DecoRuntime['matchRoute'];
};

export type RedirectMatch = { destination: string; permanent: boolean };

function holder(): Holder | undefined {
	return (globalThis as Record<PropertyKey, unknown>)[HOLDER_KEY] as Holder | undefined;
}

export function installRedirects(cms: Pick<DecoCms, 'forRelease'>, runtime: Pick<DecoRuntime, 'matchRoute'>): void {
	const globalState = globalThis as Record<PropertyKey, unknown>;
	if (globalState[HOLDER_KEY]) return;
	const held: Holder = {
		rules: null,
		revision: null,
		checkedAt: 0,
		failedAt: 0,
		loading: null,
		matchRoute: runtime.matchRoute,
		refresh() {
			if (held.loading) return;
			held.checkedAt = Date.now();
			held.loading = (async () => {
				// Through the release gate: a failed index read is not fetched again per match.
				const client = await releaseClient(cms);
				const revision = await client.revision();
				if (revision === held.revision && held.rules) return;
				const [rules, error] = await client.redirects();
				if (error) throw new Error(`${error.code}: ${error.message}`);
				// The same array for the same revision: `matchRoute` compiles its tries once per array.
				held.rules = rules;
				held.revision = revision;
			})()
				.catch((error) => {
					held.failedAt = Date.now();
					console.warn('[deco-cms] redirects could not be read:', (error as Error)?.message ?? error);
				})
				.finally(() => {
					held.loading = null;
				});
		},
	};
	globalState[HOLDER_KEY] = held;
	held.refresh();
}

/** The redirect for `pathname`, from the rules held in memory; null when none applies (or none are held yet). */
export function matchRedirect(pathname: string): RedirectMatch | null {
	const held = holder();
	if (!held) return null;
	if (Date.now() - held.checkedAt > REVISION_CHECK_MS) held.refresh();
	if (!held.rules?.length) return null;
	const match = held.matchRoute(pathname, { routes: NO_ROUTES, redirects: held.rules });
	if (match.kind !== 'redirect') return null;
	return { destination: match.location, permanent: match.status === 301 || match.status === 308 };
}

/**
 * Settles once the process holds the rules, or once a read of them has failed. FastStore calls its
 * matcher synchronously, from `getStaticProps`, after the page's content reads: the content patch
 * (src/server/deco-cms-adapter.ts) waits on this, so a process without the rules (a cold start, or
 * a first read that failed) never answers a redirect path with a 404 the ISR cache would keep
 * while a read could still get them. Resolved at once while the rules are held; while they aren't,
 * each call waits for a read in flight, or starts one, at most one every `REVISION_CHECK_MS` after
 * a failure.
 */
export function redirectsLoaded(): Promise<void> {
	const held = holder();
	if (!held || held.rules) return Promise.resolve();
	if (!held.loading && Date.now() - held.failedAt > REVISION_CHECK_MS) held.refresh();
	return held.loading ?? Promise.resolve();
}

/** Test hook: wait for the load in flight, if any. */
export function redirectsSettled(): Promise<void> {
	return holder()?.loading ?? Promise.resolve();
}
