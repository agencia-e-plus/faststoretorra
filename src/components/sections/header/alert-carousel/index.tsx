import { useId } from 'react';
import { Banner, BannerProps, BannerSchema } from '../../../ui/Banner';
import { Slider, PrevButton, NextButton, SliderItem } from '../../../ui/slider';
import { SliderJS } from '../../../ui/slider/SliderJS';

import { produce } from 'immer';
import { Icon } from '../../../ui/Icon';
import { useDevice } from '../../../../hooks/useDevice';

interface BannersConfig {
	/** @title Largura */
	width: number;
	/** @title Altura */
	height: number;
	/** @title Banners */
	items?: BannerProps[];
}

/** @title Alertas */
export interface AlertCarouselProps {
	carouselInterval?: number;
	/** @title Configuração de banners - Mobile */
	mobile: BannersConfig;
	/** @title Configuração de banners - Desktop */
	desktop: BannersConfig;
}

export const AlertCarousel = ({ carouselInterval = 5, mobile, desktop }: AlertCarouselProps) => {
	const { isMobile } = useDevice();
	const id = useId();

	const { items = [], width, height } = isMobile ? mobile : desktop;

	const showArrows = items.length > 1;

	return (
		<div id={id} className="mx-auto flex justify-center lg:justify-between">
			<div className="relative flex w-full max-w-[737px] gap-4">
				{/* ArrowLeft */}
				{showArrows && (
					<PrevButton className="data-disabled:opacity-50">
						<Icon id="ArrowLeft" width={8} height={17} className="text-white" />
					</PrevButton>
				)}

				{/* Slider */}
				<Slider className="carousel carousel-center gap-6">
					{items.map(({ image, link }, index) => (
						<SliderItem
							key={link?.url ?? index}
							index={index}
							className="carousel-item w-full items-center justify-center"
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
const alertCarouselBannerItemSchema = produce(BannerSchema, (draft) => {
	delete draft.properties.image?.properties?.width;
	delete draft.properties.image?.properties?.height;
});

export const AlertCarouselSchema: SchemaObject<AlertCarouselProps> = {
	title: 'Alertas',
	type: 'object',
	properties: {
		mobile: {
			type: 'object',
			title: 'Configuração de banners - Mobile',
			properties: {
				width: {
					type: 'number',
					title: 'Largura',
				},
				height: {
					type: 'number',
					title: 'Altura',
				},
				items: {
					type: 'array',
					title: 'Banners',
					items: alertCarouselBannerItemSchema,
				},
			},
		},
		desktop: {
			type: 'object',
			title: 'Configuração de banners - Desktop',
			properties: {
				width: {
					type: 'number',
					title: 'Largura',
				},
				height: {
					type: 'number',
					title: 'Altura',
				},
				items: {
					type: 'array',
					title: 'Banners',
					items: alertCarouselBannerItemSchema,
				},
			},
		},
	},
};
