import { twMerge } from 'tailwind-merge';

import { RichText } from '../../ui/RichText';
import { Section, SectionProps, SectionSchema } from '../../ui/Section';

export interface BannerCompreERetireProps {
	sectionProps: SectionProps;
	text: string;
	banner: string;
	bannerMobile: string;
	bannerAlt: string;
}

export const BannerCompreERetire = ({
	sectionProps,
	text,
	banner,
	bannerMobile,
	bannerAlt,
}: BannerCompreERetireProps) => {
	return (
		<Section {...sectionProps}>
			<div className="relative">
				<picture className="block w-full">
					<source srcSet={bannerMobile} media="(max-width: 767px)" width={360} height={300} />
					<source srcSet={banner} media="(min-width: 768px)" width={1920} height={300} />
					<img
						className="h-[300px] w-full object-cover"
						loading="eager"
						fetchpriority="high"
						src={banner}
						alt={bannerAlt}
						width={1920}
						height={300}
					/>
				</picture>
				<div className="absolute top-1/2 left-1/2 container w-[95%] max-w-[1220px] -translate-x-1/2 -translate-y-1/2">
					<RichText
						content={text}
						className={twMerge(
							'text-2xl font-semibold text-white italic md:text-4xl',
							'[&_strong]:font-extrabold',
							'[&_h2]:text-primary-700 not-italic [&_h2]:text-4xl [&_h2]:font-black md:[&_h2]:text-6xl',
							'[&_a]:bg-primary-700 not-italic [&_a]:px-3.5 [&_a]:py-2.5 [&_a]:text-sm [&_a]:font-medium md:[&_a]:text-base',
						)}
					/>
				</div>
			</div>
		</Section>
	);
};

export const BannerCompreERetireSchema: SchemaObject<BannerCompreERetireProps> = {
	type: 'object',
	title: 'Banner Compre E Retire - Lojas Torra',
	properties: {
		sectionProps: SectionSchema,
		text: {
			type: 'string',
			title: 'Texto',
			widget: { 'ui:widget': 'draftjs-rich-text' },
		},
		banner: {
			type: 'string',
			title: 'Banner desktop',
			widget: { 'ui:widget': 'media-gallery' },
		},
		bannerMobile: {
			type: 'string',
			title: 'Banner mobile',
			widget: { 'ui:widget': 'media-gallery' },
		},
		bannerAlt: {
			type: 'string',
			title: 'Texto alternativo do banner',
		},
	},
	required: ['text', 'banner', 'bannerMobile', 'bannerAlt'],
};
