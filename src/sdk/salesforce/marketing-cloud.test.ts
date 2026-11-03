import { describe, expect, test } from 'bun:test';

import {
	buildBlackFridayEventPayload,
	clearSalesforceTokenCache,
	isDuplicateSalesforceError,
	readSalesforceMarketingCloudConfig,
	submitBlackFridayLead,
} from './marketing-cloud';

const config = {
	clientId: 'client-id',
	clientSecret: 'client-secret',
	accountId: '110005032',
	authUri: 'https://example.auth.marketingcloudapis.com/v2/token',
	eventsUri: 'https://example.rest.marketingcloudapis.com/interaction/v1/events',
	eventDefinitionKey: 'APIEvent-test',
};

const lead = {
	name: 'Adriana Silva',
	email: 'Adriana@Example.com',
	phone: '+55 (11) 99999-9999',
	cpf: '123.456.789-09',
	interest: 'femininas',
};

describe('readSalesforceMarketingCloudConfig', () => {
	test('reads the server-side Marketing Cloud variables', () => {
		expect(
			readSalesforceMarketingCloudConfig({
				SFMC_CLIENT_ID: ' id ',
				SFMC_CLIENT_SECRET: ' secret ',
				SFMC_ACCOUNT_ID: ' 110005032 ',
				SFMC_AUTH_URI: config.authUri,
				SFMC_EVENTS_URI: config.eventsUri,
				SFMC_EVENT_DEFINITION_KEY: ' APIEvent-test ',
			}),
		).toEqual({
			...config,
			clientId: 'id',
			clientSecret: 'secret',
		});
	});

	test('rejects a credential endpoint outside Marketing Cloud', () => {
		expect(
			readSalesforceMarketingCloudConfig({
				SFMC_CLIENT_ID: 'id',
				SFMC_CLIENT_SECRET: 'secret',
				SFMC_AUTH_URI: 'https://evil.example/token',
				SFMC_EVENTS_URI: config.eventsUri,
				SFMC_EVENT_DEFINITION_KEY: 'APIEvent-test',
			}),
		).toBeNull();
	});
});

describe('submitBlackFridayLead', () => {
	test('sends the business unit id when requesting the token', async () => {
		clearSalesforceTokenCache();
		const calls: Array<{ url: string; body: string }> = [];
		const fetchImpl = (async (url: string | URL | Request, init?: RequestInit) => {
			calls.push({ url: String(url), body: String(init?.body ?? '') });
			if (String(url).includes('/v2/token')) {
				return new Response(JSON.stringify({ access_token: 'token', expires_in: 1000 }), { status: 200 });
			}
			return new Response(JSON.stringify({ eventInstanceId: 'evt-1' }), { status: 201 });
		}) as typeof fetch;

		const result = await submitBlackFridayLead(lead, { config, fetchImpl, now: 1_000 });

		expect(result).toEqual({ status: 'success', message: 'Cadastro realizado com sucesso!' });
		expect(JSON.parse(calls[0].body).account_id).toBe(config.accountId);
		expect(JSON.parse(calls[1].body)).toEqual(buildBlackFridayEventPayload(lead, config.eventDefinitionKey));
		expect(JSON.parse(calls[1].body).Data.PHONE).toBe('5511999999999');
		expect(JSON.parse(calls[1].body).Data.CPF).toBe('12345678909');
	});

	test('maps a duplicate primary key to the existing-registration message', async () => {
		clearSalesforceTokenCache();
		const fetchImpl = (async (url: string | URL | Request) => {
			if (String(url).includes('/v2/token')) {
				return new Response(JSON.stringify({ access_token: 'token', expires_in: 1000 }), { status: 200 });
			}
			return new Response(JSON.stringify({ message: 'duplicate value for an existing primary key' }), {
				status: 400,
			});
		}) as typeof fetch;

		const result = await submitBlackFridayLead(lead, { config, fetchImpl, now: 2_000 });

		expect(result.status).toBe('duplicate');
		expect(isDuplicateSalesforceError(400, 'duplicate value for an existing primary key')).toBe(true);
	});
});
