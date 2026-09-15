import Head from 'next/head';

import { resourceOrigin } from './resolve-slides';
import type { ResolvedSlide } from './resolve-slides';

interface BannerSliderLcpHintsProps {
	slide: ResolvedSlide;
}

export const BannerSliderLcpHints = ({ slide }: BannerSliderLcpHintsProps) => {
	const origins = [resourceOrigin(slide.mobile), resourceOrigin(slide.desktop)].filter(
		(origin, idx, list): origin is string => Boolean(origin) && list.indexOf(origin) === idx,
	);

	return (
		<Head>
			{origins.map((origin) => (
				<link key={origin} rel="preconnect" href={origin} crossOrigin="" />
			))}
			<link rel="preload" as="image" href={slide.mobile} media="(max-width: 767px)" fetchPriority="high" />
			<link rel="preload" as="image" href={slide.desktop} media="(min-width: 768px)" fetchPriority="high" />
		</Head>
	);
};
