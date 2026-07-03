import { Section, SectionProps, SectionSchema } from '../../ui/Section';
import { resolveDashboardFooterImageSrc } from './dashboard-footer-images';

export interface DashboardFooterImage {
	src: string;
	alt: string;
	width?: number;
	height?: number;
}

export interface DashboardFooterSocialLink {
	image: DashboardFooterImage;
	url: string;
}

export interface DashboardFooterProps {
	sectionProps: SectionProps;
	text: string;
	socialNetworkImages: DashboardFooterSocialLink[];
}

const DashboardFooterImageSchema: SchemaObject<DashboardFooterImage> = {
	type: 'object',
	title: 'Imagem',
	required: ['src', 'alt'],
	properties: {
		src: {
			type: 'string',
			title: 'Imagem',
			widget: { 'ui:widget': 'media-gallery' },
		},
		alt: {
			type: 'string',
			title: 'Texto alternativo',
		},
		width: {
			type: 'number',
			title: 'Largura',
		},
		height: {
			type: 'number',
			title: 'Altura',
		},
	},
};

const DashboardFooterSocialLinkSchema: SchemaObject<DashboardFooterSocialLink> = {
	type: 'object',
	title: 'Rede social',
	required: ['image', 'url'],
	properties: {
		image: DashboardFooterImageSchema,
		url: {
			type: 'string',
			title: 'URL',
		},
	},
};

export const DashboardFooter = ({ sectionProps, text, socialNetworkImages }: DashboardFooterProps) => {
	return (
		<Section {...sectionProps}>
			<div className="font-inter w-full border-t border-t-[#8094A1]/40 py-[30px] pt-3 lg:pt-[30px]">
				<div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between lg:flex-row">
					<p className="text-[10px] text-black md:text-sm">{text}</p>

					<ul className="-order-1 mb-2 flex items-center gap-2 lg:order-1 lg:mb-0">
						{socialNetworkImages.map((item, index) => (
							<li key={`${item.url}-${index}`}>
								<a
									className="flex h-[28px] w-[28px] items-center justify-center"
									target="_blank"
									rel="noopener noreferrer"
									href={item.url}
								>
									<img
										src={resolveDashboardFooterImageSrc(item.image.src)}
										alt={item.image.alt}
										width={item.image.width}
										height={item.image.height}
									/>
								</a>
							</li>
						))}
					</ul>
				</div>
			</div>
		</Section>
	);
};

export const DashboardFooterSchema: SchemaObject<DashboardFooterProps> = {
	type: 'object',
	title: 'Dashboard Footer - Lojas Torra',
	properties: {
		sectionProps: SectionSchema,
		text: {
			type: 'string',
			title: 'Texto de copyright',
		},
		socialNetworkImages: {
			type: 'array',
			title: 'Redes sociais',
			items: DashboardFooterSocialLinkSchema,
		},
	},
	required: ['text', 'socialNetworkImages'],
};
