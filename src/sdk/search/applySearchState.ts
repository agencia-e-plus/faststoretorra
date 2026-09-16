import { useCallback } from 'react';

import { commitSearchLocationUrl, normalizeSdkPageParamToPublicUrl } from './searchPageUrl';

/** Sincroniza o estado de busca na URL sem re-render do Next.js (paridade FastStore core). */
export const useApplySearchState = () => {
	return useCallback((url: URL) => {
		normalizeSdkPageParamToPublicUrl(url);
		commitSearchLocationUrl(url);
	}, []);
};
