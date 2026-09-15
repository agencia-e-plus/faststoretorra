import { expect, test } from 'bun:test';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

test('sprite generation preserves the catalog, shared definitions and source attributes', () => {
	const fixture = mkdtempSync(path.join(tmpdir(), 'torra-sprite-generator-'));
	try {
		for (const folder of ['scripts', 'icons', 'src/components', '.deco/blocks']) {
			mkdirSync(path.join(fixture, folder), { recursive: true });
		}
		const script = path.join(fixture, 'scripts/generate-icons.ts');
		copyFileSync(fileURLToPath(new URL('./generate-icons.ts', import.meta.url)), script);
		const icons = {
			Used: `<svg viewbox="0 0 16 16" viewBox="0 0 16 16"><path clip-path="url( '#shared' )" d="M0 0h16v16H0z"/></svg>`,
			Definition: '<svg><defs><clipPath id = "shared"><rect width="12" height="12"/></clipPath></defs></svg>',
			Cms: '<svg><rect width="16" height="16"/></svg>',
			Unused: '<svg><circle cx="8" cy="8" r="8"/></svg>',
		};
		for (const [name, svg] of Object.entries(icons)) {
			writeFileSync(path.join(fixture, 'icons', `${name}.svg`), svg);
		}
		writeFileSync(
			path.join(fixture, 'src/components/Example.tsx'),
			'export const Example = () => <Icon id="Used" />;',
		);
		writeFileSync(path.join(fixture, '.deco/blocks/example.json'), '{"icon":"Cms"}');
		const generate = () => {
			const result = Bun.spawnSync([process.execPath, 'run', script], { cwd: fixture });
			expect(result.exitCode).toBe(0);
		};
		const read = (file: string) => readFileSync(path.join(fixture, file), 'utf8');
		const names = (svg: string) => [...svg.matchAll(/<symbol id="([^"]+)"/g)].map((match) => match[1]);
		generate();
		expect(names(read('public/sprites.svg'))).toEqual(['Cms', 'Definition', 'Unused', 'Used']);
		expect(names(read('public/sprites-ui.svg'))).toEqual(['Cms', 'Definition', 'Used']);
		expect(names(read('public/sprites-extra.svg'))).toEqual(['Unused']);
		expect(read('public/sprites-ui.svg')).toContain('viewbox="0 0 16 16" viewBox="0 0 16 16"');
		expect(read('src/components/ui/IconTypes.ts')).toContain('export const extraIcons = ["Unused"]');
		const outputs = [
			'public/sprites.svg',
			'public/sprites-ui.svg',
			'public/sprites-extra.svg',
			'src/components/ui/IconTypes.ts',
		];
		const first = outputs.map(read);
		generate();
		expect(outputs.map(read)).toEqual(first);
	} finally {
		rmSync(fixture, { recursive: true, force: true });
	}
});
