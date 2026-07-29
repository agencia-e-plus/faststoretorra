import { useEffect, useId, useMemo, useState } from 'react';
import { twMerge } from 'tailwind-merge';

import { useMatching } from '../../../hooks/useMatching';
import { MatcherConfigSchema, type Matchable } from '../../../sdk/matcher';
import type { BannerSliderSlideGaEvent } from '../banner-slider/banner-slider.types';
import { gaDataAttributes } from '../banner-slider/ga-data-attributes';
import { Section, SectionSchema, type SectionProps } from '../../ui/Section';
import { Slider, SliderItem } from '../../ui/slider';
import { SliderJS } from '../../ui/slider/SliderJS';
import { BannerMosaicArrow, BannerMosaicArrowControlSchema, type BannerMosaicArrowControl } from './BannerMosaicArrow';
import { BannerMosaicDots, BannerMosaicDotsControlSchema, type BannerMosaicDotsControl } from './BannerMosaicDots';
import {
	BannerMosaicItemTitle,
	BannerMosaicSectionTitle,
	BannerMosaicTitleOptionsSchema,
	type BannerMosaicTitleOptions,
} from './BannerMosaicTitle';
import { bannerMosaicDimensionModes, type BannerMosaicDimensionMode } from './banner-mosaic-dimension-presets';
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
}

export interface BannerMosaicProps {
	sectionProps: SectionProps;
	items: ItemProps[];
	skipLazyLoadingSection?: boolean;
}

const EMPTY_BANNERS: BannerMosaicSlide[] = [];

export const BannerMosaic = (props: BannerMosaicProps) => {
	const { sectionProps, items = [] } = props;
	const matchedItems = useMatching(items);
	const [firstItem] = matchedItems;
	const bannersSource = firstItem?.sliderOptions?.banners ?? EMPTY_BANNERS;
	const banners = useMatching(bannersSource);
	const titleOptions = firstItem?.titleOptions;
	const preload = firstItem?.preload ?? false;

	const images = useMemo(() => {
		const sliderOptions = firstItem?.sliderOptions;
		if (!sliderOptions) return [];
		return resolveMosaicSlides(sliderOptions.mode, banners, preload);
	}, [firstItem, banners, preload]);

	const [viewportWidth, setViewportWidth] = useState(1024);

	useEffect(() => {
		const onResize = () => setViewportWidth(window.innerWidth);
		onResize();
		window.addEventListener('resize', onResize);
		return () => window.removeEventListener('resize', onResize);
	}, []);

	const mosaicReactId = useId().replace(/:/g, '');
	const mosaicId = `torra-banner-mosaic-${mosaicReactId}`;

	const sliderOptions = firstItem?.sliderOptions;
	if (!sliderOptions) {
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

	if (!images.length) {
		return null;
	}

	const intervalMs = runtimeSlider.interval && runtimeSlider.interval > 0 ? runtimeSlider.interval * 1000 : undefined;

	return (
		<Section {...sectionProps}>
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
				<div
					id={mosaicId}
					className="group/mosaic relative mx-auto flex max-w-[100vw] flex-col pb-4"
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
										<a
											id={imageDomId}
											href={image.href}
											target={image.target ? '_blank' : '_self'}
											rel={image.target ? 'noopener noreferrer' : undefined}
											aria-label={image.alt}
											className={wrapClass}
											{...gaAttrs}
										>
											{inner}
										</a>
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
		</Section>
	);
};

const BannerMosaicSlideGaSchema: SchemaObject<BannerSliderSlideGaEvent> = {
	type: 'object',
	title: 'Evento Analytics (opcional)',
	properties: {
		promotionID: { type: 'string', title: 'promotion-id' },
		promotionName: { type: 'string', title: 'promotion-name' },
		locationID: { type: 'string', title: 'location-id' },
		creativeName: { type: 'string', title: 'creative-name' },
		creativeSlot: { type: 'string', title: 'creative-slot' },
	},
};

const BannerMosaicSlideSchema: SchemaObject<BannerMosaicSlide> = {
	type: 'object',
	title: 'Banner',
	// required: ['desktop', 'mobile', 'alt'],
	properties: {
		desktop: {
			type: 'string',
			title: 'Imagem desktop',
			widget: { 'ui:widget': 'media-gallery' },
		},
		mobile: {
			type: 'string',
			title: 'Imagem mobile',
			widget: { 'ui:widget': 'media-gallery' },
		},
		alt: { type: 'string', title: 'Texto alternativo' },
		href: { type: 'string', title: 'URL de destino (opcional)' },
		target: { type: 'boolean', title: 'Abrir em nova aba' },
		title: { type: 'string', title: 'Título abaixo da imagem' },
		description: { type: 'string', title: 'Descrição abaixo da imagem' },
		gaEvent: BannerMosaicSlideGaSchema,
		matcherConfig: MatcherConfigSchema,
	},
};

const BannerMosaicItemsPerDeviceSchema: SchemaObject<BannerMosaicItemsPerDevice> = {
	type: 'object',
	title: 'Quantidade por dispositivo',
	properties: {
		mobile: { type: 'number', title: 'Mobile' },
		tablet: { type: 'number', title: 'Tablet' },
		desktop: { type: 'number', title: 'Desktop' },
	},
};

const BannerMosaicSliderOptionsSchema: SchemaObject<BannerMosaicSliderOptions> = {
	type: 'object',
	title: 'Slider / mosaico',
	// required: ['mode', 'banners'],
	properties: {
		mode: {
			type: 'string',
			title: 'Modo de dimensão',
			enum: [...bannerMosaicDimensionModes],
		},
		banners: {
			type: 'array',
			title: 'Banners',
			items: BannerMosaicSlideSchema,
		},
		itemsPerDevice: BannerMosaicItemsPerDeviceSchema,
		arrowControl: BannerMosaicArrowControlSchema,
		dotsControl: BannerMosaicDotsControlSchema,
		infinite: { type: 'boolean', title: 'Slider infinito' },
		brightness: { type: 'boolean', title: 'Brilho reduzido até hover' },
		zoom: { type: 'boolean', title: 'Zoom no hover (desktop)' },
		showAllButton: { type: 'boolean', title: 'Botão Ver tudo' },
		center: { type: 'boolean', title: 'Centralizar quando couber tudo' },
		breathing: { type: 'boolean', title: 'Respiro no mobile' },
		interval: {
			type: 'number',
			title: 'Autoplay (segundos)',
			description: 'Omitir ou 0 desliga.',
		},
	},
};

const BannerMosaicItemPropsSchema: SchemaObject<ItemProps> = {
	type: 'object',
	title: 'Variante do mosaico',
	description:
		'Matchers definem onde esta variante vale. A primeira variante da lista que passar no filtro é exibida. Coloque URLs específicas antes do fallback (variante sem matcherConfig = sempre visível).',
	properties: {
		matcherConfig: MatcherConfigSchema,
		sliderOptions: BannerMosaicSliderOptionsSchema,
		titleOptions: BannerMosaicTitleOptionsSchema,
		preload: {
			type: 'boolean',
			title: 'Priorizar primeiro banner (LCP)',
		},
	},
};

export const BannerMosaicSchema: SchemaObject<BannerMosaicProps> = {
	type: 'object',
	title: 'Banner Mosaic - Lojas Torra',
	description: 'Carrossel de múltiplos banners por linha, equivalente ao BannerMosaic v2 da Deco.',
	properties: {
		skipLazyLoadingSection: {
			type: 'boolean',
			title: 'Skip lazy loading',
			description:
				'Inclui o HTML da seção no documento inicial (SSR/SSG), sem ViewportObserver. Recomendado para seções above-the-fold / SEO.',
			default: true,
		},
		sectionProps: SectionSchema,
		items: {
			type: 'array',
			title: 'Variantes por contexto',
			items: BannerMosaicItemPropsSchema,
		},
	},
};
