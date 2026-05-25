import { createContext, useContext, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { usePDP } from '@faststore/core';
import { Product } from '../../../sdk/vtex/product';
import { ServerProductQueryQuery, ClientProductQueryQuery } from '@faststore/core/api';
import { useProducts } from '../../../hooks/useProducts';

export interface PDPContext {
	data?: ServerProductQueryQuery & ClientProductQueryQuery['product'] & { isValidating?: boolean };
}

type ContextData = {
	product?: Product;
	selectedSkuId?: string;
	isLoading: boolean;
};

export const ProductDetailsContext = createContext<ContextData>({
	isLoading: true,
});

export interface ProductDetailsProviderProps extends React.PropsWithChildren {}

export const ProductDetailsProvider = ({ children }: ProductDetailsProviderProps) => {
	const searchParams = useSearchParams();

	const { data } = usePDP() as PDPContext;
	const { product: pdpProduct, isValidating } = data ?? {};
	const { isVariantOf } = pdpProduct ?? {};
	const { productGroupID } = isVariantOf ?? {};

	// Chamando useProducts para que o resultado seja consistente com o restante da loja
	const { products, isLoading } = useProducts({ type: 'products', products: [productGroupID ?? ''] });
	const product = products[0] as Product | undefined;

	const selectedSkuId = useMemo(() => {
		return searchParams.get('skuId') ?? product?.sku;
	}, [product, searchParams]);

	const value: ContextData = {
		product,
		selectedSkuId,
		isLoading: isValidating || isLoading,
	};

	return <ProductDetailsContext.Provider value={value}>{children}</ProductDetailsContext.Provider>;
};

export const useProductDetailsContext = () => useContext(ProductDetailsContext);
