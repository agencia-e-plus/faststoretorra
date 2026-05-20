import { createContext, useContext } from 'react';
import { usePDP } from '@faststore/core';
import { ServerProductQueryQuery, ClientProductQueryQuery } from '@faststore/core/@generated/graphql';
import { Product } from '../../../sdk/vtex/product';

export type Data = ServerProductQueryQuery & ClientProductQueryQuery['product'] & { isValidating?: boolean };

export type PDPContext = {
	data?: Data;
};

type ContextData = {
	product?: Product;
};

export const ProductDetailsContext = createContext<ContextData>({});

export interface ProductDetailsProviderProps extends React.PropsWithChildren {}

export const ProductDetailsProvider = ({ children }: ProductDetailsProviderProps) => {
	const { data } = usePDP();

	const value: ContextData = {
		product: data?.product,
	};
	return <ProductDetailsContext.Provider value={value}>{children}</ProductDetailsContext.Provider>;
};

export const useProductDetailsContext = () => {
	return useContext(ProductDetailsContext);
};
