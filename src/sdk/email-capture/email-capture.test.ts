import { afterEach, describe, expect, mock, test } from 'bun:test';

import { LEAD_INTEGRATIONS, type Lead } from './integrations';
import { emailCaptureBootstrapScript, isCaptureStillValid, matchesPath, normalizePath } from './rules';

const lead: Lead = {
	email: 'qa@lojastorra.com.br',
	name: 'QA Torra',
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
			expect(body.row).toMatchObject({
				email: lead.email,
				nome: lead.name,
				utm_source: 'ig',
				utm_campaign: 'ec',
				utm_id: '42',
			});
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

	test('Salesforce Marketing Cloud sends an event with EMAIL and NOME', async () => {
		const calls: Array<{ url: string; method?: string; body?: string }> = [];
		globalThis.fetch = (async (url: string, init: RequestInit = {}) => {
			calls.push({ url, method: init.method, body: init.body as string | undefined });
			if (url.includes('.auth.marketingcloudapis.com')) {
				return new Response(JSON.stringify({ access_token: 'tok' }));
			}
			return new Response(JSON.stringify({ eventInstanceId: 'abc' }));
		}) as unknown as typeof fetch;

		process.env.EMAIL_CAPTURE_SFMC_CLIENT_ID = 'id';
		process.env.EMAIL_CAPTURE_SFMC_CLIENT_SECRET = 'secret';
		process.env.EMAIL_CAPTURE_SFMC_AUTH_URL = 'https://mc9x1q77.auth.marketingcloudapis.com/v2/token';
		process.env.EMAIL_CAPTURE_SFMC_EVENTS_URL = 'https://mc9x1q77.rest.marketingcloudapis.com/interaction/v1/events';
		process.env.EMAIL_CAPTURE_SFMC_EVENT_DEFINITION_KEY = 'C3449743-EE57-4C46-BFDD-56CA5F85CD02';

		await LEAD_INTEGRATIONS.salesforce.send(lead, {});

		const event = calls.find((call) => call.url.includes('/interaction/v1/events'));
		expect(event).toBeDefined();
		expect(JSON.parse(event!.body ?? '{}')).toMatchObject({
			EventDefinitionKey: 'C3449743-EE57-4C46-BFDD-56CA5F85CD02',
			Data: { EMAIL: lead.email, NOME: lead.name, dt_entrada: lead.capturedAt },
		});
	});

	test('Salesforce Marketing Cloud throws without configured credentials', async () => {
		delete process.env.EMAIL_CAPTURE_SFMC_CLIENT_ID;
		delete process.env.EMAIL_CAPTURE_SFMC_CLIENT_SECRET;
		delete process.env.EMAIL_CAPTURE_SFMC_AUTH_URL;
		delete process.env.EMAIL_CAPTURE_SFMC_EVENTS_URL;
		delete process.env.EMAIL_CAPTURE_SFMC_EVENT_DEFINITION_KEY;

		await expect(LEAD_INTEGRATIONS.salesforce.send(lead, {})).rejects.toThrow();
	});
});
