import { useId } from 'react';
import { Banner, BannerSchema } from '../../../ui/Banner';
import type { ImageCmsProps } from '../../../ui/Image';
import { Slider, PrevButton, NextButton, SliderItem } from '../../../ui/slider';
import { SliderJS } from '../../../ui/slider/SliderJS';

import { produce } from 'immer';
import { Icon } from '../../../ui/Icon';
import { useDevice } from '../../../../hooks/useDevice';

// Banner item as configured through the CMS — `width`/`height` are forced
// from the parent `BannersConfig`, so they're intentionally left out here
// even though `Banner`'s own runtime `image` prop accepts them.
/** @title Banner */
interface AlertCarouselBannerItem {
	/** @title Imagem */
	image: Omit<ImageCmsProps, 'width' | 'height'>;
	link: {
		/**
		 * @title URL
		 * @description URL de redirecionamento do banner
		 */
		url: string;
		/**
		 * @title Abrir em nova aba?
		 * @description Se marcado, o banner redireciona para a URL em uma nova aba
		 * @widget checkboxes
		 */
		openInNewTab?: boolean;
	};
}

interface BannersConfig {
	/** @title Largura */
	width: number;
	/** @title Altura */
	height: number;
	/** @title Banners */
	items?: AlertCarouselBannerItem[];
}

/** @title Alertas */
export interface AlertCarouselProps {
	/** @ignore not CMS-configurable — kept out of the schema, same as before */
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

// Unused by the CMS generation pipeline — AlertCarousel's schema now comes
// straight from AlertCarouselProps' own JSDoc. Kept for reference only; not
// type-checked against the narrower CMS-facing prop types used above.
const alertCarouselBannerItemSchema = produce(BannerSchema, (draft) => {
	delete draft.properties.image?.properties?.width;
	delete draft.properties.image?.properties?.height;
});

export const AlertCarouselSchema: SchemaObject = {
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
