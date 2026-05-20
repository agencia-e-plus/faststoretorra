import { useEffect, useId, useState } from 'react';

import { useMatching } from '../../../hooks/useMatching';
import { BannerSliderSlideItem } from '../banner-slider/BannerSliderSlideItem';
import type { BannerSliderSlide } from '../banner-slider/banner-slider.types';
import { resolveSlides } from '../banner-slider/resolve-slides';
import { Section } from '../../ui/Section';
import { Icon } from '../../ui/Icon';
import { NextButton, PrevButton, Slider } from '../../ui/slider';
import { SliderJS } from '../../ui/slider/SliderJS';
import type { CampaignCarouselPLPGroup, CampaignCarouselPLPProps } from './campaign-carousel-plp.types';

const EMPTY_GROUPS: CampaignCarouselPLPGroup[] = [];
const EMPTY_SLIDES: BannerSliderSlide[] = [];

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

const CampaignCarouselPLPControls = () => (
	<>
		<div className="absolute top-[calc(50%-16px)] left-5 hidden lg:block xl:left-[calc(50%-610px)]">
			<PrevButton className="group cursor-pointer">
				<Icon
					className="text-white transition-all duration-300 group-hover:hidden"
					width={34}
					height={34}
					id="ArrowLeftCircle"
					strokeWidth={3}
				/>
				<Icon
					className="hidden text-white transition-all duration-300 group-hover:block"
					width={34}
					height={34}
					id="ArrowLeftCircleBg"
					strokeWidth={3}
				/>
			</PrevButton>
		</div>
		<div className="absolute top-[calc(50%-16px)] right-5 hidden lg:block xl:right-[calc(50%-610px)]">
			<NextButton className="group cursor-pointer">
				<Icon
					className="text-white transition-all duration-300 group-hover:hidden"
					width={34}
					height={34}
					id="ArrowRightCircle"
					strokeWidth={3}
				/>
				<Icon
					className="hidden text-white transition-all duration-300 group-hover:block"
					width={34}
					height={34}
					id="ArrowRightCircleBg"
					strokeWidth={3}
				/>
			</NextButton>
		</div>
	</>
);

const CampaignCarouselPLPDots = ({ length }: { length: number }) => (
	<ul className="carousel absolute bottom-2 left-1/2 flex -translate-x-1/2 justify-center">
		{Array.from({ length }).map((_, index) => (
			<li key={index} className="carousel-item p-1">
				<button
					type="button"
					data-dot={index}
					aria-label={`Ir para o slide ${index + 1}`}
					className="focus:outline-none data-active:[&>div]:w-12"
				>
					<div className="h-[4.87px] w-4 rounded bg-white transition-all duration-400 ease-in-out" />
				</button>
			</li>
		))}
	</ul>
);

export type { CampaignCarouselPLPProps, CampaignCarouselPLPGroup } from './campaign-carousel-plp.types';
export type { BannerSliderDimensionMode } from '../banner-slider/banner-slider-dimension-presets';

export const CampaignCarouselPLP = (props: CampaignCarouselPLPProps) => {
	const { sectionProps, mode, groups: groupsProp } = props;
	const hasPlpFilter = usePlpQueryHasFilter();
	const groupsStable = groupsProp ?? EMPTY_GROUPS;
	const matchedGroups = useMatching(groupsStable);
	const [firstGroup] = matchedGroups;
	const slidesSource = firstGroup?.images;
	const slidesForMatching = slidesSource ?? EMPTY_SLIDES;
	const matchedSlides = useMatching(slidesForMatching);

	const sliderId = `torra-campaign-plp-${useId().replace(/:/g, '')}`;
	const preload = firstGroup?.preload ?? false;
	const intervalSec = firstGroup?.interval ?? 5;

	const images = resolveSlides(mode, matchedSlides, preload);

	if (hasPlpFilter || !firstGroup || images.length === 0) {
		return null;
	}

	const shouldRenderControls = images.length > 1;
	const shouldRenderDots = images.length > 1;
	const intervalMs = intervalSec > 0 ? intervalSec * 1000 : undefined;

	return (
		<Section {...sectionProps}>
			<div
				id={sliderId}
				className="relative grid grid-cols-[48px_1fr_48px] grid-rows-[1fr_48px_1fr_64px] sm:grid-cols-[120px_1fr_120px]"
			>
				<Slider className="carousel carousel-center col-span-full row-span-full w-full">
					{images.map((image, idx) => (
						<BannerSliderSlideItem
							key={`${image.desktop}-${image.mobile}-${idx}`}
							image={image}
							idx={idx}
						/>
					))}
				</Slider>

				{shouldRenderControls ? <CampaignCarouselPLPControls /> : null}
				{shouldRenderDots ? <CampaignCarouselPLPDots length={images.length} /> : null}

				<SliderJS rootId={sliderId} interval={intervalMs} infinite={false} />
			</div>
		</Section>
	);
};
