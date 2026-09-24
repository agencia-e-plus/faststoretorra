import { useEffect, useId, useMemo, useState } from 'react';
import { twMerge } from 'tailwind-merge';

import { useMatching } from '../../../hooks/useMatching';
import { usePlpQueryHasFilter } from '../../../hooks/usePlpQueryHasFilter';
import { type Matchable } from '../../../sdk/matcher';
import type { BannerSliderSlideGaEvent } from '../banner-slider/banner-slider.types';
import { gaDataAttributes } from '../banner-slider/ga-data-attributes';
import { BannerLink } from '../../ui/BannerLink';
import { Section, type SectionProps } from '../../ui/Section';
import { Slider, SliderItem } from '../../ui/slider';
import { SliderJS } from '../../ui/slider/SliderJS';
import { BannerMosaicArrow, type BannerMosaicArrowControl } from './BannerMosaicArrow';
import { BannerMosaicDots, type BannerMosaicDotsControl } from './BannerMosaicDots';
import { BannerMosaicItemTitle, BannerMosaicSectionTitle, type BannerMosaicTitleOptions } from './BannerMosaicTitle';
import { type BannerMosaicDimensionMode } from './banner-mosaic-dimension-presets';
import {
	buildRuntimeSliderLayout,
	buildTitleOptions,
	computeContainerPaddingX,
	computeMobileHeightExpression,
	computeSliderWidth,
	getAspectRatio,
	getImageHeight,
	getItemsQuantityForViewport,
	mosaicViewportKind,
	resolveMosaicSlides,
} from './banner-mosaic-utils';

export interface BannerMosaicSlide extends Matchable {
	desktop: string;
	mobile: string;
	alt: string;
	href?: string;
	target?: boolean;
	title?: string;
	description?: string;
	gaEvent?: BannerSliderSlideGaEvent;
}

export interface BannerMosaicItemsPerDevice {
	mobile?: number;
	tablet?: number;
	desktop?: number;
}

export interface BannerMosaicSliderOptions {
	mode: BannerMosaicDimensionMode;
	banners: BannerMosaicSlide[];
	itemsPerDevice?: BannerMosaicItemsPerDevice;
	arrowControl?: BannerMosaicArrowControl;
	dotsControl?: BannerMosaicDotsControl;
	infinite?: boolean;
	brightness?: boolean;
	zoom?: boolean;
	showAllButton?: boolean;
	center?: boolean;
	breathing?: boolean;
	interval?: number;
}

export interface ItemProps extends Matchable {
	sliderOptions: BannerMosaicSliderOptions;
	titleOptions?: BannerMosaicTitleOptions | null;
	preload?: boolean;
	name?: string;
}

export interface BannerMosaicProps {
	sectionProps: SectionProps;
	items: ItemProps[];
	skipLazyLoadingSection?: boolean;
}

const EMPTY_BANNERS: BannerMosaicSlide[] = [];

function useViewportWidth(fallback = 1024) {
	const [viewportWidth, setViewportWidth] = useState(fallback);

	useEffect(() => {
		const onResize = () => setViewportWidth(window.innerWidth);
		onResize();
		window.addEventListener('resize', onResize);
		return () => window.removeEventListener('resize', onResize);
	}, []);

	return viewportWidth;
}

interface BannerMosaicVariantProps {
	item: ItemProps;
	viewportWidth: number;
	/** Só a primeira variante da seção deve priorizar LCP (`preload`). */
	allowPreload: boolean;
}

const BannerMosaicVariant = ({ item, viewportWidth, allowPreload }: BannerMosaicVariantProps) => {
	const bannersSource = item.sliderOptions?.banners ?? EMPTY_BANNERS;
	const banners = useMatching(bannersSource);
	const titleOptions = item.titleOptions;
	const preload = allowPreload && (item.preload ?? false);
	const sliderOptions = item.sliderOptions;

	const images = useMemo(() => {
		if (!sliderOptions) return [];
		return resolveMosaicSlides(sliderOptions.mode, banners, preload);
	}, [sliderOptions, banners, preload]);

	const mosaicReactId = useId().replace(/:/g, '');
	const mosaicId = `torra-banner-mosaic-${mosaicReactId}`;

	if (!sliderOptions || !images.length) {
		return null;
	}

	const vKind = mosaicViewportKind(viewportWidth);
	const isMobileLayout = vKind === 'mobile';
	const itemsInView = getItemsQuantityForViewport(vKind, sliderOptions.itemsPerDevice);
	const pageCount = Math.max(1, Math.ceil(images.length / Math.max(1, itemsInView)));

	const containerMaxWidth = 1222;
	const sliderGap = 8;
	const containerPaddingX = computeContainerPaddingX(isMobileLayout, sliderOptions.arrowControl?.type);
	const sliderWidth = computeSliderWidth(vKind, sliderOptions.itemsPerDevice, sliderGap);
	const paddingX = isMobileLayout && sliderOptions.breathing ? 16 : containerPaddingX;
	const aspectRatio = getAspectRatio(sliderOptions.mode, isMobileLayout);
	const imageHeight = isMobileLayout
		? computeMobileHeightExpression(paddingX, itemsInView, sliderGap, aspectRatio)
		: getImageHeight(
				sliderOptions.mode,
				isMobileLayout,
				containerMaxWidth,
				containerPaddingX,
				sliderGap,
				itemsInView,
				sliderOptions.breathing,
			);

	const runtimeSlider = buildRuntimeSliderLayout(isMobileLayout, sliderOptions, {
		containerMaxWidth,
		containerPaddingX,
		sliderWidth,
		sliderGap,
		imageHeight,
	});

	const builtTitle = buildTitleOptions(isMobileLayout, titleOptions ?? undefined);
	const hasInvisible = images.length > itemsInView;
	const intervalMs = runtimeSlider.interval && runtimeSlider.interval > 0 ? runtimeSlider.interval * 1000 : undefined;

	return (
		<div
			className="mx-auto flex max-w-[100vw] flex-col gap-2 md:gap-4"
			style={{
				maxWidth: runtimeSlider.layout.containerMaxWidth as string | number,
				paddingLeft: runtimeSlider.layout.containerPaddingX,
				paddingRight: runtimeSlider.layout.containerPaddingX,
			}}
		>
			<BannerMosaicSectionTitle
				title={builtTitle.title}
				classNames={builtTitle.classNames}
				line={builtTitle.line}
			/>
			{/* `w-full` é obrigatório: este div é flex item de um container `flex-col`, e o `mx-auto`
			    remove o `align-items: stretch`, fazendo-o encolher para caber no conteúdo. Como os
			    slides têm largura em PORCENTAGEM deste mesmo div, antes das imagens carregarem ele
			    colapsa (~24px), cada item vira 25% de 24px e tudo cresce em degraus conforme as
			    imagens chegam — era a maior fonte de CLS da home. Com largura definida a
			    porcentagem resolve desde o primeiro paint; o layout final é idêntico. */}
			<div
				id={mosaicId}
				className="group/mosaic relative mx-auto flex w-full max-w-[100vw] flex-col pb-4"
				data-has-invisible={hasInvisible ? 'true' : 'false'}
			>
				<Slider
					className={twMerge(
						'carousel w-full snap-start',
						runtimeSlider.layout.center ? 'justify-center' : 'justify-start',
					)}
					style={{ gap: runtimeSlider.layout.sliderGap }}
				>
					{images.map((image, idx) => {
						const imageDomId = `torra-banner-mosaic-image-${mosaicReactId}-${idx}`;
						const gaAttrs = gaDataAttributes(image.gaEvent);
						const wrapClass = twMerge(
							'relative group overflow-hidden transition-all duration-300',
							runtimeSlider.layout.brightness
								? 'brightness-90 hover:brightness-100'
								: 'brightness-100',
						);
						const imgClass = twMerge(
							'h-full w-full transition-all duration-300',
							runtimeSlider.layout.zoom ? 'group-hover:scale-[105%]' : '',
						);
						const inner = (
							<>
								<picture className="block w-full">
									<source
										srcSet={image.desktop}
										media="(min-width: 768px)"
										width={image.layout.desktop.width}
										height={image.layout.desktop.height}
									/>
									<img
										className={imgClass}
										src={image.mobile}
										alt={image.alt}
										width={image.layout.mobile.width}
										height={image.layout.mobile.height}
										loading={image.loading}
										fetchPriority={image.fetchPriority}
										decoding="async"
									/>
								</picture>
								{runtimeSlider.layout.showAllButton ? (
									<button
										type="button"
										className="border-neutral-3 font-lato text-neutral-0 hover:border-primary-700 hover:bg-primary-700/90 absolute bottom-4 left-1/2 z-10 -translate-x-1/2 cursor-pointer border bg-white/90 px-4 py-2 text-center leading-none font-bold whitespace-nowrap transition-all duration-300 ease-in-out hover:text-white"
									>
										Ver tudo
									</button>
								) : null}
							</>
						);

						return (
							<SliderItem
								key={`${image.desktop}-${image.mobile}-${idx}`}
								index={idx}
								className="carousel-item flex flex-col justify-start"
								style={{ width: runtimeSlider.layout.sliderWidth }}
							>
								{image.href ? (
									<BannerLink
										id={imageDomId}
										href={image.href}
										openInNewTab={image.target}
										aria-label={image.alt}
										className={wrapClass}
										{...gaAttrs}
									>
										{inner}
									</BannerLink>
								) : (
									<div id={imageDomId} aria-label={image.alt} className={wrapClass} {...gaAttrs}>
										{inner}
									</div>
								)}

								<BannerMosaicItemTitle title={image.title} description={image.description} />
							</SliderItem>
						);
					})}
				</Slider>

				<BannerMosaicArrow
					arrowControl={runtimeSlider.arrowControl}
					imageHeight={runtimeSlider.layout.imageHeight}
				/>
				<BannerMosaicDots
					mosaicId={mosaicId}
					pageCount={pageCount}
					dotsControl={runtimeSlider.dotsControl}
				/>

				<SliderJS
					rootId={mosaicId}
					interval={intervalMs}
					infinite={Boolean(runtimeSlider.infinite)}
					dotPageStride={pageCount > 1 ? itemsInView : undefined}
				/>
			</div>
		</div>
	);
};

export const BannerMosaic = (props: BannerMosaicProps) => {
	const { sectionProps, items = [] } = props;
	const hasPlpFilter = usePlpQueryHasFilter();
	const matchedItems = useMatching(items);
	const viewportWidth = useViewportWidth();

	if (hasPlpFilter || matchedItems.length === 0) {
		return null;
	}

	return (
		<Section {...sectionProps}>
			<div className="flex flex-col gap-2 md:gap-4">
				{matchedItems.map((item, index) => (
					<BannerMosaicVariant
						key={`${item.name ?? 'mosaic'}-${index}`}
						item={item}
						viewportWidth={viewportWidth}
						allowPreload={index === 0}
					/>
				))}
			</div>
		</Section>
	);
};
