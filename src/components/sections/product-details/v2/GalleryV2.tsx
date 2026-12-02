import { getProductPricing, productImageAlt, type Product } from '../../../../sdk/vtex/product';
import { ZoomableImage } from '../../../ui/ZoomableImage';
import { createCatalogImageLoader } from '../../../../utils/catalogImage';
import { useCallback, useId, useState } from 'react';
import { twMerge } from 'tailwind-merge';
import { Icon } from '../../../ui/Icon';
import { Dot, NextButton, PrevButton, Slider, SliderItem } from '../../../ui/slider';
import { SliderJS } from '../../../ui/slider/SliderJS';
import { GalleryZoomModalV2 } from './GalleryZoomModalV2';

const WIDTH = 480;
const HEIGHT = 600;
const imageLoader = createCatalogImageLoader(WIDTH, HEIGHT);

const DiscountBadge = ({ discountPercent }: { discountPercent: number }) =>
	discountPercent > 0 ? (
		<span className="absolute top-3 right-3 z-10 rounded-full bg-[#3a3a5c] px-2 py-0.5 text-xs font-bold text-white">
			{discountPercent}% OFF
		</span>
	) : null;

/** Produtos do cluster "Sizebay Tryon" têm o Provador Virtual habilitado. */
const hasVirtualTryOn = (product: Product) =>
	(product.additionalProperty ?? []).some(
		(ap) => ap.name === 'cluster' && /sizebay\s*tryon/i.test(String(ap.value ?? '')),
	);

/**
 * Selo "Provador Virtual" sobre a primeira imagem (pílula branca, ícone e texto em degradê).
 * O script da Sizebay injeta o próprio botão (`.sb-tryon-btn`) só no carrossel mobile; aqui ele
 * fica oculto e este selo repassa o clique para ele, assim mobile e desktop têm o mesmo visual.
 */
const VirtualTryOnBadge = () => {
	const gradientId = useId();

	return (
		<button
			type="button"
			onClick={() => document.getElementById('szb-sb-tryon-btn-overlay-button')?.click()}
			className="absolute top-3 left-3 z-10 flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-sm font-bold shadow-sm"
		>
			<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill={`url(#${gradientId})`}>
				<defs>
					<linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
						<stop offset="0%" stopColor="#ff5101" />
						<stop offset="100%" stopColor="#a01fc1" />
					</linearGradient>
				</defs>
				<path
					d="M19 8L20.5 4.5L22 8L25.5 9.5L22 11L20.5 14.5L19 11L15.5 9.5L19 8Z"
					transform="translate(-4, 0)"
				/>
				<path d="M9 13L11 8L13 13L18 15L13 17L11 22L9 17L4 15L9 13Z" />
				<path d="M5 8L6.2 5L7.4 8L10.4 9.2L7.4 10.4L6.2 13.4L5 10.4L2 9.2L5 8Z" transform="translate(4, -3)" />
			</svg>
			<span className="bg-gradient-to-r from-[#ff5101] to-[#a01fc1] bg-clip-text text-transparent">
				Provador Virtual
			</span>
		</button>
	);
};

/** Carrossel mobile da Versão 2 (Figma 903-970): imagem inteira com cantos arredondados, setas e indicadores em traço. */
const MobileCarouselV2 = ({ product, onOpenZoom }: { product: Product; onOpenZoom: (index: number) => void }) => {
	const rootId = useId();
	const { image: images = [] } = product;
	const { discountPercent } = getProductPricing(product);
	const tryOn = hasVirtualTryOn(product);

	return (
		<div id={rootId} className="relative w-full lg:hidden [&_.sb-tryon-btn]:hidden!">
			{tryOn && <VirtualTryOnBadge />}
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
							containerAttributes={{ className: 'cursor-zoom-in', onClick: () => onOpenZoom(index) }}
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

/**
 * Colunas (de 6) de cada foto no desktop: 2 por linha; com 5 fotos fica 2 em cima e 3 embaixo,
 * com 6 fotos 3 em cima e 3 embaixo.
 */
const gridSpan = (total: number, index: number) => {
	if (total === 6 || (total === 5 && index >= 2)) return 'col-span-2';
	return 'col-span-3';
};

/** Galeria da Versão 2: grade no desktop (ver `gridSpan`); carrossel próprio no mobile. */
export const ProductDetailsGalleryV2 = ({ product }: { product: Product }) => {
	const { image: images = [] } = product;
	const { discountPercent } = getProductPricing(product);

	const tryOn = hasVirtualTryOn(product);
	const [zoomIndex, setZoomIndex] = useState<number | null>(null);
	const closeZoom = useCallback(() => setZoomIndex(null), []);

	if (images.length === 0) return null;

	return (
		<>
			<MobileCarouselV2 product={product} onOpenZoom={setZoomIndex} />

			<ul className="hidden w-full grid-cols-6 gap-1 lg:grid">
				{images.map((img, index) => (
					<li
						key={img.url ?? index}
						className={twMerge(
							'relative overflow-hidden rounded bg-[#f5eeee]',
							gridSpan(images.length, index),
						)}
						style={{ aspectRatio: `${WIDTH} / ${HEIGHT}` }}
					>
						{index === 0 && tryOn && <VirtualTryOnBadge />}
						{index === 0 && <DiscountBadge discountPercent={discountPercent} />}
						<ZoomableImage
							className="h-full w-full object-cover"
							loader={imageLoader}
							sizes={gridSpan(images.length, index) === 'col-span-2' ? '22vw' : '33vw'}
							src={img.url}
							alt={productImageAlt(product, index)}
							width={WIDTH}
							height={HEIGHT}
							priority={index === 0}
							loading={index <= 1 ? 'eager' : 'lazy'}
							containerAttributes={{ className: 'cursor-zoom-in', onClick: () => setZoomIndex(index) }}
						/>
					</li>
				))}
			</ul>

			<GalleryZoomModalV2 product={product} index={zoomIndex} onClose={closeZoom} />
		</>
	);
};
