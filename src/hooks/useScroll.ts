import { useEffect, useState } from 'react';

const DEFAULT_SCROLL_THRESHOLD_PX = 120;
/** Só desliga o micro header no topo; evita flicker quando o header encolhe e o scrollY cai. */
const MICRO_HEADER_HIDE_SCROLL_Y_PX = 0;

/** Micro header ativo quando scrollY >= threshold (paridade com Deco MicroHeaderSetup). */
export function useScroll(scrollThresholdPx: number = DEFAULT_SCROLL_THRESHOLD_PX) {
	const [showMicroHeader, setShowMicroHeader] = useState(false);

	useEffect(() => {
		let rafId = 0;

		const syncMicroHeader = () => {
			const scrollY = window.scrollY;
			setShowMicroHeader((prev) => {
				const showMicro = prev ? scrollY > MICRO_HEADER_HIDE_SCROLL_Y_PX : scrollY >= scrollThresholdPx;
				return prev === showMicro ? prev : showMicro;
			});
		};

		const onScroll = () => {
			if (rafId) cancelAnimationFrame(rafId);
			rafId = requestAnimationFrame(() => {
				rafId = 0;
				syncMicroHeader();
			});
		};

		syncMicroHeader();
		window.addEventListener('scroll', onScroll, { passive: true });

		return () => {
			window.removeEventListener('scroll', onScroll);
			if (rafId) cancelAnimationFrame(rafId);
		};
	}, [scrollThresholdPx]);

	return { showMicroHeader };
}
