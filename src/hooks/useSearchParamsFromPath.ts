import { parseSearchState, type SearchState } from '@faststore/sdk';
import { useRouter } from 'next/router';
import { useMemo } from 'react';

/** Parseia `sort`, `facets` e demais params de busca a partir do path atual. */
export const useSearchParamsFromPath = (defaultSort?: SearchState['sort']) => {
	const { asPath } = useRouter();

	return useMemo(() => {
		const url = new URL(asPath, 'http://localhost');

		if (defaultSort && !url.searchParams.has('sort')) {
			url.searchParams.set('sort', defaultSort);
		}

		return parseSearchState(url);
	}, [asPath, defaultSort]);
};
