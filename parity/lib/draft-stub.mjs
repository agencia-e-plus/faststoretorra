/**
 * Local stand-in for the Studio's draft pointer, for the draft-preview cases.
 *
 * `GET <manifest.draft.path>` answers like the Studio's `…/<branch>/changes`:
 * `{ set, delete: [] }` (the 8.1.0-next.7 contract), where `set` holds the blocks the edits in
 * pages.json `draft.edits` touch ({ block, path, value }: `path` is a list of
 * keys/indices into that block), each one the published block the build
 * bundled (`src/server/vendor/deco-blocks.json`, read lazily) with its edits.
 * Nothing is committed or recorded: the draft is a pure function of the
 * build's decofile and the manifest. The site reaches it directly (localhost
 * bypasses the record/replay proxy), exactly like a Studio running on a
 * developer's machine.
 */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

function applyEdits(blocks, edits) {
	for (const edit of edits) {
		let node = blocks[edit.block];
		if (node === undefined) throw new Error(`draft edit: no block ${edit.block}`);
		const keys = [...edit.path];
		const last = keys.pop();
		for (const k of keys) {
			node = node?.[k];
			if (node === undefined) throw new Error(`draft edit: ${edit.block} has no ${edit.path.join('.')}`);
		}
		node[last] = edit.value;
	}
}

export async function startDraftStub({ root, draft, log = () => {} }) {
	if (!draft?.port) return null;
	// Read lazily: on `record` the build (re)writes the decofile after the stub starts.
	let body = null;
	const load = () => {
		if (body) return body;
		const file = path.join(root, 'src/server/vendor/deco-blocks.json');
		const blocks = JSON.parse(fs.readFileSync(file, 'utf8'));
		const edits = draft.edits ?? [];
		applyEdits(blocks, edits);
		const set = Object.fromEntries(edits.map(({ block }) => [block, blocks[block]]));
		body = Buffer.from(JSON.stringify({ set, delete: [] }));
		return body;
	};
	const requests = [];
	const server = http.createServer((req, res) => {
		const u = new URL(req.url, 'http://x');
		requests.push(u.pathname + u.search);
		if (req.method === 'GET' && u.pathname === draft.path) {
			res.writeHead(200, { 'content-type': 'application/json' }).end(load());
		} else res.writeHead(404, { 'content-type': 'text/plain' }).end('draft stub: not found');
	});
	await new Promise((resolve, reject) => {
		server.once('error', reject);
		// No host: dual-stack, so `localhost` resolving to ::1 or 127.0.0.1 both answer.
		server.listen(draft.port, resolve);
	});
	log(
		`[draft] stub draft changes at http://localhost:${draft.port}${draft.path} (${(draft.edits ?? []).length} edit(s))`,
	);
	return {
		requests,
		close: () => new Promise((r) => server.close(() => r())),
	};
}
