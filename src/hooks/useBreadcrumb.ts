import { usePage, isPDP, isPLP, PDPContext, PLPContext } from '@faststore/core';
import type { StoreBreadcrumbList } from '@faststore/api';

export const fromPDPContext = (context: PDPContext): StoreBreadcrumbList => {
	const { data } = context;
	const { product } = data ?? {};
	const { breadcrumbList } = product ?? {};
	const { itemListElement = [] } = breadcrumbList ?? {};

	return { itemListElement, numberOfItems: itemListElement.length };
};

export const fromPLPContext = (context: PLPContext): StoreBreadcrumbList => {
	const { data } = context;
	const { collection } = data ?? {};
	const { breadcrumbList } = collection ?? {};
	const { itemListElement = [] } = breadcrumbList ?? {};

	return { itemListElement, numberOfItems: itemListElement.length };
};

export const useBreadcrumb = (): StoreBreadcrumbList => {
	const context = usePage();

	if (!context) throw new Error('Context not found');

	if (isPDP(context)) return fromPDPContext(context);

	if (isPLP(context)) return fromPLPContext(context);

	return { itemListElement: [], numberOfItems: 0 } as StoreBreadcrumbList;
};
