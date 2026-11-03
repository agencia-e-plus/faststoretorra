import { fetchWithTimeout } from '../../http-clients/fetchWithTimeout';

const SUCCESS_MESSAGE = 'Cadastro realizado com sucesso!';
const DUPLICATE_MESSAGE = 'Esse cadastro já existe';
const ERROR_MESSAGE = 'Falha ao enviar dados';

export interface SalesforceMarketingCloudConfig {
	clientId: string;
	clientSecret: string;
	accountId: string;
	authUri: string;
	eventsUri: string;
	eventDefinitionKey: string;
}

export interface BlackFridayLead {
	name: string;
	email: string;
	phone: string;
	cpf: string;
	interest: string;
}

export interface BlackFridayLeadResult {
	status: 'success' | 'duplicate' | 'error';
	message: string;
}

interface TokenCache {
	value: string;
	expiresAt: number;
}

type FetchLike = (input: string | URL | Request, init?: RequestInit) => Promise<Response>;

let tokenCache: TokenCache | null = null;

export function clearSalesforceTokenCache() {
	tokenCache = null;
}

export function readSalesforceMarketingCloudConfig(
	env: NodeJS.ProcessEnv = process.env,
): SalesforceMarketingCloudConfig | null {
	const clientId = env.SFMC_CLIENT_ID?.trim();
	const clientSecret = env.SFMC_CLIENT_SECRET?.trim();
	const accountId = env.SFMC_ACCOUNT_ID?.trim() ?? '';
	const authUri = env.SFMC_AUTH_URI?.trim();
	const eventsUri = env.SFMC_EVENTS_URI?.trim();
	const eventDefinitionKey = env.SFMC_EVENT_DEFINITION_KEY?.trim();

	if (!clientId || !clientSecret || !authUri || !eventsUri || !eventDefinitionKey) {
		return null;
	}

	if (!isMarketingCloudUrl(authUri) || !isMarketingCloudUrl(eventsUri)) {
		return null;
	}

	return { clientId, clientSecret, accountId, authUri, eventsUri, eventDefinitionKey };
}

export function buildBlackFridayEventPayload(lead: BlackFridayLead, eventDefinitionKey: string) {
	const email = lead.email.trim();

	return {
		ContactKey: email.toLowerCase(),
		EventDefinitionKey: eventDefinitionKey,
		Data: {
			NOME: lead.name.trim(),
			EMAIL: email,
			PHONE: digitsOnly(lead.phone),
			CPF: digitsOnly(lead.cpf),
			PERGUNTA_1: lead.interest.trim(),
		},
	};
}

export function isDuplicateSalesforceError(status: number, body: string) {
	if (status < 400) return false;
	return /duplicate|primary key|already exist/i.test(body);
}

export async function submitBlackFridayLead(
	lead: BlackFridayLead,
	options?: {
		config?: SalesforceMarketingCloudConfig | null;
		fetchImpl?: FetchLike;
		now?: number;
	},
): Promise<BlackFridayLeadResult> {
	const config = options?.config === undefined ? readSalesforceMarketingCloudConfig() : options.config;
	if (!config) {
		console.error('[sfmc] missing or invalid Marketing Cloud configuration');
		return { status: 'error', message: ERROR_MESSAGE };
	}

	const payload = buildBlackFridayEventPayload(lead, config.eventDefinitionKey);
	if (
		!payload.Data.NOME ||
		!payload.Data.EMAIL ||
		!payload.Data.PHONE ||
		!payload.Data.CPF ||
		!payload.Data.PERGUNTA_1
	) {
		return { status: 'error', message: ERROR_MESSAGE };
	}

	const fetchImpl = options?.fetchImpl ?? fetchWithTimeout;
	const now = options?.now ?? Date.now();

	try {
		const accessToken = await getAccessToken(config, fetchImpl, now);
		const response = await fetchImpl(config.eventsUri, {
			method: 'POST',
			headers: {
				Authorization: `Bearer ${accessToken}`,
				'Content-Type': 'application/json',
			},
			body: JSON.stringify(payload),
		});
		const body = await response.text();

		if (response.ok) {
			return { status: 'success', message: SUCCESS_MESSAGE };
		}

		if (isDuplicateSalesforceError(response.status, body)) {
			return { status: 'duplicate', message: DUPLICATE_MESSAGE };
		}

		console.error(`[sfmc] event request failed (${response.status})`);
		return { status: 'error', message: ERROR_MESSAGE };
	} catch (error) {
		console.error('[sfmc] event request failed:', error instanceof Error ? error.message : error);
		return { status: 'error', message: ERROR_MESSAGE };
	}
}

async function getAccessToken(
	config: SalesforceMarketingCloudConfig,
	fetchImpl: FetchLike,
	now: number,
): Promise<string> {
	if (tokenCache && tokenCache.expiresAt > now) {
		return tokenCache.value;
	}

	const response = await fetchImpl(config.authUri, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({
			grant_type: 'client_credentials',
			client_id: config.clientId,
			client_secret: config.clientSecret,
			...(config.accountId ? { account_id: config.accountId } : {}),
		}),
	});

	const body = await response.text();
	if (!response.ok) {
		throw new Error(`token request failed (${response.status})`);
	}

	const json = JSON.parse(body) as { access_token?: string; expires_in?: number };
	if (!json.access_token) {
		throw new Error('token response did not include an access token');
	}

	const expiresInSeconds = Number(json.expires_in) || 1000;
	tokenCache = {
		value: json.access_token,
		expiresAt: now + Math.max(expiresInSeconds - 60, 30) * 1000,
	};

	return json.access_token;
}

function digitsOnly(value: string) {
	return value.replace(/\D/g, '');
}

function isMarketingCloudUrl(value: string) {
	try {
		const url = new URL(value);
		return url.protocol === 'https:' && url.hostname.endsWith('.marketingcloudapis.com');
	} catch {
		return false;
	}
}
