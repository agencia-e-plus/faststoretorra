import { describe, expect, test } from 'bun:test';

import { filterMatching, matchesMatcherConfig, type MatcherContext } from './index';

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

		expect(
			matchesMatcherConfig(config, baseContext({ product: productWithClusters('5907') })),
		).toBe(true);
		expect(
			matchesMatcherConfig(config, baseContext({ product: productWithClusters('5908') })),
		).toBe(true);
		expect(
			matchesMatcherConfig(config, baseContext({ product: productWithClusters('9999') })),
		).toBe(false);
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

		expect(
			matchesMatcherConfig(config, baseContext({ product: productWithClusters('5907') })),
		).toBe(false);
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
});
