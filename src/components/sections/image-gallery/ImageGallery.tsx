import { twMerge } from 'tailwind-merge';

import { Section, type SectionProps } from '../../ui/Section';
import type { BannerSliderSlideGaEvent } from '../banner-slider/banner-slider.types';
import { gaDataAttributes } from '../banner-slider/ga-data-attributes';

export type BorderRadius = 'none' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | 'full';

export interface ImageGalleryBanner {
	srcMobile: string;
	srcDesktop?: string;
	alt: string;
	href?: string;
	gaEvent?: BannerSliderSlideGaEvent;
}

export interface ImageGalleryLayout {
	borderRadius?: {
		mobile?: BorderRadius;
		desktop?: BorderRadius;
	};
	headerAlignment?: 'center' | 'left';
	mobile?: 'Asymmetric' | 'Symmetrical';
	desktop?: 'Asymmetric' | 'Symmetrical';
}

export interface ImageGalleryProps {
	sectionProps: SectionProps;
	title?: string;
	description?: string;
	banners?: ImageGalleryBanner[];
	layout?: ImageGalleryLayout;
}

const RADIUS: Record<'mobile' | 'desktop', Record<BorderRadius, string>> = {
	mobile: {
		none: 'rounded-none',
		sm: 'rounded-sm',
		md: 'rounded-md',
		lg: 'rounded-lg',
		xl: 'rounded-xl',
		'2xl': 'rounded-2xl',
		'3xl': 'rounded-3xl',
		full: 'rounded-full',
	},
	desktop: {
		none: 'sm:rounded-none',
		sm: 'sm:rounded-sm',
		md: 'sm:rounded-md',
		lg: 'sm:rounded-lg',
		xl: 'sm:rounded-xl',
		'2xl': 'sm:rounded-2xl',
		'3xl': 'sm:rounded-3xl',
		full: 'sm:rounded-full',
	},
};

const GalleryItem = ({ banner, layout }: { banner: ImageGalleryBanner; layout?: ImageGalleryLayout }) => {
	const radiusDesktop = RADIUS.desktop[layout?.borderRadius?.desktop ?? 'none'];
	const radiusMobile = RADIUS.mobile[layout?.borderRadius?.mobile ?? 'none'];
	const gaAttrs = gaDataAttributes(banner.gaEvent);

	return (
		<a
			href={banner.href}
			className={twMerge('block h-full w-full overflow-hidden', radiusMobile, radiusDesktop)}
			aria-label={banner.alt}
			{...gaAttrs}
		>
			<picture className="block h-full w-full">
				<source media="(max-width: 767px)" srcSet={banner.srcMobile} width={190} height={190} />
				<source
					media="(min-width: 768px)"
					srcSet={banner.srcDesktop || banner.srcMobile}
					width={640}
					height={420}
				/>
				<img
					className="h-full w-full object-cover"
					src={banner.srcMobile}
					alt={banner.alt}
					decoding="async"
					loading="lazy"
				/>
			</picture>
		</a>
	);
};

export const ImageGallery = ({ sectionProps, title, description, banners = [], layout }: ImageGalleryProps) => {
	if (!banners.length) return null;

	const headerAlignment = layout?.headerAlignment ?? 'center';
	const spanFor = (isDesktop: boolean, index: number) => {
		const symmetrical = (isDesktop ? layout?.desktop : layout?.mobile) === 'Symmetrical';
		const big = symmetrical || index === 0 || index === 3;
		// Classes escritas por extenso para o Tailwind detectá-las estaticamente.
		if (isDesktop) return big ? 'sm:row-span-3' : 'sm:row-span-2';
		return big ? 'row-span-3' : 'row-span-2';
	};

	return (
		<Section {...sectionProps}>
			<div className="flex justify-center">
				<div className="flex max-w-[1220px] flex-col gap-8 px-4 py-2 lg:gap-10 lg:px-0">
					{(title || description) && (
						<div
							className={twMerge(
								'flex flex-col gap-2',
								headerAlignment === 'center' ? 'text-center' : 'text-left',
							)}
						>
							{title ? <h2 className="font-lato text-neutral-0 text-2xl font-bold">{title}</h2> : null}
							{description ? <p className="text-neutral-1">{description}</p> : null}
						</div>
					)}
					<ul className="grid list-none grid-flow-col grid-cols-2 grid-rows-5 gap-4">
						{banners.slice(0, 4).map((banner, index) => (
							<li
								key={`${banner.srcMobile}-${index}`}
								className={twMerge(spanFor(false, index), spanFor(true, index))}
							>
								<GalleryItem banner={banner} layout={layout} />
							</li>
						))}
					</ul>
				</div>
			</div>
		</Section>
	);
};
