/**
 * Destinos de leads da captação de e-mail (server-side, chamado pelo resolver BFF).
 *
 * Para adicionar um destino novo: implemente um `LeadIntegration`, registre em
 * `LEAD_INTEGRATIONS` e adicione a opção no schema da seção (`src/sections/EmailCapture.tsx`).
 * O componente não precisa mudar — ele só envia `destination` + `config`.
 */
import type { EmailCaptureDestination, LeadUtms } from './rules';

export interface Lead {
	email: string;
	campaignId: string;
	capturedAt: string;
	pagePath: string;
	pageTitle?: string | null;
	url: string;
	referrer?: string | null;
	utms: LeadUtms;
}

export type IntegrationConfig = Record<string, string | undefined>;

export interface LeadIntegration {
	send(lead: Lead, config: IntegrationConfig): Promise<void>;
}

const TIMEOUT_MS = 10_000;

async function request(url: string, init: RequestInit) {
	const response = await fetch(url, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) });
	if (!response.ok) {
		const body = await response.text().catch(() => '');
		throw new RequestError(`${new URL(url).host} respondeu ${response.status}`, response.status, body.slice(0, 2000));
	}
	return response;
}

class RequestError extends Error {
	constructor(
		message: string,
		readonly status: number,
		readonly body: string,
	) {
		super(message);
	}
}

/**
 * E-mail já cadastrado no destino (regra de duplicidade do Salesforce, unique field ou contato já
 * presente na jornada do Marketing Cloud). Para a captação isso é sucesso: a pessoa já é lead e só
 * precisa ter o conteúdo liberado de novo (cache limpo, outro computador).
 */
const DUPLICATE_PATTERN = /DUPLICATE|already exists|already in|já existe/i;
const isDuplicateError = (error: unknown) =>
	error instanceof RequestError && error.status >= 400 && error.status < 500 && DUPLICATE_PATTERN.test(error.body);

const UTM_BASE_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];

/**
 * Google Sheets via Web App do Google Apps Script vinculado à planilha (sem credenciais no
 * storefront). O script recebe JSON e responde `{ "ok": true }` — ver `APPS_SCRIPT_TEMPLATE`.
 */
const GOOGLE_APPS_SCRIPT_URL = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/;

export const APPS_SCRIPT_TEMPLATE = `function doPost(e) {
  var data = JSON.parse(e.postData.contents);
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(data.sheetName || 'Leads') || ss.insertSheet(data.sheetName || 'Leads');
  var headers = Object.keys(data.row);
  if (sheet.getLastRow() === 0) sheet.appendRow(headers);
  var current = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  headers.forEach(function (h) { if (current.indexOf(h) === -1) { current.push(h); sheet.getRange(1, current.length).setValue(h); } });
  sheet.appendRow(current.map(function (h) { return data.row[h] !== undefined ? data.row[h] : ''; }));
  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
}`;

const googleSheets: LeadIntegration = {
	async send(lead, config) {
		const url = config.webAppUrl?.trim() ?? '';
		if (!GOOGLE_APPS_SCRIPT_URL.test(url)) throw new Error('Google Sheets: URL do Apps Script inválida');

		const row: Record<string, string> = {
			email: lead.email,
			data_hora: lead.capturedAt,
			campanha: lead.campaignId,
			pagina_origem: lead.pageTitle ? `${lead.pageTitle} (${lead.pagePath})` : lead.pagePath,
			url: lead.url,
			referrer: lead.referrer ?? '',
		};
		for (const key of UTM_BASE_KEYS) row[key] = lead.utms[key] ?? '';
		for (const [key, value] of Object.entries(lead.utms)) row[key] = value;

		const response = await request(url, {
			method: 'POST',
			headers: { 'Content-Type': 'text/plain;charset=utf-8' },
			body: JSON.stringify({ sheetName: config.sheetName || 'Leads', row }),
			redirect: 'follow',
		});
		const body = (await response.json().catch(() => null)) as { ok?: boolean } | null;
		if (!body?.ok) throw new Error('Google Sheets: Apps Script não confirmou a gravação');
	},
};

/**
 * Salesforce.
 * - `api` (recomendado): cria um Lead ou Contact (via `objectType`) pelo e-mail, via REST, com
 *   Connected App (client credentials) em env vars do servidor: SALESFORCE_INSTANCE_URL,
 *   SALESFORCE_CLIENT_ID, SALESFORCE_CLIENT_SECRET. Se já existir um registro com esse e-mail,
 *   não atualiza e não cria duplicado — apenas ignora o envio.
 * - `webToLead`: formulário Web-to-Lead (só cria Lead; usa o OID público da org; não verifica
 *   duplicidade, pois o Web-to-Lead não permite consultar registros existentes).
 * Campos de UTM/origem são mapeados para API names configuráveis no CMS.
 */
const SALESFORCE_SAFE_FIELD = /^[A-Za-z][A-Za-z0-9_]*$/;
const SALESFORCE_OID = /^[A-Za-z0-9]{15,18}$/;

function salesforceFields(lead: Lead, config: IntegrationConfig): Record<string, string> {
	const mapping: Array<[string | undefined, string]> = [
		[config.fieldPageOrigin, lead.pagePath],
		[config.fieldUrl, lead.url],
		[config.fieldConvertedAt, lead.capturedAt],
		[config.fieldUtmSource, lead.utms.utm_source ?? ''],
		[config.fieldUtmMedium, lead.utms.utm_medium ?? ''],
		[config.fieldUtmCampaign, lead.utms.utm_campaign ?? ''],
		[config.fieldUtmTerm, lead.utms.utm_term ?? ''],
		[config.fieldUtmContent, lead.utms.utm_content ?? ''],
	];
	const fields: Record<string, string> = {};
	for (const [name, value] of mapping) {
		if (name && SALESFORCE_SAFE_FIELD.test(name) && value) fields[name] = value;
	}
	return fields;
}

async function salesforceToken() {
	const instance = process.env.SALESFORCE_INSTANCE_URL;
	const clientId = process.env.SALESFORCE_CLIENT_ID;
	const clientSecret = process.env.SALESFORCE_CLIENT_SECRET;
	if (!instance || !clientId || !clientSecret) throw new Error('Salesforce: credenciais da API não configuradas');

	const response = await request(`${instance.replace(/\/$/, '')}/services/oauth2/token`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
		body: new URLSearchParams({
			grant_type: 'client_credentials',
			client_id: clientId,
			client_secret: clientSecret,
		}),
	});
	const body = (await response.json()) as { access_token: string; instance_url?: string };
	return { token: body.access_token, instance: (body.instance_url ?? instance).replace(/\/$/, '') };
}

const salesforce: LeadIntegration = {
	async send(lead, config) {
		const description = `Captação "${lead.campaignId}" em ${lead.url}`;

		if (config.mode === 'webToLead') {
			const oid = config.orgId?.trim() ?? '';
			if (!SALESFORCE_OID.test(oid)) throw new Error('Salesforce: OID inválido');
			const form = new URLSearchParams({
				oid,
				email: lead.email,
				last_name: lead.email.split('@')[0],
				lead_source: config.leadSource || 'Site',
				description,
				...salesforceFields(lead, config),
			});
			await request('https://webto.salesforce.com/servlet/servlet.WebToLead?encoding=UTF-8', {
				method: 'POST',
				headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
				body: form,
				redirect: 'manual',
			}).catch((error) => {
				// Web-to-Lead responde com redirect (status 0 em `manual`) quando aceita o lead.
				if (!(error instanceof Error && / respondeu (0|30\d)$/.test(error.message))) throw error;
			});
			return;
		}

		const object = config.objectType === 'Contact' ? 'Contact' : 'Lead';
		const { token, instance } = await salesforceToken();
		const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
		const fields: Record<string, string> = {
			Email: lead.email,
			LastName: lead.email.split('@')[0],
			Description: description,
			...(object === 'Lead' ? { LeadSource: config.leadSource || 'Site', Company: 'Site' } : {}),
			...salesforceFields(lead, config),
		};

		const soql = `SELECT Id FROM ${object} WHERE Email = '${lead.email.replace(/['\\]/g, '\\$&')}' LIMIT 1`;
		const found = (await (
			await request(`${instance}/services/data/v60.0/query?q=${encodeURIComponent(soql)}`, { headers })
		).json()) as { records?: Array<{ Id: string }> };
		const id = found.records?.[0]?.Id;

		// Já existe um registro com esse e-mail: não atualiza e não cria duplicado.
		if (id) return;

		await request(`${instance}/services/data/v60.0/sobjects/${object}`, {
			method: 'POST',
			headers,
			body: JSON.stringify(fields),
		}).catch((error) => {
			if (!isDuplicateError(error)) throw error;
		});
	},
};

/**
 * Salesforce Marketing Cloud (Journey Builder API Event). Dispara o evento configurado, que grava
 * o lead na Data Extension vinculada (colunas EMAIL, NOME, DT_ENTRADA). Credenciais em env vars do
 * servidor: EMAIL_CAPTURE_SFMC_CLIENT_ID, EMAIL_CAPTURE_SFMC_CLIENT_SECRET,
 * EMAIL_CAPTURE_SFMC_AUTH_URL, EMAIL_CAPTURE_SFMC_EVENTS_URL, EMAIL_CAPTURE_SFMC_EVENT_DEFINITION_KEY
 * e EMAIL_CAPTURE_SFMC_ACCOUNT_ID (opcional, MID da Business Unit). A chave do evento pode ser
 * sobrescrita pelo CMS. Colunas extras (UTMs/origem) são mapeadas pelos mesmos campos do Salesforce.
 */
const MARKETING_CLOUD_URL = /^https:\/\/[\w-]+\.(auth|rest)\.marketingcloudapis\.com\//;

const salesforceMarketingCloud: LeadIntegration = {
	async send(lead, config) {
		const env = process.env;
		const clientId = env.EMAIL_CAPTURE_SFMC_CLIENT_ID?.trim();
		const clientSecret = env.EMAIL_CAPTURE_SFMC_CLIENT_SECRET?.trim();
		const authUrl = env.EMAIL_CAPTURE_SFMC_AUTH_URL?.trim() ?? '';
		const eventsUrl = env.EMAIL_CAPTURE_SFMC_EVENTS_URL?.trim() ?? '';
		const accountId = env.EMAIL_CAPTURE_SFMC_ACCOUNT_ID?.trim();
		const eventDefinitionKey = config.eventDefinitionKey?.trim() || env.EMAIL_CAPTURE_SFMC_EVENT_DEFINITION_KEY?.trim();
		if (!clientId || !clientSecret || !eventDefinitionKey) {
			throw new Error('Marketing Cloud: credenciais não configuradas');
		}
		if (!MARKETING_CLOUD_URL.test(authUrl) || !MARKETING_CLOUD_URL.test(eventsUrl)) {
			throw new Error('Marketing Cloud: URLs inválidas');
		}

		const auth = (await (
			await request(authUrl, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					grant_type: 'client_credentials',
					client_id: clientId,
					client_secret: clientSecret,
					...(accountId ? { account_id: accountId } : {}),
				}),
			})
		).json()) as { access_token?: string };
		if (!auth.access_token) throw new Error('Marketing Cloud: token não retornado');

		await request(eventsUrl, {
			method: 'POST',
			headers: { Authorization: `Bearer ${auth.access_token}`, 'Content-Type': 'application/json' },
			body: JSON.stringify({
				ContactKey: lead.email,
				EventDefinitionKey: eventDefinitionKey,
				Data: {
					EMAIL: lead.email,
					DT_ENTRADA: lead.capturedAt,
					...salesforceFields(lead, config),
				},
			}),
		}).catch((error) => {
			if (!isDuplicateError(error)) throw error;
		});
	},
};

export const LEAD_INTEGRATIONS: Record<EmailCaptureDestination, LeadIntegration> = {
	googleSheets,
	salesforce,
	salesforceMarketingCloud,
};
