type SelectedFacet = { key: string; value: string };

/**
 * Base de facets da listagem atual (rota + defaults do CMS), para quem vive fora da
 * árvore React — hoje o guard de `history` em `suppressInitialPlpUrl`.
 *
 * Registrado pelo `SearchResultProvider` durante o render: qualquer escrita de URL que
 * carregue os defaults do CMS só acontece depois desse render (os defaults entram no
 * estado por um effect do próprio provider), então o guard já os conhece. Fica atrelado
 * ao `pathname` para não valer na página seguinte de uma navegação SPA.
 */
let current: { pathname: string; facets: SelectedFacet[] } | null = null;

export function registerPageBaseFacets(facets: SelectedFacet[]): void {
	if (typeof window === 'undefined') return;
	current = { pathname: window.location.pathname, facets };
}

export function getPageBaseFacets(pathname: string): SelectedFacet[] {
	return current?.pathname === pathname ? current.facets : [];
}
