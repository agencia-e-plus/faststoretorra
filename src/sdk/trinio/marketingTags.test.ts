import { describe, expect, test } from 'bun:test';

import { getUtmChanges } from './marketingTags';

describe('getUtmChanges', () => {
	test('copies session UTMs that differ from the orderForm, mapping utmiPage to utmipage', () => {
		expect(
			getUtmChanges(
				{ utmSource: 'google', utmMedium: 'cpc', utmCampaign: null, marketingTags: ['purchaseDesk'] },
				{ utmSource: 'meta', utmMedium: 'cpc', utmCampaign: 'black-friday', utmiPage: 'home' },
			),
		).toEqual({ utmSource: 'meta', utmCampaign: 'black-friday', utmipage: 'home' });
	});

	test('never clears orderForm UTMs with empty session values', () => {
		expect(getUtmChanges({ utmSource: 'google' }, { utmSource: '', utmMedium: null })).toEqual({});
		expect(getUtmChanges(null, undefined)).toEqual({});
	});
});
