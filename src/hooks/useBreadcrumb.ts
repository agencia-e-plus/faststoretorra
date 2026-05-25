import { usePDP } from '@faststore/core';
import type { StoreBreadcrumbList } from '@faststore/api';
import { PDPContext } from '../components/sections/product-details/ProductDetailsContext';

export const useBreadcrumb = () => {
	const { data } = usePDP() as PDPContext;
	const { product } = data ?? {};
	const { breadcrumbList } = product ?? {};
	const { itemListElement = [] } = breadcrumbList ?? {};

	return { itemListElement, numberOfItems: itemListElement.length } as StoreBreadcrumbList;
};
