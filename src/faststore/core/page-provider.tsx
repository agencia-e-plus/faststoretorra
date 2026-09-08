import type { PropsWithChildren } from 'react';
import { createContext, useContext, useMemo } from 'react';

export interface PageGlobalContext {
	globalSettings?: Record<string, unknown>;
}

export interface PDPContext extends PageGlobalContext {
	data?: Record<string, any>;
}

export interface PLPContext extends PageGlobalContext {
	data?: Record<string, any>;
}

export interface SearchPageContext extends PageGlobalContext {
	data?: Record<string, any>;
}

export interface DynamicContent<T> extends PageGlobalContext {
	data?: T;
}

export interface PageProviderContextValue {
	context?: PageGlobalContext | PDPContext | PLPContext | SearchPageContext | DynamicContent<unknown>;
}

export const isPDP = (value: unknown): value is PDPContext =>
	(value as PDPContext | undefined)?.data?.product?.sku !== undefined &&
	(value as PDPContext | undefined)?.data?.product?.sku !== null;

export const isPLP = (value: unknown): value is PLPContext => {
	const data = (value as PLPContext | undefined)?.data;
	return data?.collection?.seo !== undefined && data?.collection?.seo !== null && data?.collection?.sku === undefined;
};

export const isSearchPage = (value: unknown): value is SearchPageContext => {
	const data = (value as SearchPageContext | undefined)?.data;
	return value === undefined || data?.title !== undefined || data?.searchTerm !== undefined;
};

const PageContext = createContext<PageProviderContextValue | null>(null);

function PageProvider({ context, children }: PropsWithChildren<PageProviderContextValue>) {
	const value = useMemo(() => ({ context }), [context]);
	return <PageContext.Provider value={value}>{children}</PageContext.Provider>;
}

export function usePage<T extends PageGlobalContext>(): T {
	const value = useContext(PageContext);
	if (value?.context == null) throw new Error('Missing Overrides context on React tree');
	return value.context as T;
}

export const usePDP = () => usePage<PDPContext>();
export const usePLP = () => usePage<PLPContext>();
export const useSearchPage = () => usePage<SearchPageContext>();
export function useDynamicContent<T>() {
	return usePage<DynamicContent<T>>();
}

export default PageProvider;
