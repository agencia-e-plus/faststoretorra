import type { ProductSummary_ProductFragment } from '@faststore/core/@generated/graphql';

export type ProductShelfMatcherType = 'category' | 'cluster' | 'product';

export interface ProductShelfMatcher {
	label: string;
	matcherType: ProductShelfMatcherType;
	id: number;
}

export interface ProductShelfDateRange {
	start?: string;
	end?: string;
}

export interface ProductShelfSeal {
	label?: string;
	/** URL da imagem do selo (substitui o texto). */
	image?: string;
	/** Ex.: 32x32 */
	size?: string;
	bgColor?: string;
	bgTransparent?: boolean;
	color?: string;
	position?: 'top-left' | 'bottom-left' | 'bottom-right';
	showInShelf?: boolean;
	showInPDP?: boolean;
	urlMatcher?: string;
	matchers: ProductShelfMatcher[];
	dateMatcher?: ProductShelfDateRange;
}

export interface ProductShelfTimerLayout {
	bgColor?: string;
	textColor?: string;
}

export interface ProductShelfTimer {
	start?: string;
	end: string;
	layout?: ProductShelfTimerLayout;
	showInShelf?: boolean;
	showInPDP?: boolean;
	urlMatcher?: string;
	matchers: ProductShelfMatcher[];
}

export interface ProductShelfButtonColors {
	backgroundColor?: string;
	hoverBackgroundColor?: string;
}

export function matchCanonical(matcher: string, canonical: string) {
	const canonicalWithoutHost = canonical.replace(/^https?:\/\/[^/]+/, '');
	return new RegExp(`^${matcher}`).test(canonicalWithoutHost);
}

function matchDateRange(range?: ProductShelfDateRange): boolean {
	if (!range?.start && !range?.end) return true;
	const now = Date.now();
	if (range.start && now < new Date(range.start).getTime()) return false;
	if (range.end && now > new Date(range.end).getTime()) return false;
	return true;
}

function matchUrl(urlMatcher?: string): boolean {
	if (!urlMatcher) return true;
	if (typeof window === 'undefined') return true;
	return matchCanonical(urlMatcher, window.location.pathname);
}

function matchersApplyToProduct(matchers: ProductShelfMatcher[], product: ProductSummary_ProductFragment): boolean {
	return matchers.some(({ matcherType, id }) => {
		if (matcherType === 'product') {
			return String(id) === product.isVariantOf.productGroupID;
		}
		return product.additionalProperty.some((ap) => ap.name === matcherType && String(ap.propertyID) === String(id));
	});
}

export function filterSealsForShelfProduct(
	seals: ProductShelfSeal[] | undefined,
	product: ProductSummary_ProductFragment,
): ProductShelfSeal[] {
	if (!seals?.length) return [];
	return seals
		.filter((seal) => matchDateRange(seal.dateMatcher))
		.filter((seal) => matchUrl(seal.urlMatcher))
		.filter((seal) => matchersApplyToProduct(seal.matchers, product))
		.map((seal) => ({
			...seal,
			bgColor: seal.bgTransparent ? 'transparent' : seal.bgColor,
		}))
		.filter((seal) => seal.showInShelf !== false);
}

export function filterTimersForShelfProduct(
	timers: ProductShelfTimer[] | undefined,
	product: ProductSummary_ProductFragment,
): ProductShelfTimer[] {
	if (!timers?.length) return [];
	return timers
		.filter((t) => matchUrl(t.urlMatcher))
		.filter((t) => matchersApplyToProduct(t.matchers, product))
		.filter((t) => t.showInShelf !== false);
}

export function getShelfProductPricing(product: ProductSummary_ProductFragment) {
	const { offers: offersList = [] } = product.offers;
	if (offersList.length === 0) return { listPrice: 0, price: 0 };
	const found = offersList.find((offer) => offer.availability === 'https://schema.org/InStock') ?? offersList[0];
	return { listPrice: found.listPrice, price: found.price };
}

export function shelfDiscountPercent(listPrice: number, price: number): number {
	if (!listPrice || !price || listPrice <= price) return 0;
	return Math.round(((listPrice - price) / listPrice) * 100);
}

export function isShelfProductAvailable(product: ProductSummary_ProductFragment): boolean {
	return product.offers.offers.some((o) => o.availability === 'https://schema.org/InStock' || (o.quantity ?? 0) > 0);
}
