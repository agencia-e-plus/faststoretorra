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
 * Aqui suprimimos essa normalização inicial de forma determinística: enquanto a URL
 * estiver limpa e não houver filtros ativos do usuário (ignora category-*, fuzzy,
 * operator), nunca escrevemos — a URL fica limpa no mount, sem o flash de
 * "adiciona-e-tira". Assim que o usuário aplica um filtro de fato, a URL volta a
 * refletir o estado completo (incluindo o sort atual), mantendo-a compartilhável.
 *
 * Obs.: uma troca de ordenação SEM nenhum filtro ativo não é escrita na URL — foi uma
 * escolha consciente para eliminar a corrida do mount (o `sort` chega ao `onChange` em
 * etapas; comparar contra um "sort padrão" memorizado era instável e causava o flash).
 */

export const useApplySearchState = () => {
	const { resolveLink } = useLink();

	return useCallback(
		(url: URL) => {
			const { selectedFacets } = parseSearchState(url);
			const urlIsClean = window.location.search === '';

			// Entrada limpa e sem filtros ativos do usuário -> mantém a URL limpa.
			if (urlIsClean && !hasActivePlpFilters(selectedFacets)) {
				return;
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
