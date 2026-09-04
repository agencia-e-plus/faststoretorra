import { describe, expect, test } from 'bun:test';
import { readProductClusterName } from './fetchProductClusterName';

describe('readProductClusterName', () => {
	test('reads the first Intelligent Search breadcrumb name', () => {
		expect(
			readProductClusterName({
				breadcrumb: [{ name: 'Novidades Feminino e Masculino 2026', href: '/novidades' }],
			}),
		).toBe('Novidades Feminino e Masculino 2026');
	});

	test('reads a single breadcrumb object', () => {
		expect(readProductClusterName({ breadcrumb: { name: 'Mickey', href: '/mickey' } })).toBe('Mickey');
	});

	test('returns null when the cluster has no breadcrumb (not a real collection)', () => {
		expect(readProductClusterName({ breadcrumb: [] })).toBeNull();
		expect(readProductClusterName({ breadcrumb: undefined })).toBeNull();
		expect(readProductClusterName({ breadcrumb: { name: '   ', href: '/' } })).toBeNull();
	});
});
