import { VtexIntelligentSearchHttpClient } from '../../../http-clients/vtex/intelligentSearch';
import type { IntelligentSearchFacetsResult } from './types';

export const readProductClusterName = (result: Pick<IntelligentSearchFacetsResult, 'breadcrumb'>): string | null => {
	const crumb = result.breadcrumb;
	if (!crumb) return null;

	const name = Array.isArray(crumb) ? crumb[0]?.name : crumb.name;
	const trimmed = name?.trim();
	return trimmed ? trimmed : null;
};

export const fetchProductClusterName = async (clusterId: string): Promise<string | null> => {
	const id = clusterId.trim();
	if (!id) return null;

	try {
		const client = new VtexIntelligentSearchHttpClient();
		const result = await client.getFacets({
			count: 1,
			selectedFacets: [{ key: 'productClusterIds', value: id }],
		});
		return readProductClusterName(result);
	} catch {
		return null;
	}
};
