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
	name: string;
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
	if (!response.ok) throw new Error(`${new URL(url).host} respondeu ${response.status}`);
	return response;
}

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
			nome: lead.name,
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
 * Salesforce Marketing Cloud (Journey Builder REST Event API).
 * Dispara um evento (`EventDefinitionKey`) com `{ EMAIL, NOME, dt_entrada }`; a deduplicação é feita pela
 * Data Extension do lado do Marketing Cloud (chave primária única em Email) — não há consulta
 * prévia nem update aqui. Credenciais e URLs vêm de env vars do servidor:
 * EMAIL_CAPTURE_SFMC_CLIENT_ID, EMAIL_CAPTURE_SFMC_CLIENT_SECRET, EMAIL_CAPTURE_SFMC_AUTH_URL,
 * EMAIL_CAPTURE_SFMC_EVENTS_URL, EMAIL_CAPTURE_SFMC_EVENT_DEFINITION_KEY. EMAIL_CAPTURE_SFMC_ACCOUNT_ID
 * (MID) é opcional, mas algumas contas MC exigem-no na requisição de token.
 */
function isMarketingCloudUrl(value: string) {
	try {
		const url = new URL(value);
		return url.protocol === 'https:' && url.hostname.endsWith('.marketingcloudapis.com');
	} catch {
		return false;
	}
}

async function salesforceMarketingCloudToken() {
	const authUrl = process.env.EMAIL_CAPTURE_SFMC_AUTH_URL;
	const clientId = process.env.EMAIL_CAPTURE_SFMC_CLIENT_ID;
	const clientSecret = process.env.EMAIL_CAPTURE_SFMC_CLIENT_SECRET;
	if (!authUrl || !clientId || !clientSecret || !isMarketingCloudUrl(authUrl)) {
		throw new Error('Salesforce Marketing Cloud: credenciais não configuradas');
	}

	const accountId = process.env.EMAIL_CAPTURE_SFMC_ACCOUNT_ID;
	const response = await request(authUrl, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({
			grant_type: 'client_credentials',
			client_id: clientId,
			client_secret: clientSecret,
			...(accountId ? { account_id: accountId } : {}),
		}),
	});
	const body = (await response.json()) as { access_token: string };
	return body.access_token;
}

const salesforce: LeadIntegration = {
	async send(lead) {
		const eventsUrl = process.env.EMAIL_CAPTURE_SFMC_EVENTS_URL;
		const eventDefinitionKey = process.env.EMAIL_CAPTURE_SFMC_EVENT_DEFINITION_KEY;
		if (!eventsUrl || !eventDefinitionKey || !isMarketingCloudUrl(eventsUrl)) {
			throw new Error('Salesforce Marketing Cloud: credenciais não configuradas');
		}

		const token = await salesforceMarketingCloudToken();
		const payload = {
			ContactKey: lead.email.toLowerCase(),
			EventDefinitionKey: eventDefinitionKey,
			Data: { EMAIL: lead.email, NOME: lead.name, dt_entrada: lead.capturedAt },
		};

		await request(eventsUrl, {
			method: 'POST',
			headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
			body: JSON.stringify(payload),
		});
	},
};

export const LEAD_INTEGRATIONS: Record<EmailCaptureDestination, LeadIntegration> = {
	googleSheets,
	salesforce,
};
