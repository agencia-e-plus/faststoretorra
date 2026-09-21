import { api, session, storeUrl } from '../../../../discovery.config';
import { BASE_URL } from '../../../constants';
import { fetchWithTimeout } from '../../../http-clients/fetchWithTimeout';
import type { AnalysisCategory, AnalysisPropertyValue, AnalysisSearchResult } from './types';

interface VtexSearchProduct {
	productId: string;
	productName: string;
	linkText: string;
	link: string;
	categories: string[];
	categoriesIds: string[];
}

interface VtexProductSearchResponse {
	products: VtexSearchProduct[];
}

const getHeaders = (): HeadersInit => ({
	Accept: 'application/json',
	'Content-Type': 'application/json',
	'X-FORWARDED-HOST': new URL(storeUrl).host,
});

const fetchProductSearch = async (productId: string): Promise<VtexSearchProduct | null> => {
	const params = new URLSearchParams({
		query: `product:${productId}`,
		count: '1',
		sort: 'name:asc',
		fuzzy: '0',
		locale: session.locale,
		hideUnavailableItems: String(api.hideUnavailableItems ?? true),
	});

	const url = `${BASE_URL}/api/io/_v/api/intelligent-search/product_search/?${params.toString()}`;
	const response = await fetchWithTimeout(url, { headers: getHeaders() });

	if (!response.ok) {
		throw new Error(`Product search failed (${response.status})`);
	}

	const data = (await response.json()) as VtexProductSearchResponse;
	return data.products[0] ?? null;
};

/**
 * Replica o `additionalProperty` (name === 'category') do schema.org da VTEX:
 * a API `product_search` não retorna esse campo em `properties`, então derivamos
 * as categorias dos caminhos `categories` (nomes) + `categoriesIds` (ids),
 * unindo todos os caminhos e deduplicando por id.
 */
const buildCategoryProperties = (product: VtexSearchProduct): AnalysisPropertyValue[] => {
	const seen = new Set<string>();
	const properties: AnalysisPropertyValue[] = [];

	product.categories.forEach((categoryPath, pathIndex) => {
		const names = categoryPath.split('/').filter(Boolean);
		const ids = product.categoriesIds[pathIndex]?.split('/').filter(Boolean) ?? [];

		names.forEach((value, index) => {
			const propertyID = ids[index] ?? '';

			if (!propertyID || seen.has(propertyID)) return;

			seen.add(propertyID);
			properties.push({ name: 'category', value, propertyID });
		});
	});

	return properties;
};

const buildCategoryPath = (product: VtexSearchProduct): string => {
	const [categoryPath = ''] = product.categories;
	return categoryPath.replace(/^\/|\/$/g, '').replace(/\//g, '>');
};

const buildBreadcrumbList = (product: VtexSearchProduct) => {
	const segments = product.categories[0]?.split('/').filter(Boolean) ?? [];

	return {
		'@type': 'BreadcrumbList' as const,
		itemListElement: segments.map((name, index) => ({
			'@type': 'ListItem' as const,
			name,
			position: index + 1,
			item: `/${segments
				.slice(0, index + 1)
				.join('/')
				.toLowerCase()}`,
		})),
		numberOfItems: segments.length,
	};
};

const parseCategoriesIds = (product: VtexSearchProduct): string[][] => {
	return product.categoriesIds
		.map((categoryPath) => categoryPath.split('/').filter(Boolean))
		.filter((ids) => ids.length > 1);
};

export const fetchProductAnalysisCategoryTree = async (categoryLevels = 3): Promise<AnalysisCategory[]> => {
	const url = `${BASE_URL}/api/catalog_system/pub/category/tree/${categoryLevels}`;
	const response = await fetchWithTimeout(url, { headers: getHeaders() });

	if (!response.ok) {
		throw new Error(`Category tree request failed (${response.status})`);
	}

	return response.json() as Promise<AnalysisCategory[]>;
};

export const fetchProductAnalysisSimilarProductIds = async (productId: string): Promise<string[]> => {
	const url = `${BASE_URL}/api/catalog_system/pub/products/crossselling/similars/${productId}`;
	const response = await fetchWithTimeout(url, { headers: getHeaders() });

	if (!response.ok) {
		return [];
	}

	const products = (await response.json()) as Array<{ productId: string }>;
	return products.map(({ productId: id }) => id);
};

export const searchProductAnalysisData = async (productId: string): Promise<AnalysisSearchResult | null> => {
	const product = await fetchProductSearch(productId);
	if (!product) return null;

	const similarProductGroupIds = await fetchProductAnalysisSimilarProductIds(product.productId);

	return {
		productGroupId: product.productId,
		similarProductGroupIds,
		listingProductGroupIds: [product.productId],
		categoriesIds: parseCategoriesIds(product),
		categoryProperties: buildCategoryProperties(product),
		categoryPath: buildCategoryPath(product),
		breadcrumbList: buildBreadcrumbList(product),
	};
};
