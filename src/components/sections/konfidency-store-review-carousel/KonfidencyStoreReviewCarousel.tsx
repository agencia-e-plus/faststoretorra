import { Section, SectionProps, SectionSchema } from '../../ui/Section';

export interface KonfidencyStoreReviewCarouselProps {
	sectionProps: SectionProps;
}

export const KonfidencyStoreReviewCarousel = (props: KonfidencyStoreReviewCarouselProps) => {
	const { sectionProps } = props;

	return (
		<Section {...sectionProps}>
			<div className="konfidency-storeReviewCarousel pt-20" />
		</Section>
	);
};

export const KonfidencyStoreReviewCarouselSchema: SchemaObject<KonfidencyStoreReviewCarouselProps> = {
	type: 'object',
	title: 'Konfidency Store Review Carousel - Lojas Torra',
	properties: {
		sectionProps: SectionSchema,
	},
};
