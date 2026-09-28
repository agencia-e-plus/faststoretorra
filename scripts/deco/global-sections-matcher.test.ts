import { describe, expect, test } from 'bun:test';

import { createDecoCmsHandler } from '../../src/server/deco-cms-adapter';

/**
 * Fake runtime that honours pathname Match on `resolvePageSections` the same
 * way `@decocms/blocks` does for `website/matchers/pathname.ts` (`includes` /
 * `pattern`).
 */
function makeFakeRuntime() {
	let globalBlocks: Record<string, unknown> = {};
	let override: Record<string, unknown> | null = null;

	const resolveSection = (section: unknown, path: string) => {
		if (!section || typeof section !== 'object') return [];
		const obj = section as Record<string, unknown>;
		const rt = obj.__resolveType as string | undefined;

		if (rt === 'website/flags/multivariate/section.ts' || Array.isArray(obj.variants)) {
			const variants = (obj.variants as Array<{ value?: unknown; rule?: Record<string, unknown> }>) ?? [];
			for (const variant of variants) {
				const rule = variant.rule;
				if (!rule) {
					if (variant.value) return resolveSection(variant.value, path);
					continue;
				}
				const ruleType = rule.__resolveType as string | undefined;
				let ok = true;
				if (ruleType === 'website/matchers/pathname.ts') {
					const includes = rule.includes as string[] | undefined;
					const pattern = rule.pattern as string | undefined;
					if (includes?.length) ok = includes.some((inc) => path === inc);
					if (ok && pattern) ok = new RegExp(pattern).test(path);
				} else if (ruleType === 'website/matchers/multi.ts') {
					const op = (rule.op as string) ?? 'and';
					const nested = (rule.matchers as Array<Record<string, unknown>>) ?? [];
					const results = nested.map((m) => {
						const includes = m.includes as string[] | undefined;
						const pattern = m.pattern as string | undefined;
						let match = true;
						if (includes?.length) match = includes.some((inc) => path === inc);
						if (match && pattern) match = new RegExp(pattern).test(path);
						return match;
					});
					ok = op === 'or' ? results.some(Boolean) : results.every(Boolean);
				}
				if (ok && variant.value) return resolveSection(variant.value, path);
			}
			return [];
		}

		if (typeof rt === 'string') {
			return [{ component: rt, index: 0, props: { ...obj } }];
		}
		return [];
	};

	return {
		registerSections() {},
		setBlocks(blocks: Record<string, unknown>) {
			globalBlocks = blocks;
		},
		withBlocksOverride<T>(next: Record<string, unknown>, fn: () => T): T {
			const prev = override;
			override = next;
			try {
				return fn();
			} finally {
				override = prev;
			}
		},
		async resolveDecoPage(path: string) {
			const blocks = override ?? globalBlocks;
			const entry = Object.entries(blocks).find(
				([key, value]) =>
					key.startsWith('pages-') &&
					typeof value === 'object' &&
					value !== null &&
					(value as { path?: string }).path === path,
			);
			if (!entry) return null;
			const [blockKey, block] = entry as [string, { sections?: unknown[] }];
			const resolvedSections = (block.sections ?? []).flatMap((section, index) => {
				const resolved = resolveSection(section, path);
				return resolved.map((s, i) => ({ ...s, index: index + i }));
			});
			return { blockKey, resolvedSections };
		},
		async resolvePageSections(rawSections: unknown, matcherCtx?: { path?: string }) {
			const path = matcherCtx?.path ?? '';
			const list = Array.isArray(rawSections) ? rawSections : [];
			return list.flatMap((section, index) =>
				resolveSection(section, path).map((s, i) => ({ ...s, index: index + i })),
			);
		},
	};
}

const mosaicSection = {
	__resolveType: 'website/flags/multivariate/section.ts',
	variants: [
		{
			rule: {
				__resolveType: 'website/matchers/multi.ts',
				op: 'or',
				matchers: [
					{ __resolveType: 'website/matchers/pathname.ts', includes: ['/dia-das-criancas'] },
					{ __resolveType: 'website/matchers/pathname.ts', includes: ['/infantil'] },
				],
			},
			value: {
				__resolveType: 'site/sections/BannerMosaic.tsx',
				items: [{ name: 'Mosaicos - Dia das Crianças' }],
			},
		},
	],
};

describe('globalSections URL Match (per-page path)', () => {
	test('aparece em /dia-das-criancas e /infantil sem duplicar na Category', async () => {
		const blocks = {
			site: {
				__resolveType: 'site/apps/site.ts',
				globalSections: [mosaicSection],
			},
			'pages-landing-criancas': {
				name: 'Dia das Crianças',
				path: '/dia-das-criancas',
				__cms: { contentType: 'landingPage', documentId: 'lp-criancas' },
				sections: [{ __resolveType: 'site/sections/Hero.tsx' }],
			},
			'pages-landing-other': {
				name: 'Outra LP',
				path: '/feminino',
				__cms: { contentType: 'landingPage', documentId: 'lp-feminino' },
				sections: [{ __resolveType: 'site/sections/Hero.tsx' }],
			},
			'pages-plp-category': {
				name: 'Category',
				path: '/__faststore-cms/plp/category',
				__cms: { contentType: 'plp', documentId: 'plp-category' },
				sections: [{ __resolveType: 'site/sections/SearchResult.tsx' }],
			},
		};

		const handler = createDecoCmsHandler(blocks, makeFakeRuntime());

		const criancas = await handler.getEntryBySlug('landingPage', '/dia-das-criancas');
		expect(criancas?.sections.map((s) => s.name)).toContain('BannerMosaic');

		// PLP template is one CMS doc for every category — matcherPath must be the
		// real storefront slug FastStore passes on getEntry (here: /infantil).
		const infantil = await handler.getEntryById('plp-category', undefined, '/infantil');
		expect(infantil?.sections.map((s) => s.name)).toContain('BannerMosaic');

		const feminino = await handler.getEntryBySlug('landingPage', '/feminino');
		expect(feminino?.sections.map((s) => s.name)).not.toContain('BannerMosaic');

		const otherPlp = await handler.getEntryById('plp-category', undefined, '/calcados');
		expect(otherPlp?.sections.map((s) => s.name)).not.toContain('BannerMosaic');
	});
});
