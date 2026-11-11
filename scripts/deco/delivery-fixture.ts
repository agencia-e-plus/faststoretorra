/**
 * Test and local-QA only: serves `.deco/blocks` the way the delivery CDN serves a published
 * release (`https://delivery.decocms.com/sites/<site>/`), so the storefront and the tests run the
 * real SDK against content nobody has published yet:
 *
 * - `sites/<site>/latest.json`: the release index, each entry computed with the SDK's own
 *   `indexEntry` (hash, `type`, `path`, `refs`, `noIndex`; the `CMS` block inline), with an ETag
 *   (a conditional re-check answers 304);
 * - `sites/<site>/blocks/<hash>.json`: each body, stored by hash;
 * - `sites/<site>/drafts/<slug>/…`: drafts a test registers (`setDraft`), read over plain http on
 *   the loopback host, as the SDK allows for a local Studio.
 *
 * Every request is logged (`requests`), which is how the CMS fetch budget is counted. The app is
 * pointed at it through the SDK's test-only delivery origin
 * (`Symbol.for('decocms.blocks.test.deliveryOrigin')`, set by `local-delivery-preload.cjs`); the
 * storefront's own code always names the real CDN.
 *
 * As a command (`bun scripts/deco/delivery-fixture.ts --port 4102`), it serves until killed and
 * prints each request it answers.
 */
import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

import { indexEntry, META_VERSION } from '@decocms/blocks/protocol';
import { blockNameFromFile } from '@decocms/blocks/protocol/keys';

import { DECO_CMS_SITE } from '../../src/server/deco-cms-options';

const projectRoot = path.resolve(import.meta.dirname, '../..');

export type Release = {
	/** `latest.json`, serialized. */
	latest: string;
	/** Block bodies by hash, serialized. */
	bodies: Map<string, string>;
	/** Block names, as the index lists them. */
	names: string[];
	revision: string;
};

/** A revision id of the shape Studio mints (`<12 hex>-<uuidv7>`), stable for the same content. */
function revisionIdFor(seed: string): string {
	const hex = createHash('sha256').update(seed).digest('hex');
	return `${hex.slice(0, 12)}-${hex.slice(12, 20)}-${hex.slice(20, 24)}-7${hex.slice(25, 28)}-8${hex.slice(29, 32)}-${hex.slice(32, 44)}`;
}

/** The release `.deco/blocks` would publish (`changes`: block bodies to publish instead, by name). */
export async function releaseFromBlocks(
	options: { dir?: string; previewHosts?: string[]; sequence?: number; changes?: Record<string, unknown> } = {},
): Promise<Release> {
	const dir = options.dir ?? path.join(projectRoot, '.deco/blocks');
	const files = (await readdir(dir)).filter((file) => file.endsWith('.json')).sort();
	const bodies = new Map<string, unknown>();
	for (const file of files)
		bodies.set(blockNameFromFile(file), JSON.parse(await readFile(path.join(dir, file), 'utf8')));
	for (const [name, body] of Object.entries(options.changes ?? {})) bodies.set(name, body);
	const names = new Set(bodies.keys());
	const blocks: Record<string, unknown> = {};
	const byHash = new Map<string, string>();
	for (const [name, body] of Array.from(bodies)) {
		const entry = await indexEntry(name, body, names, (other: string) => bodies.get(other));
		blocks[name] = entry;
		byHash.set(entry.version, JSON.stringify(body));
	}
	const revision = revisionIdFor(JSON.stringify(blocks));
	const latest = JSON.stringify({
		revision,
		sequence: options.sequence ?? 1,
		metaVersion: META_VERSION,
		previewHosts: options.previewHosts ?? ['127.0.0.1', '[::1]', 'localhost', 'torrafaststore.vtex.app'],
		blocks,
	});
	return { latest, bodies: byHash, names: Array.from(names), revision };
}

export type Delivery = {
	/** The origin to hand the SDK (`http://127.0.0.1:<port>`). */
	origin: string;
	port: number;
	/**
	 * Every path requested, in order (query strings dropped); a conditional request (the SDK's
	 * background check of the index, `If-None-Match`) is logged with ` (conditional)` after it.
	 */
	requests: string[];
	/** Registers a draft: returns its pointer (`127.0.0.1:<port>/sites/<site>/drafts/<slug>/index.json@<version>`). */
	setDraft(slug: string, changes: Record<string, unknown>, version?: string): string;
	/** Publishes another release: `latest.json` answers it from now on; earlier bodies stay served, as on the CDN. */
	setRelease(release: Release): void;
	stop(): void;
};

export function serveDelivery(
	release: Release,
	options: {
		port?: number;
		site?: string;
		log?: (line: string) => void;
		delayMs?: (pathname: string) => number;
		/** A status to answer instead of the body (a failing CDN edge), when it returns one. */
		fail?: (pathname: string) => number | undefined;
	} = {},
): Delivery {
	const site = options.site ?? DECO_CMS_SITE;
	const prefix = `/sites/${encodeURIComponent(site)}/`;
	const etagOf = (current: Release) => `"${createHash('sha1').update(current.latest).digest('hex')}"`;
	let etag = etagOf(release);
	const bodies = new Map(release.bodies);
	const drafts = new Map<string, Record<string, unknown>>();
	const requests: string[] = [];
	const json = (body: string, init: ResponseInit = {}) =>
		new Response(body, { ...init, headers: { 'content-type': 'application/json', ...(init.headers ?? {}) } });

	const server = Bun.serve({
		port: options.port ?? 0,
		hostname: '127.0.0.1',
		async fetch(request) {
			const { pathname } = new URL(request.url);
			const delay = options.delayMs?.(pathname) ?? 0;
			if (delay > 0) await Bun.sleep(delay);
			const failure = options.fail?.(pathname);
			const logged = request.headers.has('if-none-match') ? `${pathname} (conditional)` : pathname;
			requests.push(logged);
			options.log?.(`${request.method} ${logged}`);
			if (failure) return new Response('failing', { status: failure });
			if (!pathname.startsWith(prefix)) return new Response('not found', { status: 404 });
			const rest = pathname.slice(prefix.length);
			if (rest === 'latest.json') {
				if (request.headers.get('if-none-match') === etag)
					return new Response(null, { status: 304, headers: { etag } });
				return json(release.latest, { headers: { etag } });
			}
			const block = /^blocks\/([A-Za-z0-9_-]{22})\.json$/.exec(rest);
			if (block) {
				const body = bodies.get(block[1]);
				return body === undefined ? new Response('not found', { status: 404 }) : json(body);
			}
			const draft = /^drafts\/([^/]+)\/(.+)$/.exec(rest);
			if (draft) {
				const changes = drafts.get(draft[1]);
				if (!changes) return new Response('not found', { status: 404 });
				if (draft[2] === 'index.json') return json(JSON.stringify({ names: Object.keys(changes) }));
				const name = decodeURIComponent(draft[2].replace(/\.json$/, ''));
				if (!(name in changes)) return new Response('not found', { status: 404 });
				const value = changes[name];
				return json(
					JSON.stringify(value === null ? { operation: 'delete' } : { operation: 'set', data: value }),
				);
			}
			return new Response('not found', { status: 404 });
		},
	});
	const port = server.port as number;
	return {
		origin: `http://127.0.0.1:${port}`,
		port,
		requests,
		setDraft(slug, changes, version = 'v1') {
			drafts.set(slug, changes);
			return `127.0.0.1:${port}${prefix}drafts/${slug}/index.json@${version}`;
		},
		setRelease(next) {
			release = next;
			etag = etagOf(next);
			for (const [hash, body] of Array.from(next.bodies)) bodies.set(hash, body);
		},
		stop() {
			server.stop(true);
		},
	};
}

if (import.meta.main) {
	const portArg = process.argv.indexOf('--port');
	const port = portArg > -1 ? Number(process.argv[portArg + 1]) : 4102;
	void releaseFromBlocks().then((release) => {
		const delivery = serveDelivery(release, { port, log: (line) => console.log(line) });
		console.log(
			`delivery fixture: ${release.names.length} blocks of .deco/blocks as site "${DECO_CMS_SITE}" ` +
				`(revision ${release.revision}) at ${delivery.origin}`,
		);
	});
}
