import { useId } from 'react';

import { Icon } from '../../ui/Icon';
import { RichText } from '../../ui/RichText';
import { NextButton, PrevButton, Slider, SliderItem } from '../../ui/slider';
import { SliderJS } from '../../ui/slider/SliderJS';
import type { PageBlackFridayCategorySlide } from './page-black-friday.types';

interface BlackFridayCategorySliderProps {
	introTitle: string;
	introDescription: string;
	slides: PageBlackFridayCategorySlide[];
	interval?: number;
}

export const BlackFridayCategorySlider = ({
	introTitle,
	introDescription,
	slides,
	interval = 10000,
}: BlackFridayCategorySliderProps) => {
	const rootId = useId().replace(/:/g, '');

	if (!slides.length) {
		return null;
	}

	return (
		<div
			id="category-bkf"
			className="w-full px-8 py-5 md:px-0"
			style={{ backgroundImage: 'linear-gradient(190deg, #3A3A3A 0%, #000000 100%)' }}
		>
			<div className="font-lato mx-auto flex w-full max-w-[1220px] flex-col items-center gap-8 pt-8 pb-3 text-center md:pb-8">
				<RichText content={introTitle} className="text-3xl font-light text-white" />
				<RichText content={introDescription} className="text-sm font-light text-white md:text-lg" />
			</div>

			<div
				id={rootId}
				className="font-lato relative mx-auto flex w-full max-w-[1220px] flex-col items-center pt-3 pb-8 text-center md:pt-8"
			>
				<Slider className="carousel carousel-center col-span-full row-span-full w-full gap-x-[7px]">
					{slides.map((slide, index) => (
						<SliderItem
							key={`${slide.href}-${index}`}
							index={index}
							className="carousel-item group w-[401px] pr-4 lg:pr-0"
						>
							<a id={`sliderId::${index}`} href={slide.href}>
								<picture>
									<source
										srcSet={slide.imageSrc}
										media="(max-width: 768px)"
										width={312}
										height={349}
									/>
									<source
										srcSet={slide.imageSrc}
										media="(min-width: 769px)"
										width={630}
										height={705}
									/>
									<img src={slide.imageSrc} alt={slide.imageAlt} loading="lazy" />
								</picture>
								<RichText
									content={slide.title}
									className="font-lato pt-5 text-left text-xl leading-5 font-extrabold text-white"
								/>
								<RichText
									content={slide.description}
									className="font-lato text-neutral-1 pt-2 text-left text-sm leading-4 text-white"
								/>
							</a>
						</SliderItem>
					))}
				</Slider>

				<div className="absolute top-[calc(50%-16px)] left-[10px]">
					<PrevButton>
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
					<NextButton>
						<Icon
							className="hover:text-neutral-1 text-white transition-all duration-400 ease-in-out"
							width={34}
							height={34}
							id="ArrowRightCircleBg"
							strokeWidth={3}
						/>
					</NextButton>
				</div>

				<SliderJS rootId={rootId} interval={interval} />
			</div>
		</div>
	);
};
