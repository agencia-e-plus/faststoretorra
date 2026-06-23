import styles from '../app-torra-images.module.css';
import { Section, SectionProps, SectionSchema } from '../../ui/Section';
import { THREE_BANNER_GRID_MOCK } from './three-banner-grid.mock';

export interface ThreeBannerGridImage {
	src: string;
	width: number;
	height: number;
	href?: string;
	external?: boolean;
}

export interface ThreeBannerGridProps {
	sectionProps: SectionProps;
	OneImage: ThreeBannerGridImage;
	TwoImage: ThreeBannerGridImage;
	ThreeImage: ThreeBannerGridImage;
	mainImageOnLeft?: boolean;
}

const ThreeBannerGridImageSchema: SchemaObject<ThreeBannerGridImage> = {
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
		height: {
			type: 'number',
			title: 'Altura (px)',
		},
		href: {
			type: 'string',
			title: 'Link',
		},
		external: {
			type: 'boolean',
			title: 'Abrir em nova aba',
		},
	},
	required: ['src', 'width', 'height'],
};

export const ThreeBannerGrid = ({
	sectionProps,
	OneImage,
	TwoImage,
	ThreeImage,
	mainImageOnLeft,
}: ThreeBannerGridProps) => {
	return (
		<Section {...sectionProps}>
			<div className="mx-auto flex max-w-[1220px] flex-col items-center justify-center gap-4 px-0 pb-4">
				<div
					data-main-image-on-left={mainImageOnLeft}
					className="relative flex w-full flex-col items-center justify-between lg:flex-row lg:data-[main-image-on-left=true]:flex-row-reverse"
				>
					<div className="mt-5 flex w-full flex-col items-center lg:items-end">
						<div className="w-full">
							<div className="flex w-full flex-col items-center justify-between lg:flex-row">
								<img
									src={OneImage.src}
									width={OneImage.width}
									height={OneImage.height}
									alt=""
									className="h-auto w-full"
									loading="lazy"
									decoding="async"
								/>
								<img
									src={TwoImage.src}
									width={TwoImage.width}
									height={TwoImage.height}
									alt=""
									className="h-auto w-full"
									loading="lazy"
									decoding="async"
								/>
							</div>
						</div>
					</div>
					<img
						src={ThreeImage.src}
						width={ThreeImage.width}
						height={ThreeImage.height}
						alt=""
						className={`relative ${styles.imageZoom}`}
						loading="lazy"
						decoding="async"
					/>
				</div>
			</div>
		</Section>
	);
};

export const ThreeBannerGridSchema: SchemaObject<ThreeBannerGridProps> = {
	type: 'object',
	title: 'Three Banner Grid - Lojas Torra',
	default: THREE_BANNER_GRID_MOCK,
	properties: {
		sectionProps: SectionSchema,
		OneImage: {
			...ThreeBannerGridImageSchema,
			title: 'Primeira imagem',
		},
		TwoImage: {
			...ThreeBannerGridImageSchema,
			title: 'Segunda imagem',
		},
		ThreeImage: {
			...ThreeBannerGridImageSchema,
			title: 'Terceira imagem',
		},
		mainImageOnLeft: {
			type: 'boolean',
			title: 'Imagem principal na esquerda',
		},
	},
	required: ['OneImage', 'TwoImage', 'ThreeImage'],
};
