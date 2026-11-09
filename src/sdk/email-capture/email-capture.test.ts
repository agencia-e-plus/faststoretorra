import { afterEach, describe, expect, mock, test } from 'bun:test';

import { LEAD_INTEGRATIONS, type Lead } from './integrations';
import { emailCaptureBootstrapScript, isCaptureStillValid, matchesPath, normalizePath } from './rules';

const lead: Lead = {
	email: 'qa@lojastorra.com.br',
	campaignId: 'colecao-exclusiva',
	capturedAt: '2026-10-07T12:00:00.000Z',
	pagePath: '/colecao-exclusiva',
	url: 'https://www.lojastorra.com.br/colecao-exclusiva?utm_source=ig',
	utms: { utm_source: 'ig', utm_medium: 'social', utm_campaign: 'ec', utm_id: '42' },
};

const realFetch = globalThis.fetch;
afterEach(() => {
	globalThis.fetch = realFetch;
});

describe('rules', () => {
	test('matches exact paths, slugs, URLs and * prefixes', () => {
		const patterns = ['colecao-exclusiva', 'https://www.lojastorra.com.br/vip/', '/promo*'].map(normalizePath);
		expect(matchesPath('/colecao-exclusiva/', patterns)).toBe(true);
		expect(matchesPath('/vip', patterns)).toBe(true);
		expect(matchesPath('/promo/verao', patterns)).toBe(true);
		expect(matchesPath('/colecao-exclusiva-2', patterns)).toBe(false);
	});

	test('recurrence windows', () => {
		const day = 24 * 60 * 60 * 1000;
		const now = Date.now();
		expect(isCaptureStillValid(null, 'never')).toBe(false);
		expect(isCaptureStillValid(now, 'always', now)).toBe(false);
		expect(isCaptureStillValid(now - 2 * day, '1d', now)).toBe(false);
		expect(isCaptureStillValid(now - 2 * day, '7d', now)).toBe(true);
		expect(isCaptureStillValid(now - 365 * day, 'never', now)).toBe(true);
	});

	test('bootstrap script escapes the serialized rules', () => {
		const script = emailCaptureBootstrapScript([
			{ id: 'x', paths: ['/</script>'], block: true, blur: false, recurrence: '1d' },
		]);
		expect(script).not.toContain('</script>');
	});
});

describe('integrations', () => {
	test('Google Sheets posts the row with UTMs and requires ok', async () => {
		const fetchMock = mock(async (_url: string, init: RequestInit) => {
			const body = JSON.parse(String(init.body));
			expect(body.row).toMatchObject({ email: lead.email, utm_source: 'ig', utm_campaign: 'ec', utm_id: '42' });
			return new Response(JSON.stringify({ ok: true }));
		});
		globalThis.fetch = fetchMock as unknown as typeof fetch;
		await LEAD_INTEGRATIONS.googleSheets.send(lead, {
			webAppUrl: 'https://script.google.com/macros/s/AKfy-1/exec',
		});
		expect(fetchMock).toHaveBeenCalledTimes(1);
	});

	test('Google Sheets rejects non Apps Script URLs and unconfirmed writes', async () => {
		await expect(
			LEAD_INTEGRATIONS.googleSheets.send(lead, { webAppUrl: 'https://evil.example/exec' }),
		).rejects.toThrow();
		globalThis.fetch = (async () => new Response('<html>')) as unknown as typeof fetch;
		await expect(
			LEAD_INTEGRATIONS.googleSheets.send(lead, { webAppUrl: 'https://script.google.com/macros/s/AKfy-1/exec' }),
		).rejects.toThrow();
	});

	test('Salesforce API mode skips existing contacts instead of updating them', async () => {
		const calls: Array<{ method?: string; url: string }> = [];
		globalThis.fetch = (async (url: string, init: RequestInit = {}) => {
			calls.push({ method: init.method, url });
			if (url.endsWith('/services/oauth2/token')) {
				return new Response(JSON.stringify({ access_token: 'tok', instance_url: 'https://instance' }));
			}
			if (url.includes('/query')) {
				return new Response(JSON.stringify({ records: [{ Id: '003000000000001' }] }));
			}
			throw new Error(`unexpected request: ${url}`);
		}) as unknown as typeof fetch;

		process.env.SALESFORCE_INSTANCE_URL = 'https://instance';
		process.env.SALESFORCE_CLIENT_ID = 'id';
		process.env.SALESFORCE_CLIENT_SECRET = 'secret';

		await LEAD_INTEGRATIONS.salesforce.send(lead, { mode: 'api', objectType: 'Contact' });

		expect(calls.some((call) => call.method === 'PATCH')).toBe(false);
		expect(calls.some((call) => call.method === 'POST' && call.url.includes('/sobjects/'))).toBe(false);
	});

	test('Salesforce API mode creates a new contact when none exists', async () => {
		const calls: Array<{ method?: string; url: string; body?: string }> = [];
		globalThis.fetch = (async (url: string, init: RequestInit = {}) => {
			calls.push({ method: init.method, url, body: init.body as string | undefined });
			if (url.endsWith('/services/oauth2/token')) {
				return new Response(JSON.stringify({ access_token: 'tok', instance_url: 'https://instance' }));
			}
			if (url.includes('/query')) {
				return new Response(JSON.stringify({ records: [] }));
			}
			return new Response(JSON.stringify({ id: '003000000000002', success: true }));
		}) as unknown as typeof fetch;

		process.env.SALESFORCE_INSTANCE_URL = 'https://instance';
		process.env.SALESFORCE_CLIENT_ID = 'id';
		process.env.SALESFORCE_CLIENT_SECRET = 'secret';

		await LEAD_INTEGRATIONS.salesforce.send(lead, { mode: 'api', objectType: 'Contact' });

		const create = calls.find((call) => call.method === 'POST' && call.url.includes('/sobjects/Contact'));
		expect(create).toBeDefined();
		expect(JSON.parse(create!.body ?? '{}')).toMatchObject({ Email: lead.email });
	});

	test('Salesforce API mode treats a duplicate-rule rejection as already registered', async () => {
		globalThis.fetch = (async (url: string) => {
			if (url.endsWith('/services/oauth2/token')) {
				return new Response(JSON.stringify({ access_token: 'tok', instance_url: 'https://instance' }));
			}
			if (url.includes('/query')) return new Response(JSON.stringify({ records: [] }));
			return new Response(JSON.stringify([{ errorCode: 'DUPLICATES_DETECTED', message: 'duplicate' }]), {
				status: 400,
			});
		}) as unknown as typeof fetch;

		process.env.SALESFORCE_INSTANCE_URL = 'https://instance';
		process.env.SALESFORCE_CLIENT_ID = 'id';
		process.env.SALESFORCE_CLIENT_SECRET = 'secret';

		await LEAD_INTEGRATIONS.salesforce.send(lead, { mode: 'api', objectType: 'Lead' });
	});

	test('Salesforce Web-to-Lead maps configured fields', async () => {
		let form = new URLSearchParams();
		globalThis.fetch = (async (_url: string, init: RequestInit) => {
			form = init.body as URLSearchParams;
			return new Response('ok');
		}) as unknown as typeof fetch;
		await LEAD_INTEGRATIONS.salesforce.send(lead, {
			mode: 'webToLead',
			orgId: '00D000000000001',
			fieldUtmSource: 'UTM_Source__c',
			fieldPageOrigin: 'bad field;',
		});
		expect(form.get('email')).toBe(lead.email);
		expect(form.get('UTM_Source__c')).toBe('ig');
		expect(form.has('bad field;')).toBe(false);
	});

	test('Salesforce Marketing Cloud fires the API event with the lead', async () => {
		const calls: Array<{ url: string; body?: string }> = [];
		globalThis.fetch = (async (url: string, init: RequestInit) => {
			calls.push({ url, body: init.body as string });
			if (url.includes('/v2/token')) return new Response(JSON.stringify({ access_token: 'tok' }));
			return new Response(JSON.stringify({ eventInstanceId: 'x' }), { status: 201 });
		}) as unknown as typeof fetch;

		process.env.EMAIL_CAPTURE_SFMC_CLIENT_ID = 'id';
		process.env.EMAIL_CAPTURE_SFMC_CLIENT_SECRET = 'secret';
		process.env.EMAIL_CAPTURE_SFMC_AUTH_URL = 'https://mc1.auth.marketingcloudapis.com/v2/token';
		process.env.EMAIL_CAPTURE_SFMC_EVENTS_URL = 'https://mc1.rest.marketingcloudapis.com/interaction/v1/events';
		process.env.EMAIL_CAPTURE_SFMC_EVENT_DEFINITION_KEY = 'APIEvent-1';

		await LEAD_INTEGRATIONS.salesforceMarketingCloud.send(lead, { fieldUtmSource: 'UTM_SOURCE' });

		expect(JSON.parse(calls[1].body ?? '{}')).toEqual({
			ContactKey: lead.email,
			EventDefinitionKey: 'APIEvent-1',
			Data: { EMAIL: lead.email, DT_ENTRADA: lead.capturedAt, UTM_SOURCE: 'ig' },
		});
	});
});
