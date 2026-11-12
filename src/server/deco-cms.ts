/**
 * The store's Deco CMS: one SDK instance per process, and the gate every reader of the release
 * index goes through.
 *
 * Three bundles read it: the pages (src/server/deco-cms-adapter.ts, the redirect matcher), and
 * FastStore's request proxy (src/server/deco-draft-proxy.ts, through the patched
 * `@faststore/core` src/proxy.ts), which Next 16 runs on the Node.js runtime in the same process.
 * Each bundle carries its own copy of the vendored runtime, but `createCMS` keeps its instance on
 * `globalThis` per site, so the index and every block body are held once, whoever reads them.
 *
 * The gate: the SDK keeps no failed read, so while a process holds no index (a CDN outage, or a
 * site with no published release yet) every content call would fetch `latest.json` again. The
 * gate remembers the failure and answers it from memory, with exponential backoff, one read at a
 * time. Once an index is held the SDK never drops it (it re-checks it in the background every
 * `interval`), and the gate gets out of the way.
 */
import { DECO_CMS_BASE_OPTIONS, DECO_CMS_OPTIONS, DECO_CMS_SITE } from './deco-cms-options';
import type { DecoClient, DecoCms, DecoRuntime } from './deco-runtime';

const GATE_KEY = Symbol.for('faststore.decoCms.releaseGate');
/** The first retry after a failed index read waits this long… */
export const RELEASE_RETRY_MIN_MS = 1_000;
/** …and each further failure doubles it, up to this. */
export const RELEASE_RETRY_MAX_MS = 30_000;

/** The vendored `@decocms/blocks` runtime and the block map (scripts/deco/runtime-entry.ts). */
export function decoRuntime(): DecoRuntime {
	// eslint-disable-next-line @typescript-eslint/no-require-imports
	return require('./vendor/deco-cms.cjs') as DecoRuntime;
}

/**
 * The CMS over the site's hosted release: the same instance on every call, in every bundle. A
 * `DECO_ALLOWED_PREVIEW_HOSTS` name the SDK rejects (`createCMS` throws on a bad host pattern) costs
 * those extra preview hosts, never the storefront.
 */
export function decoCms(): DecoCms {
	const runtime = decoRuntime();
	try {
		return runtime.createCMS({ blocks: runtime.blocks, ...DECO_CMS_OPTIONS });
	} catch (error) {
		if (DECO_CMS_OPTIONS.preview.hosts.length === DECO_CMS_BASE_OPTIONS.preview.hosts.length) throw error;
		console.warn(
			'[deco-cms] DECO_ALLOWED_PREVIEW_HOSTS rejected by the SDK; previewing on the built-in hosts:',
			error,
		);
		return runtime.createCMS({ blocks: runtime.blocks, ...DECO_CMS_BASE_OPTIONS });
	}
}

type Gate = {
	held: boolean;
	failures: number;
	retryAt: number;
	error: unknown;
	reading: Promise<void> | null;
};

function gate(): Gate {
	const slot = globalThis as unknown as Record<symbol, Gate | undefined>;
	return (slot[GATE_KEY] ??= { held: false, failures: 0, retryAt: 0, error: null, reading: null });
}

/** A `latest.json` 404 means the site has never been published: say so, it is not an outage. */
function explained(error: unknown): unknown {
	const message = String((error as Error)?.message ?? error);
	if (!/latest\.json/.test(message) || !/\b404\b/.test(message)) return error;
	return new Error(
		`the Deco CMS site "${DECO_CMS_SITE}" has no published release ` +
			`(https://delivery.decocms.com/sites/${encodeURIComponent(DECO_CMS_SITE)}/latest.json answers 404): ` +
			'publish .deco/blocks to that Studio site, or set DECO_SITE to the site that has it',
		{ cause: error },
	);
}

/**
 * A client of the release (a new one per call, as the SDK expects: it pins the index the call
 * started with), once the process holds the index. Cold, it reads `latest.json`, one read at a
 * time; after a failed read it rejects from memory until the backoff ends.
 */
export async function releaseClient(cms: Pick<DecoCms, 'forRelease'>): Promise<DecoClient> {
	const held = gate();
	if (held.held) return cms.forRelease();
	// No client before the gate allows a read: a client of an index not held yet starts loading it.
	if (held.error !== null && Date.now() < held.retryAt) throw held.error;
	if (!held.reading) {
		const reading = cms
			.forRelease()
			.revision()
			.then(
				() => {
					held.held = true;
					held.failures = 0;
					held.error = null;
				},
				(error: unknown) => {
					held.failures += 1;
					held.retryAt =
						Date.now() + Math.min(RELEASE_RETRY_MAX_MS, RELEASE_RETRY_MIN_MS * 2 ** (held.failures - 1));
					held.error = explained(error);
					throw held.error;
				},
			);
		held.reading = reading;
		reading
			.finally(() => {
				if (held.reading === reading) held.reading = null;
			})
			.catch(() => undefined);
	}
	await held.reading;
	return cms.forRelease();
}

/** Whether this process holds the release index (through the gate; never rejects). */
export function releaseHeld(cms: Pick<DecoCms, 'forRelease'>): Promise<boolean> {
	return releaseClient(cms).then(
		() => true,
		() => false,
	);
}

/** Test hook: forget what the gate remembers. */
export function resetReleaseGate(): void {
	delete (globalThis as unknown as Record<symbol, Gate | undefined>)[GATE_KEY];
}
