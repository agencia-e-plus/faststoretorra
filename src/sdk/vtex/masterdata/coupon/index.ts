import { VtexMasterDataHttpClient } from '../../../../http-clients/vtex/masterdata';
import { mdWhereEquals } from '../utils';

import type { CouponDocument } from './types';

export type { CouponDocument } from './types';

const COUPON_ENTITY = 'CO';

export async function masterdataCouponExists(name: string): Promise<boolean> {
	const trimmed = name.trim();

	if (!trimmed) {
		return false;
	}

	const masterData = new VtexMasterDataHttpClient();
	const params = new URLSearchParams({
		_fields: 'name',
		_where: mdWhereEquals('name', trimmed),
	});

	const docs = await masterData.fetch<CouponDocument[]>(COUPON_ENTITY, `/search?${params.toString()}`);

	return Array.isArray(docs) && docs.length > 0;
}
