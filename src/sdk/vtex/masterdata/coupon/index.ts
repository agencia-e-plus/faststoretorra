import { VtexMasterDataHttpClient } from '../../../../http-clients/vtex/masterdata';

import type { CouponDocument } from './types';

export type { CouponDocument } from './types';

const COUPON_ENTITY = 'CO';

export async function findMasterdataCouponNames(): Promise<string[]> {
	const masterData = new VtexMasterDataHttpClient();
	const params = new URLSearchParams({
		_fields: 'name',
	});

	const docs = await masterData.fetch<CouponDocument[]>(COUPON_ENTITY, `/search?${params.toString()}`);

	if (!docs || !Array.isArray(docs)) {
		return [];
	}

	return docs.map((coupon) => coupon.name).filter((name): name is string => Boolean(name));
}
