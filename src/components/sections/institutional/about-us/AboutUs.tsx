import { Image } from '../../../ui/Image';
import { RichText } from '../../../ui/RichText';
import { Section, SectionProps, SectionSchema } from '../../../ui/Section';
import { ABOUT_US_MOCK } from './about-us.mock';

export interface AboutUsSectionItem {
	title?: string;
	content: string;
	bannerSrc: string;
	bannerAlt: string;
}

export interface AboutUsProps {
	sectionProps: SectionProps;
	sections?: AboutUsSectionItem[];
	contact: string;
}

const AboutUsSectionItemSchema: SchemaObject<AboutUsSectionItem> = {
	type: 'object',
	title: 'Seção',
	properties: {
		title: {
			type: 'string',
			title: 'Título',
		},
		content: {
			type: 'string',
			title: 'Conteúdo',
			widget: { 'ui:widget': 'draftjs-rich-text' },
		},
		bannerSrc: {
			type: 'string',
			title: 'Banner',
			widget: { 'ui:widget': 'media-gallery' },
		},
		bannerAlt: {
			type: 'string',
			title: 'Banner alt',
		},
	},
	required: ['content', 'bannerSrc', 'bannerAlt'],
};

export const AboutUs = ({ sectionProps, sections = [], contact }: AboutUsProps) => {
	return (
		<Section {...sectionProps}>
			<div className="mx-auto flex w-full max-w-[1220px] flex-col items-center px-5 pb-12 xl:px-0">
				{sections.map(({ title, content, bannerSrc, bannerAlt }, index) =>
					index % 2 === 0 ? (
						<div
							key={`${bannerSrc}-${index}`}
							className="relative mt-[23px] flex w-full flex-col items-center justify-between lg:flex-row lg:items-center"
						>
							<div className="flex flex-col items-center lg:items-start">
								<h2 className="font-lato text-neutral-0 mt-[48px] text-[32px] leading-none font-extrabold">
									{title}
								</h2>
								<div className="border-neutral-4 relative -z-10 mt-[15px] mb-8 w-full border-b lg:absolute lg:top-[80px] lg:w-[548px]" />
								<div className="bottom-[49px] left-0 z-20 w-full max-w-[680px] rounded-[12px] bg-white/90 px-6 py-4">
									<RichText
										content={content}
										className="font-lato text-neutral-1 [&_h3]:text-neutral-0 leading-[23px] [&_h3]:text-[18px] [&_h3]:font-extrabold"
									/>
								</div>
							</div>
							<Image
								src={bannerSrc}
								alt={bannerAlt}
								width={654}
								height={425}
								className="rounded-[10px]"
							/>
						</div>
					) : (
						<div
							key={`${bannerSrc}-${index}`}
							className="relative mt-[56px] flex w-full flex-col items-center justify-between lg:flex-row lg:items-start"
						>
							<Image
								src={bannerSrc}
								alt={bannerAlt}
								width={654}
								height={425}
								className="order-last rounded-[10px] lg:order-first"
							/>
							<div className="flex flex-col items-center lg:items-end">
								<h2 className="font-lato text-neutral-0 text-[32px] leading-none font-extrabold">
									{title}
								</h2>
								<div className="border-neutral-4 relative -z-10 mt-[15px] mb-8 w-full border-b lg:absolute lg:top-[35px] lg:w-[548px]" />
								<div className="right-0 bottom-2 z-20 w-full max-w-[680px] rounded-[12px] bg-white/90 px-6 py-4 lg:absolute">
									<RichText
										content={content}
										className="font-lato text-neutral-1 [&_strong]:text-primary-700 leading-[23px] [&_ul]:ml-[20px] [&_ul]:list-disc"
									/>
								</div>
							</div>
						</div>
					),
				)}

				<div className="mt-[56px]">
					<RichText
						content={contact}
						className="font-lato text-neutral-1 [&_strong]:text-neutral-0 [&_strong]:text-[18px]"
					/>
				</div>
			</div>
		</Section>
	);
};

export const AboutUsSchema: SchemaObject<AboutUsProps> = {
	type: 'object',
	title: 'About Us - Lojas Torra',
	default: ABOUT_US_MOCK,
	properties: {
		sectionProps: SectionSchema,
		sections: {
			type: 'array',
			title: 'Seções',
			items: AboutUsSectionItemSchema,
		},
		contact: {
			type: 'string',
			title: 'Dados de contato',
			widget: { 'ui:widget': 'draftjs-rich-text' },
		},
	},
	required: ['contact'],
};
