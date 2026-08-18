import { SliderItem } from '../../ui/slider';
import { gaDataAttributes } from '../banner-slider/ga-data-attributes';
import type { BannerRowItem } from './banner-row.types';

// Os tiles "Conheça também" são banners largos e baixos (~390x120). Declarar
// width/height mantém o aspect e evita CLS enquanto a imagem carrega.
const DIMENSIONS = { width: 390, height: 120 };

export interface BannerRowSlideItemProps {
	item: BannerRowItem;
	index: number;
}

export const BannerRowSlideItem = ({ item, index }: BannerRowSlideItemProps) => {
	const gaAttrs = gaDataAttributes(item.gaEvent);
	const picture = (
		<picture className="block w-full">
			<source
				srcSet={item.desktop}
				media="(min-width: 768px)"
				width={DIMENSIONS.width}
				height={DIMENSIONS.height}
			/>
			<img
				className="w-full object-cover"
				src={item.mobile}
				alt={item.alt}
				width={DIMENSIONS.width}
				height={DIMENSIONS.height}
				loading="lazy"
				decoding="async"
			/>
		</picture>
	);

	return (
		<SliderItem
			index={index}
			className="carousel-item w-full shrink-0 overflow-hidden px-2 md:w-1/2 lg:w-1/3 lg:px-1 xl:w-1/4"
		>
			{item.href ? (
				<a
					href={item.href}
					target={item.target ? '_blank' : '_self'}
					rel={item.target ? 'noopener noreferrer' : undefined}
					aria-label={item.alt}
					className="flex w-full flex-col items-center gap-3"
					{...gaAttrs}
				>
					{picture}
				</a>
			) : (
				<div className="flex w-full flex-col items-center gap-3" {...gaAttrs}>
					{picture}
				</div>
			)}
		</SliderItem>
	);
};
