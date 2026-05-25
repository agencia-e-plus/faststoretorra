import { useEffect } from 'react';

export interface Props {
	rootId: string;
	scroll?: 'smooth' | 'auto';
	interval?: number;
	infinite?: boolean;
	oneByOne?: boolean;
	goToCallback?: (goTo: (index: number) => void) => void;
	/** When set, each dot maps to a "page" of this many slides (mosaic). */
	dotPageStride?: number;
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

// as any are ok in typeguard functions
const isHTMLElement = (x: Element): x is HTMLElement =>
	// deno-lint-ignore no-explicit-any
	typeof (x as any).offsetLeft === 'number';

const setup = ({ rootId, scroll, interval, infinite, oneByOne, goToCallback, dotPageStride }: Props) => {
	const root = document.getElementById(rootId);
	const slider = root?.querySelector(`[${ATTRIBUTES['data-slider']}]`);
	const items = root?.querySelectorAll(`[${ATTRIBUTES['data-slider-item']}]`);
	const prev = root?.querySelector(`[${ATTRIBUTES['data-slide="prev"']}]`);
	const next = root?.querySelector(`[${ATTRIBUTES['data-slide="next"']}]`);
	const dots = root?.querySelectorAll(`[${ATTRIBUTES['data-dot']}]`);
	const step = root?.querySelector(`[data-step]`);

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

		if (onFirstPage) {
			prev?.setAttribute('disabled', '');
			prev?.setAttribute('data-disabled', '');
		} else {
			prev?.removeAttribute('disabled');
			prev?.removeAttribute('data-disabled');
		}
		if (onLastPage) {
			next?.setAttribute('disabled', '');
			next?.setAttribute('data-disabled', '');
		} else {
			next?.removeAttribute('disabled');
			next?.removeAttribute('data-disabled');
		}
	};

	const goToItem = (index: number) => {
		const item = items.item(index);

		if (step) step.textContent = String(index + 1);

		if (!isHTMLElement(item)) {
			console.warn(`Element at index ${index} is not an html element. Skipping carousel`);

			return;
		}

		currentIndex = index;
		items.forEach((element) => element.removeAttribute('data-active'));
		item.setAttribute('data-active', '');

		if (pagedDots) syncPagedDotActive(index);
		syncPagedArrowDisabled(index);

		if (oneByOne) {
			if (currentIndex === 0) {
				prev?.setAttribute('disabled', '');
				prev?.setAttribute('data-disabled', '');
			} else {
				prev?.removeAttribute('disabled');
				prev?.removeAttribute('data-disabled');
			}

			if (currentIndex === items.length - 1) {
				next?.setAttribute('disabled', '');
				next?.setAttribute('data-disabled', '');
			} else {
				next?.removeAttribute('disabled');
				next?.removeAttribute('data-disabled');
			}
		}

		const sliderEl = slider as HTMLElement;
		const targetLeft =
			sliderEl.scrollLeft + item.getBoundingClientRect().left - sliderEl.getBoundingClientRect().left;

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
					const dot = dots?.item(index);
					if (item.isIntersecting) {
						dot?.setAttribute('data-active', '');
					} else {
						dot?.removeAttribute('data-active');
					}
				} else if (item.isIntersecting) {
					syncPagedDotActive(index);
				}

				/* Com dotPageStride, prev/next usam páginas fixas; desabilitar pelo 1º/último slide quebra o meio do carrossel. */
				if (!infinite && !pagedDots) {
					if (index === 0) {
						if (item.isIntersecting) {
							prev?.setAttribute('disabled', '');
							prev?.setAttribute('data-disabled', '');
						} else {
							prev?.removeAttribute('disabled');
							prev?.removeAttribute('data-disabled');
						}
					}
					if (index === items.length - 1) {
						if (item.isIntersecting) {
							next?.setAttribute('disabled', '');
							next?.setAttribute('data-disabled', '');
						} else {
							next?.removeAttribute('disabled');
							next?.removeAttribute('data-disabled');
						}
					}
				}
			});
		},
		{ threshold: THRESHOLD, root: slider },
	);

	if (!oneByOne) items.forEach((item) => observer.observe(item));

	const dotHandlers: Array<() => void> = [];
	for (let it = 0; it < (dots?.length ?? 0); it++) {
		const handler = () => {
			const target = pagedDots
				? Math.min(it * (dotPageStride as number), items.length - 1)
				: Math.min(it, items.length - 1);
			goToItem(target);
		};
		dotHandlers.push(handler);
		dots?.item(it).addEventListener('click', handler);
	}

	prev?.addEventListener('click', onClickPrev);
	next?.addEventListener('click', onClickNext);
	goToItem(0);

	const timeout = interval && setInterval(onClickNext, interval);

	if (goToCallback) goToCallback(goToItem);

	// Unregister callbacks
	return () => {
		for (let it = 0; it < (dots?.length ?? 0); it++) {
			const h = dotHandlers[it];
			if (h) dots?.item(it).removeEventListener('click', h);
		}

		prev?.removeEventListener('click', onClickPrev);
		next?.removeEventListener('click', onClickNext);

		observer.disconnect();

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
}: Props) => {
	useEffect(
		() => setup({ rootId, scroll, interval, infinite, oneByOne, goToCallback, dotPageStride }),
		[rootId, scroll, interval, infinite, oneByOne, goToCallback, dotPageStride],
	);

	return <div className="hidden" data-slider-controller-js={rootId} />;
};
