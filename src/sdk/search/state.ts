import { parseSearchState } from '@faststore/sdk';
import { useCallback } from 'react';

import { useLink } from 'src/sdk/ui/useLink';

import { hasActivePlpFilters } from '../../utils/hasActivePlpFilters';

/**
 * Override do core (`@faststore/core/src/sdk/search/state`).
 *
 * É este `useApplySearchState` que o template PLP do core (`ProductListing`) e a
 * página `/s` usam como `onChange` do `SearchProvider` — por isso o override precisa
 * viver em `src/sdk/search/state.ts` (sombreia o do core via alias `src/*`).
 *
 * Por padrão o FastStore "materializa" todo o estado de busca na URL assim que uma PLP
 * monta — transformando `/masculino` em
 * `/masculino?category-1=masculino&fuzzy=0&operator=and&facets=...&sort=...&page=0`.
 *
 * Aqui suprimimos apenas essa normalização inicial: enquanto o usuário não aplicar um
 * filtro nem trocar a ordenação, a URL permanece limpa. Assim que ele interage (filtra
 * ou muda o sort), voltamos ao comportamento padrão e a URL passa a refletir o estado —
 * mantendo-a compartilhável.
 */

// Sort "padrão" de cada rota (o que chega no mount, antes de qualquer interação).
// Preenchido na primeira normalização limpa de cada rota; sobrevive à reutilização do
// componente entre navegações client-side.
const defaultSortByPath = new Map<string, string>();

export const useApplySearchState = () => {
	const { resolveLink } = useLink();

	return useCallback(
		(url: URL) => {
			const { selectedFacets, sort } = parseSearchState(url);
			const urlIsClean = window.location.search === '';
			const currentSort = sort ?? '';

			// Só consideramos "entrada limpa" quando a URL ainda não tem parâmetros e não há
			// filtros ativos do usuário (ignora category-*, fuzzy, operator).
			if (urlIsClean && !hasActivePlpFilters(selectedFacets)) {
				const defaultSort = defaultSortByPath.get(url.pathname);

				if (defaultSort === undefined) {
					// Primeira normalização da rota: memoriza o sort padrão e mantém a URL limpa.
					defaultSortByPath.set(url.pathname, currentSort);
					return;
				}

				// Sem filtros e ainda com o sort padrão -> mantém a URL limpa.
				if (currentSort === defaultSort) {
					return;
				}
				// sort != padrão => o usuário trocou a ordenação: deixa escrever na URL.
			}

			const newUrl = `${url.pathname}${url.search}`;
			// Resolve para preservar locale/custom path (o estado global pode ter base '/s' de uma rota anterior).
			const resolved = resolveLink(newUrl) ?? newUrl;

			// Salva o estado na URL sem disparar re-render.
			window.history.replaceState(
				{
					...window.history.state,
					as: resolved,
					url: resolved,
				},
				'',
				resolved,
			);
		},
		[resolveLink],
	);
};
