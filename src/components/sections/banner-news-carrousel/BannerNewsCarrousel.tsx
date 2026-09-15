import { useEffect, useId, useState } from 'react';

import { useDevice } from '../../../hooks/useDevice';
import { useMatching } from '../../../hooks/useMatching';
import { Icon } from '../../ui/Icon';
import { Section } from '../../ui/Section';
import { Dot, NextButton, PrevButton, Slider } from '../../ui/slider';
import { SliderJS } from '../../ui/slider/SliderJS';
import { BannerNewsCarrouselSlideItem } from './BannerNewsCarrouselSlideItem';
import type { BannerNewsCarrouselBanner, BannerNewsCarrouselProps } from './banner-news-carrousel.types';

const EMPTY_BANNERS: BannerNewsCarrouselBanner[] = [];

/**
 * Na Deco o loader esvaziava os banners quando a URL da PLP tinha `filter.`.
 */
const usePlpQueryHasFilter = (): boolean => {
	const [hasFilter, setHasFilter] = useState(false);

	useEffect(() => {
		const read = () => typeof window !== 'undefined' && window.location.search.includes('filter.');
		setHasFilter(read());
		const onPop = () => setHasFilter(read());
		window.addEventListener('popstate', onPop);
		return () => window.removeEventListener('popstate', onPop);
	}, []);

	return hasFilter;
};

const BannerNewsCarrouselControls = ({ sliderId, length }: { sliderId: string; length: number }) => (
	<>
		<div className="absolute top-[calc(50%-16px)] left-[10px]">
			<PrevButton className="cursor-pointer">
				<Icon
					className="hover:text-neutral-1 text-white transition-all duration-400 ease-in-out"
					width={34}
					height={34}
					id="ArrowLeftCircleBg"
					strokeWidth={3}
				/>
			</PrevButton>
		</div>
		<div className="absolute top-[calc(50%-16px)] right-[10px]">
			<NextButton className="cursor-pointer">
				<Icon
					className="hover:text-neutral-1 text-white transition-all duration-400 ease-in-out"
					width={34}
					height={34}
					id="ArrowRightCircleBg"
					strokeWidth={3}
				/>
			</NextButton>
		</div>
		<div className="absolute -bottom-4 left-1/2 grid w-full -translate-x-1/2 place-items-center">
			<ul className="carousel z-10 flex flex-wrap justify-center gap-2">
				{Array.from({ length }).map((_, index) => (
					<li key={`${sliderId}-dot-${index}`} className="carousel-item">
						<Dot
							index={index}
							className="bg-neutral-3 data-active:bg-primary-700 h-[4.87px] w-4 rounded transition-colors duration-300 data-active:w-12"
						/>
					</li>
				))}
			</ul>
		</div>
	</>
);

export type { BannerNewsCarrouselBanner, BannerNewsCarrouselProps } from './banner-news-carrousel.types';

export const BannerNewsCarrousel = (props: BannerNewsCarrouselProps) => {
	const { sectionProps, title, banners: bannersProp, interval = 0 } = props;
	const hasPlpFilter = usePlpQueryHasFilter();
	const { isMobile } = useDevice();
	const matched = useMatching(bannersProp ?? EMPTY_BANNERS);
	const banners = matched.filter((banner) => (isMobile ? !banner.hiddenMobile : !banner.hiddenDesktop));
	const sliderId = `torra-banner-news-carrousel-${useId().replace(/:/g, '')}`;

	if (hasPlpFilter || banners.length === 0) {
		return null;
	}

	const overflow = isMobile ? banners.length > 1 : banners.length > 3;
	const intervalMs = interval > 0 ? interval * 1000 : undefined;

	return (
		<Section {...sectionProps}>
			<div className="mb-6 lg:mb-14">
				<div className="mx-auto flex max-w-[1222px] flex-col items-center pb-[22px]">
					{title ? (
						<h2 className="font-lato text-neutral-0 max-w-[250px] text-center text-2xl font-extrabold lg:max-w-full lg:text-start">
							{title}
						</h2>
					) : null}
					<div id={sliderId} className="relative mt-6 grid grid-cols-[48px_1fr_48px] px-0">
						<Slider className="carousel carousel-center col-span-full row-span-full w-full gap-x-[7px]">
							{banners.map((banner, index) => (
								<BannerNewsCarrouselSlideItem
									key={`${banner.desktop}-${banner.mobile}-${index}`}
									banner={banner}
									index={index}
									isMobile={isMobile}
								/>
							))}
						</Slider>

						{overflow ? <BannerNewsCarrouselControls sliderId={sliderId} length={banners.length} /> : null}

						<SliderJS rootId={sliderId} interval={intervalMs} />
					</div>
				</div>
			</div>
		</Section>
	);
};
