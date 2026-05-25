import { useId } from 'react';
import { getProductPricing, type Product } from '../../../sdk/vtex/product';
import { Icon } from '../../ui/Icon';
import { Image } from '../../ui/Image';
import { Dot, NextButton, PrevButton, Slider, SliderItem } from '../../ui/slider';
import { SliderJS } from '../../ui/slider/SliderJS';

const WIDTH = 480;
const HEIGHT = 600;
const ASPECT_RATIO = `${WIDTH} / ${HEIGHT}`;

export interface ProductDetailsGalleryProps {
	product: Product;
	imagesOneToFour: boolean;
	imagesFiveToEightRender: boolean;
}

const resolveGalleryImages = (product: Product, imagesOneToFour: boolean, imagesFiveToEightRender: boolean) => {
	let images = product.image ?? [];

	const formatImages =
		images.length > 4 && imagesFiveToEightRender
			? images.slice(4, 8)
			: images.length > 4 && imagesOneToFour
				? images.slice(0, 4)
				: images.slice(0, images.length);

	return formatImages.length > 0 ? formatImages : images;
};

export const ProductDetailsGallery = ({
	product,
	imagesOneToFour,
	imagesFiveToEightRender,
}: ProductDetailsGalleryProps) => {
	const galleryRootId = useId().replace(/:/g, '');
	const images = resolveGalleryImages(product, imagesOneToFour, imagesFiveToEightRender);
	const { discountPercent } = getProductPricing(product);
	const hasDiscount = discountPercent > 0;

	if (images.length === 0) return null;

	return (
		<div id={galleryRootId}>
			<div className="sticky top-[100px] flex w-full flex-col items-center gap-x-12 gap-y-2 max-lg:justify-center lg:w-full lg:max-w-[716px] lg:flex-row lg:justify-between">
				<div className="relative order-1 mt-6 flex max-h-[600px] items-center gap-y-2 max-lg:justify-center lg:-order-1 lg:mt-0 lg:max-w-[480px] lg:flex-col">
					<PrevButton className="top-1/2 left-[-18px] grid place-content-center transition-opacity disabled:opacity-50 max-lg:absolute max-lg:-translate-y-1/2 max-md:p-3 md:left-0">
						<Icon
							height={24}
							width={15}
							id="ChevronLeft"
							className="text-neutral-2 transition-opacity disabled:opacity-50 lg:rotate-90"
						/>
					</PrevButton>

					<div className="scrollbar flex h-full max-h-[550px] max-w-xs justify-between gap-2 overflow-auto max-lg:flex-row lg:flex-col">
						{images.map((img, index) => (
							<Dot key={img.url ?? index} index={index} className="group cursor-pointer">
								<div className="row-start-1 gap-1.5 overflow-auto sm:col-span-1 sm:col-start-1 sm:row-start-1 sm:flex sm:flex-col sm:px-0">
									<Image
										style={{ aspectRatio: ASPECT_RATIO }}
										className="group-data-active:border-primary-700 min-w-[63px] object-cover opacity-50 transition-all group-data-active:border-2 group-data-active:opacity-100 sm:min-w-[100px]"
										width={100}
										height={124}
										src={img.url ?? ''}
										alt={img.alternateName ?? product.name}
									/>
								</div>
							</Dot>
						))}
					</div>

					<NextButton className="top-1/2 right-[-18px] grid place-content-center transition-opacity disabled:opacity-50 max-lg:absolute max-lg:-translate-y-1/2 max-md:p-3 md:right-0">
						<Icon height={24} width={15} id="ChevronRight" className="text-neutral-2 lg:rotate-90" />
					</NextButton>
				</div>

				<div className="relative row-start-1 flex h-fit justify-center sm:row-start-1 md:col-span-1 md:col-start-2 lg:flex-col">
					{hasDiscount ? (
						<div className="abacatte bg-secondary-700 absolute top-3 right-3 z-10 px-2 py-0.5 font-bold text-white">
							{discountPercent}% OFF
						</div>
					) : null}

					<Slider className="carousel w-[480px] max-w-[95vw] gap-6">
						{images.map((img, index) => (
							<SliderItem
								key={img.url ?? index}
								index={index}
								className="carousel-item w-screen sm:w-[480px]"
							>
								{/*
									TODO (Deco): `ZoomableImage` — hover no desktop, click no mobile.
									Enquanto isso, imagem estática com mesmas dimensões/aspect-ratio.
								*/}
								<Image
									className="hidden max-w-full lg:block"
									sizes="(max-width: 640px) 100vw, 38vw"
									style={{ aspectRatio: ASPECT_RATIO }}
									src={img.url ?? ''}
									alt={img.alternateName ?? product.name}
									width={WIDTH}
									height={HEIGHT}
									priority={index === 0}
									loading={index === 0 ? 'eager' : 'lazy'}
								/>
								<Image
									className="block max-w-[100vw] md:min-w-[50vw] lg:hidden 2xl:min-w-[38vw]"
									sizes="(max-width: 640px) 100vw, 38vw"
									style={{ aspectRatio: ASPECT_RATIO }}
									src={img.url ?? ''}
									alt={img.alternateName ?? product.name}
									width={WIDTH}
									height={HEIGHT}
									priority={index === 0}
									loading={index === 0 ? 'eager' : 'lazy'}
								/>
							</SliderItem>
						))}

						<ul className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-x-1 lg:bottom-9">
							{images.map((_, index) => (
								<Dot
									key={index}
									index={index}
									className="group group-data-active:bg-primary-700 h-1.5 w-4 rounded bg-white transition-all group-data-active:w-9"
								>
									<div className="group-data-active:bg-primary-700 h-full w-full rounded" />
								</Dot>
							))}
						</ul>
					</Slider>

					<PrevButton className="absolute top-[45%] left-0 grid h-10 w-10 place-content-center transition-opacity disabled:opacity-50 lg:-left-12">
						<Icon height={24} width={15} id="ChevronLeft" className="text-neutral-2" />
					</PrevButton>
					<NextButton className="absolute top-[45%] right-0 grid h-10 w-10 place-content-center transition-opacity disabled:opacity-50 lg:-right-12">
						<Icon height={24} width={15} id="ChevronRight" className="text-neutral-2" />
					</NextButton>

					<div className="mt-2 hidden items-center justify-center gap-x-2 lg:flex">
						<Icon id="ProductZoom" width={21} height={20} />
						<span className="text-neutral-2 text-sm">Passe o mouse sobre a imagem para dar zoom</span>
					</div>
				</div>
			</div>

			<SliderJS rootId={galleryRootId} infinite />
		</div>
	);
};
