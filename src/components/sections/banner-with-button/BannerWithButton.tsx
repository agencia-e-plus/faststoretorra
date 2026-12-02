import { useId } from 'react';
import { twMerge } from 'tailwind-merge';

import { useDevice } from '../../../hooks/useDevice';
import { useMatching } from '../../../hooks/useMatching';
import { usePlpQueryHasFilter } from '../../../hooks/usePlpQueryHasFilter';
import { type Matchable } from '../../../sdk/matcher';
import { Icon } from '../../ui/Icon';
import { Section, type SectionProps } from '../../ui/Section';
import { NextButton, PrevButton, Slider, SliderItem } from '../../ui/slider';
import { SliderJS } from '../../ui/slider/SliderJS';
import type { BannerSliderSlideGaEvent } from '../banner-slider/banner-slider.types';
import { gaDataAttributes } from '../banner-slider/ga-data-attributes';

export interface BannerWithButtonBanner {
	src: string;
	width: number;
	height: number;
	alt?: string;
	href?: string;
	openInNewTab?: boolean;
	label?: string;
	gaEvent?: BannerSliderSlideGaEvent;
}

export interface BannerWithButtonGroup extends Matchable {
	title?: string;
	banners: BannerWithButtonBanner[];
}

export interface BannerWithButtonProps {
	sectionProps: SectionProps;
	groups?: BannerWithButtonGroup[];
	interval?: number;
}

export const BannerWithButton = ({ sectionProps, groups = [], interval }: BannerWithButtonProps) => {
	const reactId = useId().replace(/:/g, '');
	const rootId = `torra-banner-with-button-${reactId}`;
	const { isMobile } = useDevice();
	const hasPlpFilter = usePlpQueryHasFilter();
	const [group] = useMatching(groups);

	if (hasPlpFilter || !group || !group.banners?.length) return null;

	const { title, banners } = group;
	const overflow = isMobile ? banners.length > 2 : banners.length > 4;
	const intervalMs = interval && interval > 0 ? interval * 1000 : undefined;

	return (
		<Section {...sectionProps}>
			<div id={rootId} className="flex flex-col items-center p-4 lg:p-7">
				{title ? (
					<h2 className="font-lato text-neutral-0 mb-6 text-center text-2xl font-extrabold lg:text-start">
						{title}
					</h2>
				) : null}

				<div className="relative mx-auto flex w-full max-w-[1084px] items-center justify-center pb-2">
					<Slider
						className={twMerge(
							'carousel w-full gap-4 lg:gap-7',
							overflow ? 'justify-start' : 'justify-center',
						)}
					>
						{banners.map((banner, index) => {
							const slideId = `${rootId}-${index}`;
							const gaAttrs = gaDataAttributes(banner.gaEvent);
							return (
								<SliderItem
									key={`${banner.src}-${index}`}
									index={index}
									className="carousel-item w-[45%] flex-shrink-0 sm:w-[31%] lg:w-[23%]"
								>
									<div className="group flex w-full flex-col items-center gap-4">
										<a
											id={slideId}
											href={banner.href}
											target={banner.openInNewTab ? '_blank' : undefined}
											rel={banner.openInNewTab ? 'noopener noreferrer' : undefined}
											aria-label={banner.alt}
											className="group relative flex items-center justify-center overflow-hidden brightness-90 transition-all duration-300 ease-in-out hover:brightness-100"
											{...gaAttrs}
										>
											<img
												src={banner.src}
												alt={banner.alt}
												width={banner.width}
												height={banner.height}
												className="w-full transition-all duration-[400ms] ease-in-out group-hover:scale-[105%]"
												loading="lazy"
												decoding="async"
											/>
											<span className="border-neutral-3 font-lato text-neutral-0 hover:border-primary-700 hover:bg-primary-700/90 absolute bottom-4 z-10 cursor-pointer border bg-white/90 px-4 py-2 text-center leading-none font-bold whitespace-nowrap transition-all duration-[400ms] ease-in-out hover:text-white">
												Ver tudo
											</span>
										</a>
										{banner.label ? (
											<span className="font-lato text-neutral-0 w-full text-center text-base font-bold lg:text-lg">
												{banner.label}
											</span>
										) : null}
									</div>
								</SliderItem>
							);
						})}
					</Slider>

					{overflow ? (
						<>
							<div className="invisible absolute left-0 flex items-center justify-center lg:visible">
								<PrevButton aria-label="Anterior" className="cursor-pointer bg-transparent p-0">
									<Icon id="ArrowLeftCircleBg" width={34} height={34} />
								</PrevButton>
							</div>
							<div className="invisible absolute right-0 flex items-center justify-center lg:visible">
								<NextButton aria-label="Próximo" className="cursor-pointer bg-transparent p-0">
									<Icon id="ArrowRightCircleBg" width={34} height={34} />
								</NextButton>
							</div>
						</>
					) : null}
				</div>

				<SliderJS rootId={rootId} interval={intervalMs} />
			</div>
		</Section>
	);
};
