import { CrossSellingType } from '@faststore/core/api';
import { HttpClient } from '.';
import { BASE_URL } from '../constants';

interface CrossSellingProduct {
	productId: string;
	items: { itemId: string }[];
}

export class VtexHttpClient extends HttpClient {
	constructor() {
		super(BASE_URL);
	}

	async getCrossSellingIds(crossSellingType: CrossSellingType, productId: string) {
		const products = await this.get<CrossSellingProduct[]>({
			url: `/api/catalog_system/pub/products/crossselling/${crossSellingType}/${productId}`,
		});

		const ids = [productId, ...products.map(({ productId }) => productId)];
		const uniqueIds = new Set(ids);

		return Array.from(uniqueIds).sort();
	}
}
