import { getProductPricing, productImageAlt, type Product } from '../../../../sdk/vtex/product';
import { ZoomableImage } from '../../../ui/ZoomableImage';
import { createCatalogImageLoader } from '../../../../utils/catalogImage';
import { useId } from 'react';
import { Icon } from '../../../ui/Icon';
import { Dot, NextButton, PrevButton, Slider, SliderItem } from '../../../ui/slider';
import { SliderJS } from '../../../ui/slider/SliderJS';

const WIDTH = 480;
const HEIGHT = 600;
const imageLoader = createCatalogImageLoader(WIDTH, HEIGHT);

const DiscountBadge = ({ discountPercent }: { discountPercent: number }) =>
	discountPercent > 0 ? (
		<span className="absolute top-3 right-3 z-10 rounded-full bg-[#3a3a5c] px-2 py-0.5 text-xs font-bold text-white">
			{discountPercent}% OFF
		</span>
	) : null;

/** Carrossel mobile da Versão 2 (Figma 903-970): imagem inteira com cantos arredondados, setas e indicadores em traço. */
const MobileCarouselV2 = ({ product }: { product: Product }) => {
	const rootId = useId();
	const { image: images = [] } = product;
	const { discountPercent } = getProductPricing(product);

	return (
		<div id={rootId} className="relative w-full lg:hidden">
			<DiscountBadge discountPercent={discountPercent} />

			<Slider className="carousel w-full gap-2">
				{images.map((img, index) => (
					<SliderItem
						key={img.url ?? index}
						index={index}
						className="carousel-item w-full overflow-hidden rounded bg-[#f5eeee]"
						style={{ aspectRatio: `${WIDTH} / ${HEIGHT}` }}
					>
						<ZoomableImage
							className="h-full w-full object-cover"
							loader={imageLoader}
							sizes="100vw"
							src={img.url}
							alt={productImageAlt(product, index)}
							width={WIDTH}
							height={HEIGHT}
							priority={index === 0}
							loading={index <= 1 ? 'eager' : 'lazy'}
						/>
					</SliderItem>
				))}
			</Slider>

			<ul className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-x-1">
				{images.map((_, index) => (
					<li key={index} className="flex">
						<Dot index={index} className="group">
							<div className="group-data-active:bg-primary-700 h-0.5 w-4 rounded bg-white transition-all group-data-active:w-9" />
						</Dot>
					</li>
				))}
			</ul>

			<PrevButton
				aria-label="Imagem anterior"
				className="absolute top-1/2 left-1 grid h-10 w-10 -translate-y-1/2 place-content-center disabled:opacity-50"
			>
				<Icon height={24} width={15} id="ChevronLeft" className="text-neutral-1" />
			</PrevButton>
			<NextButton
				aria-label="Próxima imagem"
				className="absolute top-1/2 right-1 grid h-10 w-10 -translate-y-1/2 place-content-center disabled:opacity-50"
			>
				<Icon height={24} width={15} id="ChevronRight" className="text-neutral-1" />
			</NextButton>

			<SliderJS rootId={rootId} infinite />
		</div>
	);
};

/** Galeria da Versão 2: grade de 2 colunas no desktop; carrossel próprio no mobile. */
export const ProductDetailsGalleryV2 = ({ product }: { product: Product }) => {
	const { image: images = [] } = product;
	const { discountPercent } = getProductPricing(product);

	if (images.length === 0) return null;

	return (
		<>
			<MobileCarouselV2 product={product} />

			<ul className="hidden w-full grid-cols-2 gap-1 lg:grid">
				{images.map((img, index) => (
					<li
						key={img.url ?? index}
						className="relative overflow-hidden rounded bg-[#f5eeee]"
						style={{ aspectRatio: `${WIDTH} / ${HEIGHT}` }}
					>
						{index === 0 && <DiscountBadge discountPercent={discountPercent} />}
						<ZoomableImage
							className="h-full w-full object-cover"
							loader={imageLoader}
							sizes="(max-width: 1440px) 33vw, 480px"
							src={img.url}
							alt={productImageAlt(product, index)}
							width={WIDTH}
							height={HEIGHT}
							priority={index === 0}
							loading={index <= 1 ? 'eager' : 'lazy'}
						/>
					</li>
				))}
			</ul>
		</>
	);
};
