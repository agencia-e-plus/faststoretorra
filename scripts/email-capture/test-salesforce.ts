/**
 * Smoke test local da integração Salesforce (Contact, modo `api`) usada pela
 * captação de e-mail — ver `src/sdk/email-capture/integrations.ts`.
 *
 * Nunca imprime SALESFORCE_CLIENT_ID / SALESFORCE_CLIENT_SECRET nem o access
 * token por completo — só uma prévia mascarada. Qualquer mensagem de erro
 * passa por `sanitize()` antes de ir pro console, para o caso de a API
 * ecoar algum desses valores de volta.
 *
 * As credenciais vêm só do ambiente (bun carrega `.env` sozinho) — nunca as
 * passe como argumento de linha de comando, pois isso vaza no histórico do
 * shell e em `ps`.
 *
 * Uso:
 *   bun scripts/email-capture/test-salesforce.ts voce@example.com             # dry run (não grava nada)
 *   bun scripts/email-capture/test-salesforce.ts voce@example.com --create    # cria um Contact de teste se não existir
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

async function main() {
	const [email, ...flags] = process.argv.slice(2);
	if (!email) {
		console.error('Uso: bun scripts/email-capture/test-salesforce.ts <email> [--create]');
		process.exit(1);
	}
	const shouldCreate = flags.includes('--create');

	const instance = process.env.SALESFORCE_INSTANCE_URL;
	const clientId = process.env.SALESFORCE_CLIENT_ID;
	const clientSecret = process.env.SALESFORCE_CLIENT_SECRET;
	// Tudo que não pode aparecer no output, nem por acidente em uma mensagem de erro.
	const secrets = [clientId, clientSecret].filter((value): value is string => Boolean(value));

	console.log('Config lida do ambiente (nenhum valor é exibido por completo):');
	console.log(`  SALESFORCE_INSTANCE_URL : ${instance ?? '(não definido)'}`);
	console.log(`  SALESFORCE_CLIENT_ID    : ${mask(clientId)}`);
	console.log(`  SALESFORCE_CLIENT_SECRET: ${mask(clientSecret)}`);

	if (!instance || !clientId || !clientSecret) {
		console.error(
			'\nFaltam variáveis de ambiente. Configure SALESFORCE_INSTANCE_URL, SALESFORCE_CLIENT_ID e ' +
				'SALESFORCE_CLIENT_SECRET no seu .env local (nunca commitado) antes de rodar este script.',
		);
		process.exit(1);
	}

	try {
		console.log('\n1) Obtendo token OAuth (client_credentials)...');
		const tokenResponse = await fetch(`${instance.replace(/\/$/, '')}/services/oauth2/token`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
			body: new URLSearchParams({ grant_type: 'client_credentials', client_id: clientId, client_secret: clientSecret }),
		});
		const tokenBody = (await tokenResponse.json()) as {
			access_token?: string;
			instance_url?: string;
			error?: string;
			error_description?: string;
		};
		if (!tokenResponse.ok || !tokenBody.access_token) {
			throw new Error(
				`token request falhou (${tokenResponse.status}): ${tokenBody.error_description ?? tokenBody.error ?? 'erro desconhecido'}`,
			);
		}
		secrets.push(tokenBody.access_token);
		console.log(`   OK — token obtido (${mask(tokenBody.access_token)})`);

		const resolvedInstance = (tokenBody.instance_url ?? instance).replace(/\/$/, '');
		const headers = { Authorization: `Bearer ${tokenBody.access_token}`, 'Content-Type': 'application/json' };

		console.log(`\n2) Consultando Contact por e-mail (${email})...`);
		const soql = `SELECT Id FROM Contact WHERE Email = '${email.replace(/['\\]/g, '\\$&')}' LIMIT 1`;
		const queryResponse = await fetch(`${resolvedInstance}/services/data/v60.0/query?q=${encodeURIComponent(soql)}`, {
			headers,
		});
		const queryBody = (await queryResponse.json()) as { records?: Array<{ Id: string }> };
		if (!queryResponse.ok) throw new Error(`query falhou (${queryResponse.status}): ${JSON.stringify(queryBody)}`);

		const existingId = queryBody.records?.[0]?.Id;
		if (existingId) {
			console.log(`   Já existe: ${existingId} — a integração não atualiza nem duplica, então não faria nada.`);
			console.log('\nResultado: OK, nenhuma ação necessária.');
			return;
		}
		console.log('   Não encontrado — seria criado.');

		if (!shouldCreate) {
			console.log('\nDry run (padrão): nenhuma gravação feita. Rode com --create para criar o Contact de teste de fato.');
			return;
		}

		console.log('\n3) Criando Contact de teste...');
		const createResponse = await fetch(`${resolvedInstance}/services/data/v60.0/sobjects/Contact`, {
			method: 'POST',
			headers,
			body: JSON.stringify({
				Email: email,
				LastName: email.split('@')[0],
				Description: 'Teste manual — integração email-capture (scripts/email-capture/test-salesforce.ts)',
			}),
		});
		const createBody = await createResponse.json();
		if (!createResponse.ok) throw new Error(`create falhou (${createResponse.status}): ${JSON.stringify(createBody)}`);
		console.log(`   OK — Contact criado: ${JSON.stringify(createBody)}`);
	} catch (error) {
		console.error(`\nFalhou: ${sanitize(error, secrets)}`);
		process.exit(1);
	}
}

main();
