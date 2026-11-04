/**
 * Smoke test local da integração Salesforce Marketing Cloud (REST Event API) usada pela
 * captação de e-mail — ver `src/sdk/email-capture/integrations.ts`.
 *
 * Nunca imprime EMAIL_CAPTURE_SFMC_CLIENT_ID / EMAIL_CAPTURE_SFMC_CLIENT_SECRET nem o
 * access token por completo — só uma prévia mascarada. Qualquer mensagem de erro passa
 * por `sanitize()` antes de ir pro console, para o caso de a API ecoar algum desses
 * valores de volta.
 *
 * As credenciais vêm só do ambiente (bun carrega `.env` sozinho) — nunca as passe como
 * argumento de linha de comando, pois isso vaza no histórico do shell e em `ps`.
 *
 * Não existe consulta prévia: a deduplicação é feita pela Data Extension (chave primária
 * única em Email) do lado do Marketing Cloud. Rodar este script sempre envia o evento.
 *
 * Uso:
 *   bun scripts/email-capture/test-salesforce.ts voce@example.com "Seu Nome"
 */

function mask(value: string | undefined): string {
	if (!value) return '(não definido)';
	if (value.length <= 8) return '*'.repeat(value.length);
	return `${value.slice(0, 4)}…${value.slice(-4)} (${value.length} caracteres)`;
}

function sanitize(input: unknown, secrets: string[]): string {
	let message = input instanceof Error ? input.message : String(input);
	for (const secret of secrets) {
		if (secret) message = message.split(secret).join('[REDACTED]');
	}
	return message;
}

function isMarketingCloudUrl(value: string) {
	try {
		const url = new URL(value);
		return url.protocol === 'https:' && url.hostname.endsWith('.marketingcloudapis.com');
	} catch {
		return false;
	}
}

async function main() {
	const [email, name] = process.argv.slice(2);
	if (!email || !name) {
		console.error('Uso: bun scripts/email-capture/test-salesforce.ts <email> <nome>');
		process.exit(1);
	}

	const authUrl = process.env.EMAIL_CAPTURE_SFMC_AUTH_URL;
	const eventsUrl = process.env.EMAIL_CAPTURE_SFMC_EVENTS_URL;
	const eventDefinitionKey = process.env.EMAIL_CAPTURE_SFMC_EVENT_DEFINITION_KEY;
	const clientId = process.env.EMAIL_CAPTURE_SFMC_CLIENT_ID;
	const clientSecret = process.env.EMAIL_CAPTURE_SFMC_CLIENT_SECRET;
	const accountId = process.env.EMAIL_CAPTURE_SFMC_ACCOUNT_ID;
	// Tudo que não pode aparecer no output, nem por acidente em uma mensagem de erro.
	const secrets = [clientId, clientSecret].filter((value): value is string => Boolean(value));

	console.log('Config lida do ambiente (nenhum valor é exibido por completo):');
	console.log(`  EMAIL_CAPTURE_SFMC_AUTH_URL          : ${authUrl ?? '(não definido)'}`);
	console.log(`  EMAIL_CAPTURE_SFMC_EVENTS_URL         : ${eventsUrl ?? '(não definido)'}`);
	console.log(`  EMAIL_CAPTURE_SFMC_EVENT_DEFINITION_KEY: ${eventDefinitionKey ?? '(não definido)'}`);
	console.log(`  EMAIL_CAPTURE_SFMC_CLIENT_ID          : ${mask(clientId)}`);
	console.log(`  EMAIL_CAPTURE_SFMC_CLIENT_SECRET      : ${mask(clientSecret)}`);
	console.log(`  EMAIL_CAPTURE_SFMC_ACCOUNT_ID (MID)   : ${accountId ?? '(não definido)'}`);

	if (
		!authUrl ||
		!eventsUrl ||
		!eventDefinitionKey ||
		!clientId ||
		!clientSecret ||
		!isMarketingCloudUrl(authUrl) ||
		!isMarketingCloudUrl(eventsUrl)
	) {
		console.error(
			'\nFaltam (ou são inválidas) as variáveis de ambiente. Configure EMAIL_CAPTURE_SFMC_AUTH_URL, ' +
				'EMAIL_CAPTURE_SFMC_EVENTS_URL, EMAIL_CAPTURE_SFMC_EVENT_DEFINITION_KEY, EMAIL_CAPTURE_SFMC_CLIENT_ID e ' +
				'EMAIL_CAPTURE_SFMC_CLIENT_SECRET no seu .env local (nunca commitado) antes de rodar este script. As URLs ' +
				'precisam terminar em .marketingcloudapis.com.',
		);
		process.exit(1);
	}

	try {
		console.log('\n1) Obtendo token OAuth (client_credentials)...');
		const tokenResponse = await fetch(authUrl, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				grant_type: 'client_credentials',
				client_id: clientId,
				client_secret: clientSecret,
				...(accountId ? { account_id: accountId } : {}),
			}),
		});
		const tokenBody = (await tokenResponse.json()) as { access_token?: string; error?: string; error_description?: string };
		if (!tokenResponse.ok || !tokenBody.access_token) {
			throw new Error(
				`token request falhou (${tokenResponse.status}): ${tokenBody.error_description ?? tokenBody.error ?? 'erro desconhecido'}`,
			);
		}
		secrets.push(tokenBody.access_token);
		console.log(`   OK — token obtido (${mask(tokenBody.access_token)})`);

		console.log(`\n2) Enviando evento (EventDefinitionKey ${eventDefinitionKey}) para ${email}...`);
		const payload = {
			ContactKey: email.toLowerCase(),
			EventDefinitionKey: eventDefinitionKey,
			Data: { EMAIL: email, NOME: name, dt_entrada: new Date().toISOString() },
		};
		const eventResponse = await fetch(eventsUrl, {
			method: 'POST',
			headers: { Authorization: `Bearer ${tokenBody.access_token}`, 'Content-Type': 'application/json' },
			body: JSON.stringify(payload),
		});
		const eventBody = await eventResponse.text();
		if (!eventResponse.ok) {
			throw new Error(`event request falhou (${eventResponse.status}): ${sanitize(eventBody, secrets)}`);
		}
		console.log(`   OK — evento aceito: ${sanitize(eventBody, secrets)}`);
		console.log(
			'\nResultado: OK. A deduplicação é feita pela Data Extension (chave única em Email) do lado do Marketing Cloud.',
		);
	} catch (error) {
		console.error(`\nFalhou: ${sanitize(error, secrets)}`);
		process.exit(1);
	}
}

main();
