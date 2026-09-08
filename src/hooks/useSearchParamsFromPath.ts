'use client';

import { parseSearchState, type SearchState } from '@faststore/sdk';
import { usePathname, useSearchParams } from 'next/navigation';
import { useMemo } from 'react';

import { normalizeSearchSort } from '../utils/normalizeSearchSort';

/** Parseia `sort`, `facets` e demais params de busca a partir do path atual. */
export const useSearchParamsFromPath = (defaultSort?: SearchState['sort']) => {
	const pathname = usePathname() ?? '/';
	const searchParams = useSearchParams();
	const serializedSearchParams = searchParams?.toString() ?? '';
	const asPath = `${pathname}${serializedSearchParams ? `?${serializedSearchParams}` : ''}`;

	return useMemo(() => {
		const url = new URL(asPath, 'http://localhost');

		// URLs legadas da loja trazem o `sort` no formato da VTEX (`release:desc`), que o SDK
		// não reconhece e faz `parseSearchState` lançar, derrubando a PLP. Normaliza p/ o token
		// do FastStore (`release_desc`) — ou remove se inválido, p/ cair no default.
		if (url.searchParams.has('sort')) {
			const normalized = normalizeSearchSort(url.searchParams.get('sort'));
			if (normalized) url.searchParams.set('sort', normalized);
			else url.searchParams.delete('sort');
		}

		if (defaultSort && !url.searchParams.has('sort')) {
			url.searchParams.set('sort', defaultSort);
		}

		return parseSearchState(url);
	}, [asPath, defaultSort]);
};
