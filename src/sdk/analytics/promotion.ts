import { compact } from './utils';

export type PromotionEventType = 'click' | 'view' | 'both' | 'none';

export interface Promotion {
	promotion_id?: string;
	promotion_name?: string;
	creative_name?: string;
	creative_slot?: string;
	location_id?: string;
}

export interface ResolvedPromotion {
	promotion: Promotion;
	trackView: boolean;
	trackClick: boolean;
}

export interface PromotionAttributes {
	eventType?: string | null;
	promotionID?: string | null;
	promotionName?: string | null;
	creativeName?: string | null;
	creativeSlot?: string | null;
	locationID?: string | null;
}

const clean = (value?: string | null) => {
	const trimmed = value?.trim();
	return trimmed ? trimmed : undefined;
};

/**
 * Promoção GA4 a partir do `gaEvent` do CMS. Só rastreia banners com `promotionName` ou
 * `promotionID` preenchidos — nunca inventa o nome a partir do alt.
 * `eventType` ausente = `both` (default do CMS).
 */
export function resolvePromotion(
	attributes: PromotionAttributes,
	fallback: { creativeName?: string | null } = {},
): ResolvedPromotion | null {
	const promotion_id = clean(attributes.promotionID);
	const promotion_name = clean(attributes.promotionName);
	if (!promotion_id && !promotion_name) return null;

	const eventType = (clean(attributes.eventType) ?? 'both') as PromotionEventType;
	if (eventType === 'none') return null;

	return {
		promotion: compact({
			promotion_id,
			promotion_name,
			creative_name: clean(attributes.creativeName) ?? clean(fallback.creativeName),
			creative_slot: clean(attributes.creativeSlot),
			location_id: clean(attributes.locationID),
		}),
		trackView: eventType === 'view' || eventType === 'both',
		trackClick: eventType === 'click' || eventType === 'both',
	};
}

export const promotionKey = (promotion: Promotion, href?: string | null) =>
	[
		promotion.location_id,
		promotion.promotion_id,
		promotion.promotion_name,
		promotion.creative_name,
		promotion.creative_slot,
		href,
	].join('|');

/** Atributos `data-ga-*` renderizados nos banners (lidos pelo tracker de promoções). */
export function gaDataAttributes(ga?: GAEvent): Record<string, string> {
	if (!ga) return {};

	const out: Record<string, string> = {};
	if (ga.eventType) out['data-ga-event-type'] = ga.eventType;
	if (ga.promotionID) out['data-ga-promotion-id'] = ga.promotionID;
	if (ga.promotionName) out['data-ga-promotion-name'] = ga.promotionName;
	if (ga.locationID) out['data-ga-location-id'] = ga.locationID;
	if (ga.creativeName) out['data-ga-creative-name'] = ga.creativeName;
	if (ga.creativeSlot) out['data-ga-creative-slot'] = ga.creativeSlot;
	return out;
}
