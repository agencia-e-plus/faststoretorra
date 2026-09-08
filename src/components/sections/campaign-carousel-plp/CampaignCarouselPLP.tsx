import { useEffect, useId, useState } from 'react';

import { useMatcherContext } from '../../../hooks/useMatching';
import { filterMatching } from '../../../sdk/matcher';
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
	<div className="pointer-events-none absolute inset-x-0 top-1/2 hidden -translate-y-1/2 lg:block">
		<div className="mx-auto flex w-full max-w-7xl items-center justify-between px-5">
			<PrevButton className="group pointer-events-auto cursor-pointer">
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
			<NextButton className="group pointer-events-auto cursor-pointer">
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
	</div>
);

const CampaignCarouselPLPDots = ({ length }: { length: number }) => (
	<ul className="absolute bottom-2 left-1/2 flex -translate-x-1/2 justify-center">
		{Array.from({ length }).map((_, index) => (
			<li key={index} className="inline-flex p-1">
				<button
					type="button"
					data-dot={index}
					aria-label={`Ir para o slide ${index + 1}`}
					className="focus:outline-none data-active:[&>div]:w-12"
				>
					<div className="h-1 w-4 rounded bg-white transition-all duration-400 ease-in-out" />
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
	const matcherContext = useMatcherContext();
	const matchedGroups = filterMatching(groupsStable, matcherContext);
	// A broader group (e.g. `/feminino`) can match the same URL as a more specific
	// one (`/feminino/blusas`) and can have every slide filtered out by its own
	// date windows. Taking only the first match would then render nothing, so skip
	// matched groups with no visible slide and use the first one that has content.
	const activeGroup = matchedGroups.find(
		(group) => filterMatching(group.images ?? EMPTY_SLIDES, matcherContext).length > 0,
	);
	const matchedSlides = filterMatching(activeGroup?.images ?? EMPTY_SLIDES, matcherContext);

	const sliderId = `torra-campaign-plp-${useId().replace(/:/g, '')}`;
	const preload = activeGroup?.preload ?? false;
	const intervalSec = activeGroup?.interval ?? 5;

	const images = resolveSlides(mode, matchedSlides, preload);

	if (hasPlpFilter || !activeGroup || images.length === 0) {
		return null;
	}

	const shouldRenderControls = images.length > 1;
	const shouldRenderDots = images.length > 1;
	const intervalMs = intervalSec > 0 ? intervalSec * 1000 : undefined;

	return (
		<Section {...sectionProps}>
			<div id={sliderId} className="relative grid grid-cols-3 grid-rows-4 sm:grid-cols-3">
				<Slider className="col-span-full row-span-full flex w-full snap-x snap-mandatory overflow-x-auto">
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
