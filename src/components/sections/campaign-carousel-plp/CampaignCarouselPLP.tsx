import { useId } from 'react';

import { useMatcherContext } from '../../../hooks/useMatching';
import { usePlpQueryHasFilter } from '../../../hooks/usePlpQueryHasFilter';
import { filterMatching } from '../../../sdk/matcher';
import { normalizeUrlPattern } from '../../../sdk/matcher/url';
import { BannerSliderSlideItem } from '../banner-slider/BannerSliderSlideItem';
import type { BannerSliderSlide } from '../banner-slider/banner-slider.types';
import { resolveSlides } from '../banner-slider/resolve-slides';
import { dimensionPresets } from '../banner-slider/banner-slider-dimension-presets';
import { Section } from '../../ui/Section';
import { Icon } from '../../ui/Icon';
import { NextButton, PrevButton, Slider } from '../../ui/slider';
import { SliderJS } from '../../ui/slider/SliderJS';
import type { CampaignCarouselPLPGroup, CampaignCarouselPLPProps } from './campaign-carousel-plp.types';

const EMPTY_GROUPS: CampaignCarouselPLPGroup[] = [];
const EMPTY_SLIDES: BannerSliderSlide[] = [];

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
					<div className="h-[4.87px] w-4 rounded bg-white transition-colors duration-400 ease-in-out" />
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
	// Entre grupos que ainda casam (ex.: prefixo `^/casa` + `/casa/infantil$`),
	// preferir o pathname mais específico — evita banner genérico quando o CMS
	// mistura matchAll Deco com variante exata.
	const rankedGroups = [...matchedGroups].sort((a, b) => {
		const score = (group: CampaignCarouselPLPGroup) =>
			(group.matcherConfig?.matchers ?? []).reduce((best, matcher) => {
				if (matcher.matcherType !== 'url' || !matcher.urlRegex) return best;
				try {
					const slice = new RegExp(normalizeUrlPattern(matcher.urlRegex)).exec(
						matcherContext.currentUrl,
					)?.[0];
					return Math.max(best, slice?.length ?? 0);
				} catch {
					return best;
				}
			}, 0);
		return score(b) - score(a);
	});
	// A broader group can match the same URL as a more specific one and have every
	// slide filtered out by its own date windows. Skip empty groups.
	const activeGroup = rankedGroups.find(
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
	const preset = dimensionPresets[mode];

	return (
		<Section {...sectionProps}>
			{/* Reserva a caixa pelo `mode`: sem isso, os slides com `src` adiado caem no
			    width/height mobile do <img> e o carrossel fica com a altura mobile no desktop
			    até o autoplay carregá-los. */}
			<style
				dangerouslySetInnerHTML={{
					__html: `#${sliderId}{aspect-ratio:${preset.mobile.width}/${preset.mobile.height};width:100%}@media (min-width:768px){#${sliderId}{aspect-ratio:${preset.desktop.width}/${preset.desktop.height}}}`,
				}}
			/>
			<div
				id={sliderId}
				className="relative grid grid-cols-[48px_1fr_48px] grid-rows-[1fr_48px_1fr_64px] overflow-hidden sm:grid-cols-[120px_1fr_120px]"
			>
				<Slider className="carousel carousel-center col-span-full row-span-full h-full w-full">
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
