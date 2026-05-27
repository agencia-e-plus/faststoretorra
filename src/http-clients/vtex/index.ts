import { CrossSellingType } from '@faststore/core/api';
import { HttpClient } from '../index';
import { BASE_URL } from '../../constants';

interface CrossSellingProduct {
	productId: string;
	items: { itemId: string }[];
}

interface Orderform {
	logisticsInfo: Array<{
		slas: Array<{
			id: string;
			name: string;
			price: number;
			estimate: string;
		}>;
	}>;
}

export class VtexHttpClient extends HttpClient {
	constructor() {
		super(BASE_URL, {
			Accept: 'application/json',
			'Content-Type': 'application/json',
		});
	}

	async getCrossSellingIds({
		crossSellingType,
		productId,
	}: {
		crossSellingType: CrossSellingType;
		productId: string;
	}) {
		const products = await this.get<CrossSellingProduct[]>({
			url: `/api/catalog_system/pub/products/crossselling/${crossSellingType}/${productId}`,
		});

		const ids = [productId, ...products.map(({ productId }) => productId)];
		const uniqueIds = new Set(ids);

		return Array.from(uniqueIds).sort();
	}
}
