import { describe, expect, test } from 'bun:test';

import { resolvePdpLayout } from './pdpLayout';

const base = { defaultVersion: 'v1' as const, trafficPct: 20, queryValue: null, cookieHeader: '', random: () => 0.5 };

describe('resolvePdpLayout', () => {
	test('query param força a versão e grava o cookie de força', () => {
		const result = resolvePdpLayout({ ...base, queryValue: 'v2' });
		expect(result).toEqual({ version: 'v2', source: 'forced', cookies: { pdp_layout_force: 'v2' } });
	});

	test('cookie de força vale mesmo com o teste desligado', () => {
		const result = resolvePdpLayout({ ...base, trafficPct: 0, cookieHeader: 'a=1; pdp_layout_force=v2' });
		expect(result.version).toBe('v2');
		expect(result.source).toBe('forced');
	});

	test('?pdp_layout=auto apaga a força e volta ao sorteio', () => {
		const result = resolvePdpLayout({
			...base,
			queryValue: 'auto',
			cookieHeader: 'pdp_layout_force=v2; pdp_layout_ab=v1:20',
		});
		expect(result).toEqual({ version: 'v1', source: 'ab_test', cookies: { pdp_layout_force: null } });
	});

	test('teste desligado usa a versão do CMS e ignora sorteio antigo', () => {
		const result = resolvePdpLayout({ ...base, trafficPct: 0, cookieHeader: 'pdp_layout_ab=v2:20' });
		expect(result).toEqual({ version: 'v1', source: 'default', cookies: {} });
	});

	test('sorteio respeita o % (random < pct → v2)', () => {
		expect(resolvePdpLayout({ ...base, random: () => 0.19 }).version).toBe('v2');
		expect(resolvePdpLayout({ ...base, random: () => 0.2 }).version).toBe('v1');
		expect(resolvePdpLayout({ ...base, random: () => 0.19 }).cookies).toEqual({ pdp_layout_ab: 'v2:20' });
	});

	test('reaproveita o sorteio gravado com o mesmo %', () => {
		const result = resolvePdpLayout({ ...base, random: () => 0, cookieHeader: 'pdp_layout_ab=v1:20' });
		expect(result).toEqual({ version: 'v1', source: 'ab_test', cookies: {} });
	});

	test('sorteia de novo quando o % muda no CMS', () => {
		const result = resolvePdpLayout({ ...base, trafficPct: 50, random: () => 0.3, cookieHeader: 'pdp_layout_ab=v1:20' });
		expect(result).toEqual({ version: 'v2', source: 'ab_test', cookies: { pdp_layout_ab: 'v2:50' } });
	});
});
