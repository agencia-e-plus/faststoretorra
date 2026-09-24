import { describe, expect, test } from 'bun:test';

import { buildItem as buildGaItem, resolveProductCategories, stripSkuSuffix } from './item';
import { resolvePromotion } from './promotion';
import { compact, round2, sumValue } from './utils';

const buildItem = (...args: Parameters<typeof buildGaItem>) =>
	buildGaItem(...args) as unknown as Record<string, unknown>;

const base = { productGroupID: '145589', sku: '462986', name: 'Tênis Masculino Ollie', variant: '38', brand: 'Ollie' };

describe('buildItem', () => {
	test('price é o preço de venda e discount = list − venda (spec GA4)', () => {
		const item = buildItem({ ...base, price: 103.99, listPrice: 129.99 });
		expect(item.price).toBe(103.99);
		expect(item.discount).toBe(26);
		expect(item.item_id).toBe('145589_462986');
	});

	test('sem desconto omite discount', () => {
		const item = buildItem({ ...base, price: 49.99, listPrice: 49.99 });
		expect(item.price).toBe(49.99);
		expect('discount' in item).toBe(false);
	});

	test('sem ruído de ponto flutuante', () => {
		const item = buildItem({ ...base, price: 59.99, listPrice: 79.99 });
		expect(item.price).toBe(59.99);
		expect(item.discount).toBe(20);
	});

	test('remove strings vazias e mantém index 0', () => {
		const item = buildItem({ ...base, brand: '', item_list_id: '', item_list_name: '', index: 0, price: 10 });
		expect(item).not.toHaveProperty('item_brand');
		expect(item).not.toHaveProperty('item_list_id');
		expect(item).not.toHaveProperty('item_list_name');
		expect(item).not.toHaveProperty('coupon');
		expect(item.index).toBe(0);
	});

	test('categorias viram item_category..item_category5', () => {
		const item = buildItem({ ...base, price: 10, categories: ['Calçados', 'Masculino Calçados', 'Tênis'] });
		expect(item.item_category).toBe('Calçados');
		expect(item.item_category2).toBe('Masculino Calçados');
		expect(item.item_category3).toBe('Tênis');
	});
});

describe('stripSkuSuffix', () => {
	test('remove o tamanho do nome do orderForm', () => {
		expect(stripSkuSuffix('Blusa Polo Cropped Marrom M', 'M')).toBe('Blusa Polo Cropped Marrom');
		expect(stripSkuSuffix('Calça Jeans Balloon Azul 38', '38')).toBe('Calça Jeans Balloon Azul');
	});

	test('não mexe quando o nome não termina com o SKU', () => {
		expect(stripSkuSuffix('Mochila Escolar', 'Único')).toBeNull();
		expect(stripSkuSuffix('M', 'M')).toBeNull();
		expect(stripSkuSuffix(null, 'M')).toBeNull();
	});
});

describe('utils', () => {
	test('round2 e sumValue', () => {
		expect(round2(59.989999999999995)).toBe(59.99);
		expect(
			sumValue([
				{ price: 49.99, quantity: 2 },
				{ price: 0.1, quantity: 3 },
			]),
		).toBe(100.28);
	});

	test('compact é recursivo e preserva 0/false', () => {
		expect(
			compact({ a: '', b: 0, c: false, d: null, e: { f: undefined, g: 'x' }, h: ['', 'y'] }) as unknown,
		).toEqual({
			b: 0,
			c: false,
			e: { g: 'x' },
			h: ['y'],
		});
	});
});

describe('resolvePromotion', () => {
	test('exige promotionName ou promotionID', () => {
		expect(resolvePromotion({ locationID: 'Top_Full_Banner' })).toBeNull();
		expect(resolvePromotion({ promotionName: '  ' })).toBeNull();
	});

	test('eventType controla view/click (default both)', () => {
		expect(resolvePromotion({ promotionName: 'Outlet' })).toMatchObject({ trackView: true, trackClick: true });
		expect(resolvePromotion({ promotionName: 'Outlet', eventType: 'click' })).toMatchObject({
			trackView: false,
			trackClick: true,
		});
		expect(resolvePromotion({ promotionName: 'Outlet', eventType: 'none' })).toBeNull();
	});

	test('creative_name cai para o alt quando ausente', () => {
		const resolved = resolvePromotion(
			{ promotionName: 'Outlet_rotativo5', locationID: 'Top_Full_Banner' },
			{ creativeName: 'Outlet até 50% off' },
		);
		expect(resolved?.promotion).toEqual({
			promotion_name: 'Outlet_rotativo5',
			location_id: 'Top_Full_Banner',
			creative_name: 'Outlet até 50% off',
		});
	});
});

describe('resolveProductCategories', () => {
	const breadcrumbList = {
		itemListElement: [
			{ name: 'Calça Sarja Masculina Jogger', position: 4 },
			{ name: 'Masculino Jeans', position: 2 },
			{ name: 'Jeans', position: 1 },
			{ name: 'Calças', position: 3 },
		],
	};

	test('usa a árvore do próprio produto, sem o nome do produto', () => {
		expect(resolveProductCategories({ breadcrumbList }, ['Dia das Crianças'])).toEqual([
			'Jeans',
			'Masculino Jeans',
			'Calças',
		]);
	});

	test('mapeia para item_category / item_category2 / item_category3', () => {
		const item = buildItem({ ...base, categories: resolveProductCategories({ breadcrumbList }) });
		expect(item.item_category).toBe('Jeans');
		expect(item.item_category2).toBe('Masculino Jeans');
		expect(item.item_category3).toBe('Calças');
	});

	test('sem breadcrumb no produto cai no fallback', () => {
		expect(resolveProductCategories({}, ['Infantil'])).toEqual(['Infantil']);
		expect(resolveProductCategories(undefined)).toEqual([]);
	});
});
