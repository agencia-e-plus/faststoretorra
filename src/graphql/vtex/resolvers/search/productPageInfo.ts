export type SearchPaginationCursors = {
	after?: unknown;
	before?: unknown;
	/** Total de páginas no payload v1. Não entra no cálculo. */
	count?: number;
	perPage?: number;
};

export type ProductPageInfoInput = {
	recordsFiltered: number;
	pagination?: SearchPaginationCursors | null;
	/** Página 0-based, a mesma que o FastStore manda no `from`/`to` da busca. */
	page?: number;
	count?: number;
};

/**
 * O Intelligent Search v1 passou a responder só `{ count, perPage }`, sem `after`/`before`.
 * O resolver nativo lê `.length` nesses cursores e derruba a listagem.
 * Com os cursores presentes, o resultado continua o do FastStore. Sem eles, a página
 * seguinte sai do deslocamento (`page * count`) e de `recordsFiltered`.
 */
export const resolveProductPageInfo = (
	input: ProductPageInfoInput,
): { hasNextPage: boolean; hasPreviousPage: boolean } => {
	const after = input.pagination?.after;
	const before = input.pagination?.before;

	if (Array.isArray(after) && Array.isArray(before)) {
		return {
			hasNextPage: after.length > 0,
			hasPreviousPage: before.length > 0,
		};
	}

	const count = input.count ?? input.pagination?.perPage ?? 0;
	const start = (input.page ?? 0) * count;

	return {
		hasPreviousPage: start > 0,
		hasNextPage: count > 0 && start + count < input.recordsFiltered,
	};
};
