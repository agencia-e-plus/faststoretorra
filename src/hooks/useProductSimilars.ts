import { Product } from '../sdk/vtex/product';

export const useSimilarsProduct = (product: Product) => {
	// TODO: get similars from API

	// 50% dos produtos devem ter similares
	// Um mesmo produto deve sempre ter similares (e vice-versa)
	// Usar um hash com o nome do produto para determinar se o produto tem similares
	const hash = product.name.split('').reduce((acc, char) => {
		return acc + char.charCodeAt(0);
	}, 0);
	const hasSimilars = hash % 2 === 0;
	if (hasSimilars) {
		return { similars: [product, product, product] };
	} else {
		return { similars: [] };
	}
};
