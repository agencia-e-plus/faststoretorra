import { useId } from 'react';
import { Banner, BannerProps } from '../../../ui/Banner';
import { Slider, PrevButton, NextButton, SliderItem } from '../../../ui/slider';
import { SliderJS } from '../../../ui/slider/SliderJS';

import { Icon } from '../../../ui/Icon';
import { useDevice } from '../../../../hooks/useDevice';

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

export const AlertCarousel = ({ carouselInterval = 5, mobile, desktop }: AlertCarouselProps) => {
	const { isMobile } = useDevice();
	const id = useId();

	const { items = [], width, height } = isMobile ? mobile : desktop;

	const showArrows = items.length > 1;

	return (
		<div id={id} className="mx-auto flex justify-center lg:justify-between">
			<div className="relative flex w-full max-w-3xl gap-4">
				{/* ArrowLeft */}
				{showArrows && (
					<PrevButton className="data-disabled:opacity-50">
						<Icon id="ArrowLeft" width={8} height={17} className="text-white" />
					</PrevButton>
				)}

				{/* Slider */}
				<Slider className="flex snap-x snap-mandatory gap-6 overflow-x-auto">
					{items.map(({ image, link }, index) => (
						<SliderItem
							key={link?.url ?? index}
							index={index}
							className="w-full shrink-0 snap-start items-center justify-center"
						>
							<Banner image={{ ...image, width, height }} link={link} />
						</SliderItem>
					))}
				</Slider>

				{/* ArrowRight */}
				{showArrows && (
					<NextButton className="data-disabled:opacity-50">
						<Icon id="ArrowRight" width={8} height={17} className="text-white" />
					</NextButton>
				)}
			</div>

			{/* Slider */}
			<SliderJS rootId={id} interval={carouselInterval * 1e3} />
		</div>
	);
};

// Reconstrói o schema do Banner para remover as propriedades de width e height
