import type { ProductSearchResult, StoreSearchResultRoot } from '@faststore/api';
// A mesma lib que o FastStore usa para limpar o HTML da descrição. O pacote
// instalado não publica tipos.
// @ts-expect-error sanitize-html has no declaration file in this install
import sanitizeHtml from 'sanitize-html';

import { resolveProductPageInfo } from './productPageInfo';

type SearchProduct = ProductSearchResult['products'][number];
type SearchSku = SearchProduct['items'][number];
type CommercialOffer = SearchSku['sellers'][number]['commertialOffer'];

const offerPrice = (offer: Pick<CommercialOffer, 'spotPrice'>) => offer.spotPrice ?? 0;

const bestOfferFirst = (
	left: Pick<CommercialOffer, 'AvailableQuantity' | 'spotPrice'>,
	right: Pick<CommercialOffer, 'AvailableQuantity' | 'spotPrice'>,
) => {
	const leftInStock = left.AvailableQuantity > 0;
	const rightInStock = right.AvailableQuantity > 0;

	if (leftInStock && !rightInStock) return -1;
	if (!leftInStock && rightInStock) return 1;

	return offerPrice(left) - offerPrice(right);
};

/** Mesma escolha de SKU do FastStore: a oferta disponível mais barata. */
const pickBestSku = (skus: SearchSku[]) => {
	let bestSku: SearchSku | undefined;
	let bestOffer: CommercialOffer | undefined;

	for (const sku of skus) {
		for (const seller of sku.sellers ?? []) {
			const offer = seller.commertialOffer;
			if (!offer) continue;
			if (!bestOffer || bestOfferFirst(offer, bestOffer) < 0) {
				bestOffer = offer;
				bestSku = sku;
			}
		}
	}

	return bestSku ?? skus[0];
};

const enhanceSku = (sku: SearchSku, product: SearchProduct) => ({
	...sku,
	isVariantOf: {
		...product,
		description: product.description ? sanitizeHtml(product.description) : product.description,
	},
});

export const searchResolver = {
	StoreSearchResult: {
		products: async ({ productSearchPromise, searchArgs }: StoreSearchResultRoot) => {
			const result = await productSearchPromise;
			const products = result.products ?? [];
			const edges = products.flatMap((product) => {
				const sku = pickBestSku(product.items ?? []);
				return sku ? [{ node: enhanceSku(sku, product) }] : [];
			});
			const { hasNextPage, hasPreviousPage } = resolveProductPageInfo({
				recordsFiltered: result.recordsFiltered ?? 0,
				pagination: result.pagination,
				page: searchArgs?.page,
				count: searchArgs?.count,
			});

			return {
				pageInfo: {
					hasNextPage,
					hasPreviousPage,
					startCursor: '0',
					endCursor: String(result.recordsFiltered ?? 0),
					totalCount: result.recordsFiltered ?? 0,
				},
				edges: edges.map((edge, index) => ({
					node: edge.node,
					cursor: index.toString(),
				})),
			};
		},
	},
};
