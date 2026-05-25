import { createContext, useContext, useMemo, useState } from 'react';
import { usePDP } from '@faststore/core';
import { Product, getProductSizes } from '../../../sdk/vtex/product';
import { ServerProductQueryQuery, ClientProductQueryQuery } from '@faststore/core/api';
import { useProducts } from '../../../hooks/useProducts';

export interface PDPContext {
	data?: ServerProductQueryQuery & ClientProductQueryQuery['product'] & { isValidating?: boolean };
}

type ContextData = {
	isLoading: boolean;
	product?: Product;
	selectedSkuId?: string;
	isUnavailable?: boolean;
	setSelectedSkuId: (skuId: string) => void;
};

export const ProductDetailsContext = createContext<ContextData>({
	isLoading: true,
	setSelectedSkuId: () => {},
});

export interface ProductDetailsProviderProps extends React.PropsWithChildren {}

export const ProductDetailsProvider = ({ children }: ProductDetailsProviderProps) => {
	const { data, ...rest } = usePDP() as PDPContext;
	const { product: pdpProduct, isValidating } = data ?? {};
	const { isVariantOf } = pdpProduct ?? {};
	const { productGroupID } = isVariantOf ?? {};

	console.log('[Debug] PDP data', { data, ...rest });

	// Chamando useProducts para que o resultado seja consistente com o restante da loja
	const { products, isLoading } = useProducts({ type: 'products', products: [productGroupID ?? ''] });
	const product = products[0] as Product | undefined;

	// const urlSelectedSkuId = searchParams.get('skuId');
	const [selectedSkuId, setSelectedSkuId] = useState<string | undefined>();

	const isUnavailable = useMemo(() => {
		if (isValidating || isLoading) return false;

		if (!product) return true;

		const sizes = getProductSizes(product);
		const foundCurrentSize = sizes.find(({ skuId }) => skuId === selectedSkuId);
		if (!foundCurrentSize) return false;

		return !foundCurrentSize.inStock;
	}, [product, selectedSkuId, isValidating, isLoading]);

	const value: ContextData = {
		product,
		selectedSkuId,
		setSelectedSkuId,
		isUnavailable,
		isLoading: isValidating || isLoading,
	};

	console.log('[Debug] Context value', value);

	return <ProductDetailsContext.Provider value={value}>{children}</ProductDetailsContext.Provider>;
};

export const useProductDetailsContext = () => useContext(ProductDetailsContext);
