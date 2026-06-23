import { Section, SectionProps, SectionSchema } from '../../ui/Section';
import { BANNER_FULL_WIDTH_MOCK } from './banner-full-width.mock';

export interface ResponsiveBannerImage {
	src: string;
	width: number;
}

export interface BannerFullWidthProps {
	sectionProps: SectionProps;
	desktop: ResponsiveBannerImage;
	mobile: ResponsiveBannerImage;
	alt?: string;
	href?: string;
}

const ResponsiveBannerImageSchema: SchemaObject<ResponsiveBannerImage> = {
	type: 'object',
	title: 'Imagem',
	properties: {
		src: {
			type: 'string',
			title: 'Imagem',
			widget: { 'ui:widget': 'media-gallery' },
		},
		width: {
			type: 'number',
			title: 'Largura (px)',
		},
	},
	required: ['src', 'width'],
};

export const BannerFullWidth = ({ sectionProps, desktop, mobile, alt, href }: BannerFullWidthProps) => {
	const picture = (
		<picture className="block w-full">
			<source srcSet={mobile.src} media="(max-width: 767px)" width={mobile.width} />
			<source srcSet={desktop.src} media="(min-width: 768px)" width={desktop.width} />
			<img
				className="h-auto w-full transition-all duration-[400ms] ease-in-out md:hover:scale-[101%]"
				src={desktop.src}
				alt={alt ?? ''}
				width={desktop.width}
				loading="eager"
				decoding="async"
			/>
		</picture>
	);

	return (
		<Section {...sectionProps}>
			<div className="mb-14 w-full overflow-hidden brightness-90 transition-all duration-[400ms] ease-in-out hover:brightness-100">
				{href ? (
					<a href={href} className="flex w-full">
						{picture}
					</a>
				) : (
					<div className="flex w-full">{picture}</div>
				)}
			</div>
		</Section>
	);
};

export const BannerFullWidthSchema: SchemaObject<BannerFullWidthProps> = {
	type: 'object',
	title: 'Banner Full Width - Lojas Torra',
	default: BANNER_FULL_WIDTH_MOCK,
	properties: {
		sectionProps: SectionSchema,
		desktop: {
			...ResponsiveBannerImageSchema,
			title: 'Imagem desktop',
		},
		mobile: {
			...ResponsiveBannerImageSchema,
			title: 'Imagem mobile',
		},
		alt: {
			type: 'string',
			title: 'Texto alternativo',
		},
		href: {
			type: 'string',
			title: 'Link de destino',
		},
	},
	required: ['desktop', 'mobile'],
};
