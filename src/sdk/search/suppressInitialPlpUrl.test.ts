import { beforeAll, beforeEach, describe, expect, test } from 'bun:test';

import { registerPageBaseFacets } from './pageBaseFacets';
import { installSuppressInitialPlpUrl } from './suppressInitialPlpUrl';

// Ambiente mínimo de browser: só o que o guard usa (location + history).
const writes: string[] = [];
const location = { origin: 'https://loja.test', pathname: '/', search: '' };

function goTo(pathname: string) {
	location.pathname = pathname;
	location.search = '';
	writes.length = 0;
}

function replace(query: string) {
	window.history.replaceState(null, '', `${location.pathname}?${query}`);
}

beforeAll(() => {
	const record = (_data: unknown, _unused: string, url?: string | URL | null) => {
		writes.push(String(url));
	};
	(globalThis as unknown as { window: unknown }).window = {
		location,
		history: { replaceState: record, pushState: record },
	};
	installSuppressInitialPlpUrl();
});

beforeEach(() => goTo('/'));

describe('installSuppressInitialPlpUrl', () => {
	test('descarta a materialização inicial da categoria da rota', () => {
		goTo('/calcados');
		replace('category-1=Calcados&fuzzy=0&operator=and&facets=category-1%2Cfuzzy%2Coperator&sort=release_desc');
		expect(writes).toEqual([]);
	});

	test('descarta defaults de categoria do CMS numa landing', () => {
		goTo('/vestido-curto');
		registerPageBaseFacets([
			{ key: 'category-1', value: 'feminino' },
			{ key: 'category-2', value: 'vestidos' },
		]);
		replace('category-1=feminino&category-2=vestidos&facets=category-1%2Ccategory-2&sort=release_desc');
		expect(writes).toEqual([]);
	});

	test('departamento escolhido em /outlet vai para a URL', () => {
		goTo('/outlet');
		registerPageBaseFacets([{ key: 'productClusterIds', value: '123' }]);
		replace('category-1=feminino&facets=category-1&sort=release_desc');
		expect(writes).toHaveLength(1);
	});

	test('base registrada em outra página não vale aqui', () => {
		goTo('/vestido-curto');
		registerPageBaseFacets([{ key: 'category-1', value: 'feminino' }]);
		goTo('/outlet');
		replace('category-1=feminino&facets=category-1&sort=release_desc');
		expect(writes).toHaveLength(1);
	});

	test('filtro de especificação continua indo para a URL', () => {
		goTo('/calcados');
		replace('category-1=Calcados&subcategorias=sandalias&facets=category-1%2Csubcategorias');
		expect(writes).toHaveLength(1);
	});
});
