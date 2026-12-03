/**
 * Intelligent Search / vitrine PLP: a plataforma rejeita (404) páginas altas.
 * SAIO #31508 — não linkar além do menor entre a última página real e este teto.
 */
export const MAX_PLP_PAGES = 50;

export const getPlpTotalPages = (totalCount: number, itemsPerPage: number): number => {
	if (itemsPerPage <= 0 || totalCount <= 0) return 0;
	return Math.min(Math.ceil(totalCount / itemsPerPage), MAX_PLP_PAGES);
};
