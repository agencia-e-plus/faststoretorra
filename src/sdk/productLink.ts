/** Product-level PDP URL supplied by VTEX, including legitimate numeric slug endings. */
export function productLink(product: {
	slug: string;
	seo?: { canonical?: string | null } | null;
}): string {
	return product.seo?.canonical || `/${product.slug}/p`;
}
