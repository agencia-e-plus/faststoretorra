import { Product } from '../../../../sdk/vtex/product';

/** VTEX property ID que identifica produto Kit Look (paridade com Deco). */
export const KIT_LOOK_PROPERTY_ID = '2268';

/**
 * Produto com peças do kit.
 * `isAccessoryOrSparePartFor` será exposto pela API em breve.
 */
export type ProductWithKitLookParts = Product & {
	isAccessoryOrSparePartFor?: Product[];
};

export function isKitLookProduct(product: Product): boolean {
	return product.additionalProperty?.some((property) => property.propertyID === KIT_LOOK_PROPERTY_ID) ?? false;
}

/** Peças do kit look associadas ao produto da PDP. */
export function getKitLookParts(product: Product): Product[] {
	const withParts = product as ProductWithKitLookParts;
	return withParts.isAccessoryOrSparePartFor ?? [];
}

export function getKitLookPartId(part: Product): string {
	return part.isVariantOf?.productGroupID ?? part.sku;
}
