import type { DecoCmsHandler } from './deco-cms-adapter';

function blockIdFromFilename(filename: string): string {
	const stem = filename.replace(/\.json$/, '');
	try {
		return decodeURIComponent(stem);
	} catch {
		return stem;
	}
}

function resolveBlocksDir(): string | null {
	const fs = require('node:fs') as typeof import('node:fs');
	const path = require('node:path') as typeof import('node:path');
	const candidate = path.join(process.cwd(), '.deco', 'blocks');
	try {
		return fs.statSync(candidate).isDirectory() ? candidate : null;
	} catch {
		return null;
	}
}

function readBlocksFromDir(blocksDir: string): Record<string, unknown> {
	const fs = require('node:fs') as typeof import('node:fs');
	const path = require('node:path') as typeof import('node:path');
	const files = fs
		.readdirSync(blocksDir)
		.filter((filename) => filename.endsWith('.json'))
		.sort();
	return Object.fromEntries(
		files.map((filename) => [
			blockIdFromFilename(filename),
			JSON.parse(fs.readFileSync(path.join(blocksDir, filename), 'utf8')),
		]),
	);
}

function startLiveReloadServer(): () => void {
	const http = require('node:http') as typeof import('node:http');
	const clients = new Set<import('node:http').ServerResponse>();
	const port = Number(process.env.PORT ?? 3000) + 1;

	const server = http.createServer((req, res) => {
		res.setHeader('Access-Control-Allow-Origin', '*');
		if (!req.url?.startsWith('/deco-live-reload')) {
			res.writeHead(404).end();
			return;
		}
		res.writeHead(200, {
			'Cache-Control': 'no-cache, no-transform',
			Connection: 'keep-alive',
			'Content-Type': 'text/event-stream',
		});
		res.write('retry: 1000\n\n');
		clients.add(res);
		req.on('close', () => clients.delete(res));
	});
	server.on('error', (error) => console.error('[deco-cms] live-reload server error:', error));
	server.listen(port, () => console.log(`[deco-cms] live-reload SSE listening on :${port}`));
	server.unref();

	return () => {
		clients.forEach((res) => res.write('data: reload\n\n'));
	};
}

async function writeBlocksGen(blocksDir: string, blocks: Record<string, unknown>): Promise<void> {
	const fs = require('node:fs') as typeof import('node:fs');
	const path = require('node:path') as typeof import('node:path');
	const prettier = require('prettier') as typeof import('prettier');
	const genFile = path.join(blocksDir, '..', 'blocks.gen.json');
	const formatted = await prettier.format(JSON.stringify(blocks), {
		...(await prettier.resolveConfig(genFile)),
		parser: 'json',
	});
	fs.writeFileSync(genFile, formatted);
}

export function startBlocksWatcher(handler: DecoCmsHandler): void {
	const blocksDir = resolveBlocksDir();
	if (!blocksDir) {
		console.warn('[deco-cms] could not locate .deco/blocks; live reload disabled');
		return;
	}

	const fs = require('node:fs') as typeof import('node:fs');
	const notifyBrowser = startLiveReloadServer();
	let timer: ReturnType<typeof setTimeout> | null = null;
	const reload = (): void => {
		if (timer) clearTimeout(timer);
		timer = setTimeout(() => {
			try {
				const blocks = readBlocksFromDir(blocksDir);
				handler.reload(blocks);
				notifyBrowser();
				void writeBlocksGen(blocksDir, blocks).catch((error) =>
					console.error('[deco-cms] could not sync blocks.gen.json for the CMS editor:', error),
				);
				console.log(`[deco-cms] reloaded ${Object.keys(blocks).length} block(s) after change`);
			} catch (error) {
				console.error('[deco-cms] block reload failed; keeping previous content:', error);
			}
		}, 150);
	};

	const watcher = fs.watch(blocksDir, { persistent: false }, () => reload());
	watcher.on('error', (error) => console.error('[deco-cms] block watcher error:', error));
	console.log(`[deco-cms] watching ${blocksDir} for live block edits`);
}
