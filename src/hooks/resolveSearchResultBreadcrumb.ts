import type { StoreBreadcrumbList } from '@faststore/api';

export const EMPTY_BREADCRUMB: StoreBreadcrumbList = { itemListElement: [], numberOfItems: 0 };

type ClusterBreadcrumbProps = {
	type?: string;
	clusterId?: string;
	clusterName?: string;
};

/** Breadcrumb de LP de cluster (`/[id]?map=productClusterIds`) — não há `PLPContext.collection`. */
export const fromClusterSearchProps = (searchProps?: ClusterBreadcrumbProps): StoreBreadcrumbList => {
	if (searchProps?.type !== 'cluster') return EMPTY_BREADCRUMB;

	const name = searchProps.clusterName?.trim();
	const clusterId = searchProps.clusterId?.trim();
	if (!name || !clusterId) return EMPTY_BREADCRUMB;

	return {
		itemListElement: [{ name, item: `/${clusterId}`, position: 1 }],
		numberOfItems: 1,
	};
};

export const resolveSearchResultBreadcrumb = (
	pageBreadcrumb: StoreBreadcrumbList,
	searchProps?: ClusterBreadcrumbProps,
): StoreBreadcrumbList => {
	if ((pageBreadcrumb.itemListElement?.length ?? 0) > 0) return pageBreadcrumb;
	return fromClusterSearchProps(searchProps);
};
