import { Section, SectionProps, SectionSchema } from '../../ui/Section';

export interface KonfidencyReviewsProps {
	sectionProps: SectionProps;
	skipLazyLoadingSection?: boolean;
}

export const KonfidencyReviews = (props: KonfidencyReviewsProps) => {
	const { sectionProps } = props;
	return (
		<Section {...sectionProps}>
			<div
				id="content"
				className="group font-lato container-center mx-auto w-full px-5 pb-12 has-[.konfidency-reviews-details:empty]:hidden lg:px-0"
			>
				<div className="border-neutral-4 mx-auto mb-8 w-full border-b lg:w-[861px]" />
				<div className="p:empty:mb-2 p:empty:mt-2 [&>*:empty]:h-5">
					<div className="konfidency-reviews-details" />
				</div>
			</div>
		</Section>
	);
};

export const KonfidencyReviewsSchema: SchemaObject<KonfidencyReviewsProps> = {
	type: 'object',
	title: 'Konfidency Reviews - Lojas Torra',
	properties: {
		skipLazyLoadingSection: {
			type: 'boolean',
			title: 'Skip lazy loading',
			description:
				'Inclui o HTML da seção no documento inicial (SSR/SSG), sem ViewportObserver. Recomendado para seções above-the-fold / SEO.',
			default: true,
		},
		sectionProps: SectionSchema,
	},
};
