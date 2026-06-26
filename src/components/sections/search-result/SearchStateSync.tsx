import { useSearch } from '@faststore/sdk';
import { useEffect } from 'react';
import { useApplySearchState } from '../../../sdk/search/applySearchState';

/** Hidrata a URL com o estado inicial de busca (paridade ProductListing mount). */
export const SearchStateSync = () => {
	const { serializedState } = useSearch();
	const applySearchState = useApplySearchState();

	useEffect(() => {
		applySearchState(serializedState());
		// eslint-disable-next-line react-hooks/exhaustive-deps -- sync inicial apenas no mount
	}, []);

	return null;
};
