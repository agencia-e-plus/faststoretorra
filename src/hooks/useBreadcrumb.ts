import { usePage, isPDP, isPLP, PDPContext, PLPContext } from 'src/faststore/core';
import type { StoreBreadcrumbList } from '@faststore/api';
import { EMPTY_BREADCRUMB } from './resolveSearchResultBreadcrumb';

export {
	EMPTY_BREADCRUMB,
	fromClusterSearchProps,
	resolveSearchResultBreadcrumb,
} from './resolveSearchResultBreadcrumb';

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

	return EMPTY_BREADCRUMB;
};
