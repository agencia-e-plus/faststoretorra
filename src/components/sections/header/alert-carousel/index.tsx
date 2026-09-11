import { useId } from 'react';
import { twMerge } from 'tailwind-merge';
import { Banner, BannerProps } from '../../../ui/Banner';
import { Slider, PrevButton, NextButton, SliderItem } from '../../../ui/slider';
import { SliderJS } from '../../../ui/slider/SliderJS';

import { Icon } from '../../../ui/Icon';

interface BannersConfig {
	width: number;
	height: number;
	items?: BannerProps[];
}

export interface AlertCarouselProps {
	carouselInterval?: number;
	mobile: BannersConfig;
	desktop: BannersConfig;
}

const alertImageStyle = { height: '100%', width: 'auto', maxHeight: '100%' } as const;

interface AlertCarouselTrackProps {
	id: string;
	config: BannersConfig;
	intervalMs: number;
	className?: string;
}

const AlertCarouselTrack = ({ id, config, intervalMs, className }: AlertCarouselTrackProps) => {
	const { items = [], width, height } = config;
	const showArrows = items.length > 1;

	return (
		<div id={id} className={twMerge('mx-auto flex h-full justify-center lg:justify-between', className)}>
			<div className="relative flex h-full w-full max-w-[737px] items-center gap-4">
				{showArrows && (
					<PrevButton className="data-disabled:opacity-50">
						<Icon id="ArrowLeft" width={8} height={17} className="text-white" />
					</PrevButton>
				)}

				<Slider className="carousel carousel-center h-full gap-6">
					{items.map(({ image, link }, index) => (
						<SliderItem
							key={link?.url ?? index}
							index={index}
							className="carousel-item h-full w-full items-center justify-center"
						>
							<Banner
								image={{ ...image, width, height, style: alertImageStyle }}
								link={link}
								className="flex h-full items-center"
							/>
						</SliderItem>
					))}
				</Slider>

				{showArrows && (
					<NextButton className="data-disabled:opacity-50">
						<Icon id="ArrowRight" width={8} height={17} className="text-white" />
					</NextButton>
				)}
			</div>

			<SliderJS rootId={id} interval={intervalMs} />
		</div>
	);
};

export const AlertCarousel = ({ carouselInterval = 5, mobile, desktop }: AlertCarouselProps) => {
	const id = useId().replace(/:/g, '');
	const intervalMs = carouselInterval * 1e3;

	return (
		<>
			<AlertCarouselTrack
				id={`${id}-mobile`}
				config={mobile}
				intervalMs={intervalMs}
				className="desktop:hidden"
			/>
			<AlertCarouselTrack
				id={`${id}-desktop`}
				config={desktop}
				intervalMs={intervalMs}
				className="desktop:flex hidden"
			/>
		</>
	);
};
