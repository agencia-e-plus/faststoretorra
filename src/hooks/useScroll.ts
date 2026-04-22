import { useEffect, useLayoutEffect, useRef, useState } from 'react';

const DEFAULT_SCROLL_THRESHOLD_PX = 120;

/**
 * Micro header: ativo quando o scroll passa do limite e o usuário rola para baixo;
 * volta ao header normal ao rolar para cima (em qualquer posição) ou quando está acima do limite.
 */
export function useScroll(scrollThresholdPx: number = DEFAULT_SCROLL_THRESHOLD_PX) {
	const [showMicroHeader, setShowMicroHeader] = useState(false);
	const lastScrollYRef = useRef(0);

	useLayoutEffect(() => {
		lastScrollYRef.current = window.scrollY;
	}, [showMicroHeader]);

	useEffect(() => {
		let rafId = 0;

		const syncMicroHeader = () => {
			const scrollY = window.scrollY;
			const delta = scrollY - lastScrollYRef.current;

			let next: boolean | null = null;
			if (scrollY <= scrollThresholdPx) {
				next = false;
			} else if (delta < 0) {
				next = false;
			} else if (delta > 0) {
				next = true;
			}

			lastScrollYRef.current = scrollY;

			if (next === null) return;

			const showMicro = next;
			setShowMicroHeader((prev) => (prev === showMicro ? prev : showMicro));
		};

		const onScroll = () => {
			if (rafId) cancelAnimationFrame(rafId);
			rafId = requestAnimationFrame(() => {
				rafId = 0;
				syncMicroHeader();
			});
		};

		lastScrollYRef.current = window.scrollY;
		setShowMicroHeader(window.scrollY > scrollThresholdPx);

		window.addEventListener('scroll', onScroll, { passive: true });

		return () => {
			window.removeEventListener('scroll', onScroll);
			if (rafId) cancelAnimationFrame(rafId);
		};
	}, [scrollThresholdPx]);

	return { showMicroHeader };
}
