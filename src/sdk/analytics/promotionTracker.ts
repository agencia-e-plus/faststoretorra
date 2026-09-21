import { sendSelectPromotionEvent, sendViewPromotionEvent } from './events';
import { promotionKey, resolvePromotion, type ResolvedPromotion } from './promotion';
import { onceInScope } from './scope';

/**
 * Rastreamento global de promoções a partir dos atributos `data-ga-*` que as seções de
 * banner já renderizam (BannerSlider, BannerMosaic, BannerRow, BannerShelf, CategoryList,
 * ImageGallery, LinkTree, …). Um único IntersectionObserver + um listener de clique:
 * nenhuma seção precisa instrumentar nada — basta preencher o `gaEvent` no CMS.
 *
 * - `view_promotion`: ≥50% do banner visível (respeita o clip do carrossel), aba visível,
 *   uma vez por criativo por página.
 * - `select_promotion`: clique no banner (capture phase, antes da navegação SPA).
 */

const SELECTOR = '[data-ga-promotion-name],[data-ga-promotion-id]';
const VIEW_THRESHOLD = 0.5;

const globalScope = globalThis as typeof globalThis & { __torraPromotionTracker?: boolean };

function readPromotion(element: Element): { resolved: ResolvedPromotion; key: string } | null {
	const resolved = resolvePromotion(
		{
			eventType: element.getAttribute('data-ga-event-type'),
			promotionID: element.getAttribute('data-ga-promotion-id'),
			promotionName: element.getAttribute('data-ga-promotion-name'),
			creativeName: element.getAttribute('data-ga-creative-name'),
			creativeSlot: element.getAttribute('data-ga-creative-slot'),
			locationID: element.getAttribute('data-ga-location-id'),
		},
		{
			creativeName:
				element.getAttribute('aria-label') ??
				element.querySelector('img[alt]')?.getAttribute('alt') ??
				undefined,
		},
	);

	if (!resolved) return null;

	return { resolved, key: promotionKey(resolved.promotion, element.getAttribute('href')) };
}

/** Agenda a instalação para depois da hidratação (idle), sem competir com o LCP. */
export function installPromotionTracking() {
	if (typeof window === 'undefined' || globalScope.__torraPromotionTracker) return;
	if (typeof IntersectionObserver === 'undefined' || typeof MutationObserver === 'undefined') return;
	globalScope.__torraPromotionTracker = true;

	const start = () => {
		if (typeof window.requestIdleCallback === 'function')
			window.requestIdleCallback(startTracking, { timeout: 2000 });
		else window.setTimeout(startTracking, 1000);
	};

	if (document.readyState === 'complete') start();
	else window.addEventListener('load', start, { once: true });
}

function startTracking() {
	const observed = new WeakSet<Element>();

	const intersection = new IntersectionObserver(
		(entries) => {
			if (document.visibilityState !== 'visible') return;

			for (const entry of entries) {
				if (!entry.isIntersecting || entry.intersectionRatio < VIEW_THRESHOLD || !entry.target.isConnected)
					continue;

				const promotion = readPromotion(entry.target);
				if (!promotion?.resolved.trackView) continue;
				if (!onceInScope(`view_promotion|${promotion.key}`)) continue;

				sendViewPromotionEvent(promotion.resolved.promotion);
			}
		},
		{ threshold: [VIEW_THRESHOLD] },
	);

	const scan = () => {
		document.querySelectorAll(SELECTOR).forEach((element) => {
			if (observed.has(element)) return;
			observed.add(element);
			intersection.observe(element);
		});
	};

	let scheduled = false;
	const scheduleScan = () => {
		if (scheduled) return;
		scheduled = true;
		window.setTimeout(() => {
			scheduled = false;
			scan();
		}, 300);
	};

	new MutationObserver(scheduleScan).observe(document.body, { childList: true, subtree: true });

	// Elementos que já estavam na tela quando o scroll de volta acontece re-entram no
	// observer; os de páginas anteriores continuam deduplicados pelo escopo.
	document.addEventListener(
		'visibilitychange',
		() => {
			if (document.visibilityState !== 'visible') return;
			document.querySelectorAll(SELECTOR).forEach((element) => {
				intersection.unobserve(element);
				intersection.observe(element);
			});
		},
		{ passive: true },
	);

	document.addEventListener(
		'click',
		(event) => {
			const target = event.target instanceof Element ? event.target.closest(SELECTOR) : null;
			if (!target) return;

			const promotion = readPromotion(target);
			if (!promotion?.resolved.trackClick) return;

			sendSelectPromotionEvent(promotion.resolved.promotion);
		},
		{ capture: true, passive: true },
	);

	scan();
}
