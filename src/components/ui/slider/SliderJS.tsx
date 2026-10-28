import { useEffect } from 'react';

import { onFirstInteraction } from '../../../sdk/idle/onFirstInteraction';

export interface Props {
	rootId: string;
	scroll?: 'smooth' | 'auto';
	interval?: number;
	infinite?: boolean;
	oneByOne?: boolean;
	goToCallback?: (goTo: (index: number) => void) => void;
	/** When set, each dot maps to a "page" of this many slides (mosaic). */
	dotPageStride?: number;
	/**
	 * Quando `false`, nenhum observer/timer é instalado. Serve para tracks que existem no DOM mas
	 * estão escondidas por CSS (ex.: o alert-carousel renderiza mobile e desktop e o breakpoint
	 * decide qual aparece) — sem isso a track invisível mantém um IntersectionObserver e um
	 * setInterval rodando para sempre sobre uma subárvore `display:none`.
	 */
	enabled?: boolean;
}

const ATTRIBUTES = {
	'data-slider': 'data-slider',
	'data-slider-item': 'data-slider-item',
	'data-slide="prev"': 'data-slide="prev"',
	'data-slide="next"': 'data-slide="next"',
	'data-dot': 'data-dot',
};

// Percentage of the item that has to be inside the container
// for it it be considered as inside the container
const THRESHOLD = 0.6;

const intersectionX = (element: DOMRect, container: DOMRect): number => {
	const delta = container.width / 1_000;

	if (element.right < container.left - delta) {
		return 0.0;
	}

	if (element.left > container.right + delta) {
		return 0.0;
	}

	if (element.left < container.left - delta) {
		return element.right - container.left + delta;
	}

	if (element.right > container.right + delta) {
		return container.right - element.left + delta;
	}

	return element.width;
};

const isHTMLElement = (x: Element): x is HTMLElement => x instanceof HTMLElement;

const setup = ({ rootId, scroll, interval, infinite, oneByOne, goToCallback, dotPageStride }: Props) => {
	const root = document.getElementById(rootId);
	const slider = root?.querySelector(`[${ATTRIBUTES['data-slider']}]`);
	const items = root?.querySelectorAll(`[${ATTRIBUTES['data-slider-item']}]`);
	/* Um mesmo slider pode ter mais de um par de setas (ex.: PDP, com setas nas miniaturas
	 * e na imagem principal). Por isso escutamos todos, e não apenas o primeiro. */
	const prevButtons = Array.from(root?.querySelectorAll(`[${ATTRIBUTES['data-slide="prev"']}]`) ?? []);
	const nextButtons = Array.from(root?.querySelectorAll(`[${ATTRIBUTES['data-slide="next"']}]`) ?? []);
	const dots = root?.querySelectorAll(`[${ATTRIBUTES['data-dot']}]`);
	const step = root?.querySelector(`[data-step]`);

	const setDisabled = (buttons: Element[], disabled: boolean) => {
		buttons.forEach((button) => {
			if (disabled) {
				button.setAttribute('disabled', '');
				button.setAttribute('data-disabled', '');
			} else {
				button.removeAttribute('disabled');
				button.removeAttribute('data-disabled');
			}
		});
	};

	const debug = (data: unknown, id?: string) => {
		if (!id || id === rootId) console.log(`[SliderJS] ${rootId}`, data);
	};

	let currentIndex = 0;

	if (!root || !slider || !items || items.length === 0) {
		console.warn('Missing necessary slider attributes. It will not work as intended. Necessary elements:', {
			root,
			slider,
			items,
			rootId,
		});

		return;
	}

	const getElementsInsideContainer = () => {
		const indices: number[] = [];
		const sliderRect = slider.getBoundingClientRect();

		for (let index = 0; index < items.length; index++) {
			const item = items.item(index);
			const rect = item.getBoundingClientRect();

			const ratio = intersectionX(rect, sliderRect) / rect.width;

			if (ratio > THRESHOLD) {
				indices.push(index);
			}
		}

		return indices;
	};

	const pagedDots = Boolean(dotPageStride && dotPageStride > 0);

	/* Podem existir vários elementos com o mesmo `data-dot` (na PDP, as miniaturas e os
	 * pontinhos abaixo da imagem). Usamos o valor do atributo, não a posição na NodeList. */
	const dotIndexOf = (dot: Element) => Number(dot.getAttribute(ATTRIBUTES['data-dot']));

	const syncDotActive = (slideIndex: number, isActive: boolean) => {
		if (!dots) return;
		for (let d = 0; d < dots.length; d++) {
			const el = dots.item(d);
			if (!el || dotIndexOf(el) !== slideIndex) continue;
			if (isActive) el.setAttribute('data-active', '');
			else el.removeAttribute('data-active');
		}
	};

	const syncPagedDotActive = (slideIndex: number) => {
		if (!pagedDots || !dots || dots.length === 0) return;
		const stride = dotPageStride as number;
		const dotIdx = Math.min(Math.floor(slideIndex / stride), dots.length - 1);
		for (let d = 0; d < dots.length; d++) {
			const el = dots.item(d);
			if (d === dotIdx) el?.setAttribute('data-active', '');
			else el?.removeAttribute('data-active');
		}
	};

	const syncPagedArrowDisabled = (index: number) => {
		if (!pagedDots || !dotPageStride || oneByOne || infinite) return;
		const stride = dotPageStride;
		const lastPageStart = Math.floor((items.length - 1) / stride) * stride;
		const pageIndex = Math.floor(index / stride);
		const onFirstPage = pageIndex <= 0;
		const onLastPage = index >= lastPageStart;

		setDisabled(prevButtons, onFirstPage);
		setDisabled(nextButtons, onLastPage);
	};

	const goToItem = (index: number) => {
		const item = items.item(index);

		if (!isHTMLElement(item)) {
			console.warn(`Element at index ${index} is not an html element. Skipping carousel`);

			return;
		}

		const sliderEl = slider as HTMLElement;
		const targetLeft =
			sliderEl.scrollLeft + item.getBoundingClientRect().left - sliderEl.getBoundingClientRect().left;

		if (step) step.textContent = String(index + 1);

		currentIndex = index;
		items.forEach((element) => element.removeAttribute('data-active'));
		item.setAttribute('data-active', '');

		if (pagedDots) syncPagedDotActive(index);
		syncPagedArrowDisabled(index);

		if (oneByOne) {
			setDisabled(prevButtons, !infinite && currentIndex === 0);
			setDisabled(nextButtons, !infinite && currentIndex === items.length - 1);
		}

		slider.scrollTo({
			top: 0,
			behavior: scroll,
			left: targetLeft,
		});
	};

	const onClickPrev = () => {
		if (oneByOne) {
			if (currentIndex <= 0) {
				if (infinite) return goToItem(items.length - 1);
				return;
			}
			return goToItem(currentIndex - 1);
		}

		if (pagedDots && dotPageStride && dotPageStride > 0) {
			const stride = dotPageStride;
			const lastPageStart = Math.floor((items.length - 1) / stride) * stride;
			const pageIndex = Math.floor(currentIndex / stride);

			if (pageIndex <= 0) {
				if (infinite) goToItem(lastPageStart);
				return;
			}
			goToItem((pageIndex - 1) * stride);
			return;
		}

		const indices = getElementsInsideContainer();
		const itemsPerPage = indices.length;
		if (itemsPerPage === 0) return;

		const isShowingFirst = indices[0] === 0;
		const pageIndex = Math.floor(indices[indices.length - 1] / itemsPerPage);

		goToItem(isShowingFirst ? items.length - 1 : (pageIndex - 1) * itemsPerPage);
	};

	const onClickNext = () => {
		if (oneByOne) {
			if (currentIndex >= items.length - 1) {
				if (infinite) return goToItem(0);
				return;
			}
			return goToItem(currentIndex + 1);
		}

		if (pagedDots && dotPageStride && dotPageStride > 0) {
			const stride = dotPageStride;
			const lastPageStart = Math.floor((items.length - 1) / stride) * stride;
			const pageIndex = Math.floor(currentIndex / stride);
			const nextStart = (pageIndex + 1) * stride;

			if (nextStart > lastPageStart) {
				if (infinite) goToItem(0);
				return;
			}
			goToItem(Math.min(nextStart, items.length - 1));
			return;
		}

		if (currentIndex === items.length - 1 && !infinite) return;

		const indices = getElementsInsideContainer();
		const itemsPerPage = indices.length;
		if (itemsPerPage === 0) return;

		const isShowingLast = indices[indices.length - 1] === items.length - 1;
		const pageIndex = Math.floor(indices[0] / itemsPerPage);

		goToItem(isShowingLast ? 0 : (pageIndex + 1) * itemsPerPage);
	};

	const observer = new IntersectionObserver(
		(elements) => {
			elements.forEach((item) => {
				const index = Number(item.target.getAttribute('data-slider-item')) || 0;

				if (!pagedDots) {
					syncDotActive(index, item.isIntersecting);
				} else if (item.isIntersecting) {
					syncPagedDotActive(index);
				}

				/* Com dotPageStride, prev/next usam páginas fixas; desabilitar pelo 1º/último slide quebra o meio do carrossel. */
				if (!infinite && !pagedDots) {
					if (index === 0) setDisabled(prevButtons, item.isIntersecting);
					if (index === items.length - 1) setDisabled(nextButtons, item.isIntersecting);
				}
			});
		},
		{ threshold: THRESHOLD, root: slider },
	);

	if (!oneByOne) items.forEach((item) => observer.observe(item));

	const dotHandlers: Array<() => void> = [];
	for (let it = 0; it < (dots?.length ?? 0); it++) {
		const dotIndex = dotIndexOf(dots!.item(it)) || 0;
		const handler = () => {
			const target = pagedDots
				? Math.min(dotIndex * (dotPageStride as number), items.length - 1)
				: Math.min(dotIndex, items.length - 1);
			goToItem(target);
		};
		dotHandlers.push(handler);
		dots?.item(it).addEventListener('click', handler);
	}

	prevButtons.forEach((button) => button.addEventListener('click', onClickPrev));
	nextButtons.forEach((button) => button.addEventListener('click', onClickNext));
	goToItem(0);

	/* Autoplay só após a 1ª interação: carrosséis girando acima da dobra mantêm a página
	   "mudando" e inflam o Speed Index. Com reduced-motion o autoplay não roda. */
	let timeout: ReturnType<typeof setInterval> | undefined;
	const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
	const cancelAutoplay =
		interval && !reducedMotion
			? onFirstInteraction(() => {
					timeout = setInterval(onClickNext, interval);
				})
			: undefined;

	if (goToCallback) goToCallback(goToItem);

	// Unregister callbacks
	return () => {
		for (let it = 0; it < (dots?.length ?? 0); it++) {
			const h = dotHandlers[it];
			if (h) dots?.item(it).removeEventListener('click', h);
		}

		prevButtons.forEach((button) => button.removeEventListener('click', onClickPrev));
		nextButtons.forEach((button) => button.removeEventListener('click', onClickNext));

		observer.disconnect();

		cancelAutoplay?.();
		clearInterval(timeout);
	};
};
export const SliderJS = ({
	rootId,
	scroll = 'smooth',
	interval,
	infinite = false,
	oneByOne = false,
	goToCallback,
	dotPageStride,
	enabled = true,
}: Props) => {
	useEffect(() => {
		if (!enabled) return undefined;
		return setup({ rootId, scroll, interval, infinite, oneByOne, goToCallback, dotPageStride });
	}, [rootId, scroll, interval, infinite, oneByOne, goToCallback, dotPageStride, enabled]);

	return <div className="hidden" data-slider-controller-js={rootId} />;
};
