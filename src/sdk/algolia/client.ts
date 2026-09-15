import type { SearchClient } from 'algoliasearch/lite';
import { getAlgoliaApplicationId, getAlgoliaSearchApiKey, isAlgoliaConfigured } from './config';
import { getAlgoliaUserTokenFromDocument } from './userToken';

let clientPromise: Promise<SearchClient> | null = null;

/**
 * O `algoliasearch/lite` é carregado sob demanda.
 *
 * Importado estaticamente, ele entrava no bundle inicial de TODA página pelo barrel `sdk/algolia`
 * (basta um product card ou o header importarem um tipo daqui) e disputava banda com a imagem do
 * LCP. Busca é ação do usuário: só baixamos o client quando alguém realmente pesquisa.
 *
 * Os dois chamadores (`searchAlgoliaSuggestions` e `searchAlgoliaListing`) já eram `async`, então
 * a assinatura assíncrona não muda nada para quem consome.
 */
export const getAlgoliaSearchClient = async (): Promise<SearchClient | null> => {
	if (!isAlgoliaConfigured()) return null;

	if (!clientPromise) {
		clientPromise = import('algoliasearch/lite')
			.then((mod) => {
				// `algoliasearch/lite` é CJS: sob `import()` o webpack entrega `{ default: fn }`, mas
				// dependendo da resolução o próprio módulo já pode ser a função. Cobrimos os dois casos
				// porque este caminho só roda quando o Algolia está configurado — o que não acontece em
				// build local, então não dá para exercitá-lo aqui.
				const algoliasearch =
					(mod as unknown as { default?: typeof import('algoliasearch/lite').default }).default ??
					(mod as unknown as typeof import('algoliasearch/lite').default);

				return algoliasearch(getAlgoliaApplicationId(), getAlgoliaSearchApiKey());
			})
			.catch((error) => {
				// Sem o reset, uma falha de rede no chunk deixaria a busca quebrada para sempre.
				clientPromise = null;
				throw error;
			});
	}

	return clientPromise;
};

export type AlgoliaSearchParams = Record<string, unknown>;

/** Inject clickAnalytics + userToken (parity with Deco apps/deco/algolia.ts proxy). */
export const withInsightsParams = (params: AlgoliaSearchParams = {}): AlgoliaSearchParams => {
	const userToken = typeof document !== 'undefined' ? getAlgoliaUserTokenFromDocument() : undefined;

	return {
		...params,
		clickAnalytics: true,
		...(userToken ? { userToken } : {}),
	};
};
