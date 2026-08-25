import { describe, expect, test } from 'bun:test';

import {
	buildLiveMetaResponse,
	corsHeaders,
	isLiveMetaPath,
	isStudioOrigin,
	LIVE_META_PATH,
} from '../../src/server/deco-live-meta';

const META = JSON.stringify({ major: 1, namespace: 'site', manifest: { blocks: {} } });

describe('isLiveMetaPath', () => {
	test('matches the route with or without query / trailing slash', () => {
		expect(isLiveMetaPath('/live/_meta')).toBe(true);
		expect(isLiveMetaPath('/live/_meta/')).toBe(true);
		expect(isLiveMetaPath('/live/_meta?v=1')).toBe(true);
	});

	test('does not match anything else', () => {
		expect(isLiveMetaPath('/live/_metadata')).toBe(false);
		expect(isLiveMetaPath('/live/invoke')).toBe(false);
		expect(isLiveMetaPath('/')).toBe(false);
		expect(isLiveMetaPath(undefined)).toBe(false);
		expect(isLiveMetaPath('')).toBe(false);
	});
});

describe('isStudioOrigin', () => {
	test('admits Studio + localhost origins', () => {
		expect(isStudioOrigin('https://studio.decocms.com')).toBe(true);
		expect(isStudioOrigin('https://admin.decocms.com')).toBe(true);
		expect(isStudioOrigin('https://decocms.com')).toBe(true);
		expect(isStudioOrigin('http://localhost:3000')).toBe(true);
		expect(isStudioOrigin('http://local.studio.decocms.com:4000')).toBe(true);
	});

	test('rejects look-alikes and junk', () => {
		expect(isStudioOrigin('https://evil-decocms.com')).toBe(false);
		expect(isStudioOrigin('https://decocms.com.evil.com')).toBe(false);
		expect(isStudioOrigin('not a url')).toBe(false);
		expect(isStudioOrigin(undefined)).toBe(false);
		expect(isStudioOrigin(null)).toBe(false);
	});
});

describe('corsHeaders', () => {
	test('reflects a Studio origin with credentials', () => {
		const headers = corsHeaders('https://studio.decocms.com');
		expect(headers['Access-Control-Allow-Origin']).toBe('https://studio.decocms.com');
		expect(headers['Access-Control-Allow-Credentials']).toBe('true');
		expect(headers.Vary).toBe('Origin');
	});

	test('falls back to * for a non-Studio / absent origin', () => {
		expect(corsHeaders('https://example.com')['Access-Control-Allow-Origin']).toBe('*');
		expect(corsHeaders(undefined)['Access-Control-Allow-Origin']).toBe('*');
		expect(corsHeaders(undefined)['Access-Control-Allow-Credentials']).toBeUndefined();
	});
});

describe('buildLiveMetaResponse', () => {
	test('GET returns the manifest as JSON with CORS', () => {
		const res = buildLiveMetaResponse('GET', 'https://studio.decocms.com', META);
		expect(res.status).toBe(200);
		expect(res.body).toBe(META);
		expect(res.headers['Content-Type']).toBe('application/json; charset=utf-8');
		expect(res.headers['Access-Control-Allow-Origin']).toBe('https://studio.decocms.com');
		expect(res.headers['Cache-Control']).toContain('max-age');
	});

	test('OPTIONS preflight is an empty 204 with CORS', () => {
		const res = buildLiveMetaResponse('OPTIONS', 'https://studio.decocms.com', META);
		expect(res.status).toBe(204);
		expect(res.body).toBe('');
		expect(res.headers['Access-Control-Allow-Methods']).toContain('GET');
	});

	test('HEAD returns headers without a body', () => {
		const res = buildLiveMetaResponse('HEAD', undefined, META);
		expect(res.status).toBe(200);
		expect(res.body).toBe('');
		expect(res.headers['Content-Type']).toBe('application/json; charset=utf-8');
	});

	test('other methods are rejected with 405 + Allow', () => {
		const res = buildLiveMetaResponse('POST', undefined, META);
		expect(res.status).toBe(405);
		expect(res.headers.Allow).toBe('GET, HEAD, OPTIONS');
	});

	test('method is case-insensitive and defaults to GET', () => {
		expect(buildLiveMetaResponse('get', undefined, META).status).toBe(200);
		expect(buildLiveMetaResponse('', undefined, META).body).toBe(META);
	});
});

test('LIVE_META_PATH is the classic deco route', () => {
	expect(LIVE_META_PATH).toBe('/live/_meta');
});
