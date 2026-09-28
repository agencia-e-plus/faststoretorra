import { describe, expect, test } from 'bun:test';

import { filterMatching, matchesMatcherConfig, type MatcherContext } from './index';
import { normalizeUrlPattern, testUrlPattern } from './url';

const baseContext = (overrides: Partial<MatcherContext> = {}): MatcherContext => ({
	currentUrl: '/',
	isMobile: false,
	...overrides,
});

const productWithClusters = (...ids: string[]) =>
	({
		additionalProperty: ids.map((id) => ({ name: 'cluster', propertyID: id, value: `cluster-${id}` })),
		isVariantOf: { productGroupID: '1', name: 'Test' },
	}) as MatcherContext['product'];

describe('urlMatcher — pathname completo (paridade CanonicalMatcher Deco)', () => {
	test('normalizeUrlPattern ancora ^ e $ quando o CMS omite', () => {
		expect(normalizeUrlPattern('/infantil')).toBe('^/infantil$');
		expect(normalizeUrlPattern('/infantil$')).toBe('^/infantil$');
		expect(normalizeUrlPattern('^/casa')).toBe('^/casa');
		expect(normalizeUrlPattern('.*feminino$')).toBe('^.*feminino$');
	});

	test('/infantil$ NÃO casa /casa/infantil (bug mosaico / carrossel PLP)', () => {
		expect(testUrlPattern('/infantil$', '/casa/infantil')).toBe(false);
		expect(testUrlPattern('/infantil$', '/infantil')).toBe(true);
		expect(testUrlPattern('/casa/infantil$', '/casa/infantil')).toBe(true);
		expect(testUrlPattern('/casa/infantil$', '/casa/infantil/cama')).toBe(false);
	});

	test('filterMatching no carrossel: grupo /infantil não vaza em /casa/infantil', () => {
		const groups = [
			{
				label: '/infantil',
				matcherConfig: { matchers: [{ matcherType: 'url' as const, urlRegex: '/infantil$' }] },
			},
			{
				label: '/casa/infantil',
				matcherConfig: { matchers: [{ matcherType: 'url' as const, urlRegex: '/casa/infantil$' }] },
			},
		];

		const matched = filterMatching(groups, baseContext({ currentUrl: '/casa/infantil' }));
		expect(matched.map((g) => g.label)).toEqual(['/casa/infantil']);
	});
});

describe('matchesMatcherConfig — paridade Deco (AND entre eixos, OR no escopo)', () => {
	test('selo com dois clusters no mesmo item casa com produto em qualquer um deles', () => {
		const config = {
			matchers: [
				{
					matcherType: 'date' as const,
					start: '2020-01-01T00:00:00.000Z',
					end: '2099-01-01T00:00:00.000Z',
				},
				{ matcherType: 'cluster' as const, value: '5907' },
				{ matcherType: 'cluster' as const, value: '5908' },
			],
		};

		expect(matchesMatcherConfig(config, baseContext({ product: productWithClusters('5907') }))).toBe(true);
		expect(matchesMatcherConfig(config, baseContext({ product: productWithClusters('5908') }))).toBe(true);
		expect(matchesMatcherConfig(config, baseContext({ product: productWithClusters('9999') }))).toBe(false);
	});

	test('período fora da janela bloqueia mesmo com cluster correto (AND entre eixos)', () => {
		const config = {
			matchers: [
				{
					matcherType: 'date' as const,
					start: '2090-01-01T00:00:00.000Z',
					end: '2099-01-01T00:00:00.000Z',
				},
				{ matcherType: 'cluster' as const, value: '5907' },
			],
		};

		expect(matchesMatcherConfig(config, baseContext({ product: productWithClusters('5907') }))).toBe(false);
	});

	test('filterMatching devolve todos os selos cujos clusters batem', () => {
		const seals = [
			{
				label: 'Leve 3 | Pague 2',
				matcherConfig: {
					matchers: [
						{
							matcherType: 'date' as const,
							start: '2020-01-01T00:00:00.000Z',
							end: '2099-01-01T00:00:00.000Z',
						},
						{ matcherType: 'cluster' as const, value: '5907' },
						{ matcherType: 'cluster' as const, value: '5908' },
					],
				},
			},
			{
				label: 'Outlet',
				matcherConfig: {
					matchers: [{ matcherType: 'cluster' as const, value: '100' }],
				},
			},
		];

		const matched = filterMatching(seals, baseContext({ product: productWithClusters('5908') }));
		expect(matched.map((s) => s.label)).toEqual(['Leve 3 | Pague 2']);
	});

	test('dois regex de URL no mesmo item = OR (ex.: mosaico em /infantil e /dia-das-criancas)', () => {
		const config = {
			matchers: [
				{
					matcherType: 'date' as const,
					start: '2020-01-01T00:00:00.000Z',
					end: '2099-01-01T00:00:00.000Z',
				},
				{ matcherType: 'url' as const, urlRegex: '/dia-das-criancas$' },
				{ matcherType: 'url' as const, urlRegex: '/infantil$' },
			],
		};

		expect(matchesMatcherConfig(config, baseContext({ currentUrl: '/dia-das-criancas' }))).toBe(true);
		expect(matchesMatcherConfig(config, baseContext({ currentUrl: '/infantil' }))).toBe(true);
		expect(matchesMatcherConfig(config, baseContext({ currentUrl: '/feminino' }))).toBe(false);
		expect(matchesMatcherConfig(config, baseContext({ currentUrl: '/casa/infantil' }))).toBe(false);
	});
});
