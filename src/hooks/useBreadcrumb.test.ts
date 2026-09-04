import { describe, expect, test } from 'bun:test';
import {
	EMPTY_BREADCRUMB,
	fromClusterSearchProps,
	resolveSearchResultBreadcrumb,
} from './resolveSearchResultBreadcrumb';

describe('fromClusterSearchProps', () => {
	test('builds a breadcrumb from the cluster name', () => {
		expect(fromClusterSearchProps({ type: 'cluster', clusterId: '5855', clusterName: 'Novidades 2026' })).toEqual({
			itemListElement: [{ name: 'Novidades 2026', item: '/5855', position: 1 }],
			numberOfItems: 1,
		});
	});

	test('returns empty when the cluster name is missing', () => {
		expect(fromClusterSearchProps({ type: 'cluster', clusterId: '5855' })).toEqual(EMPTY_BREADCRUMB);
		expect(fromClusterSearchProps({ type: 'advanced' })).toEqual(EMPTY_BREADCRUMB);
	});
});

describe('resolveSearchResultBreadcrumb', () => {
	test('keeps the PLP/PDP breadcrumb when present', () => {
		const pageBreadcrumb = {
			itemListElement: [{ name: 'Feminino', item: '/feminino', position: 1 }],
			numberOfItems: 1,
		};
		expect(
			resolveSearchResultBreadcrumb(pageBreadcrumb, {
				type: 'cluster',
				clusterId: '5855',
				clusterName: 'Novidades 2026',
			}),
		).toEqual(pageBreadcrumb);
	});

	test('falls back to the cluster breadcrumb on landing pages', () => {
		expect(
			resolveSearchResultBreadcrumb(EMPTY_BREADCRUMB, {
				type: 'cluster',
				clusterId: '5855',
				clusterName: 'Novidades 2026',
			}),
		).toEqual({
			itemListElement: [{ name: 'Novidades 2026', item: '/5855', position: 1 }],
			numberOfItems: 1,
		});
	});
});
