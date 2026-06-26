import { useCallback } from 'react';

/** Sincroniza o estado de busca na URL sem re-render do Next.js (paridade FastStore core). */
export const useApplySearchState = () => {
	return useCallback((url: URL) => {
		const newUrl = `${url.pathname}${url.search}`;

		window.history.replaceState(
			{
				...window.history.state,
				as: newUrl,
				url: newUrl,
			},
			'',
			newUrl,
		);
	}, []);
};
