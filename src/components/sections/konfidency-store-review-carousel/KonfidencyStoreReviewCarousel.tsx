import { Section, SectionProps } from '../../ui/Section';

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
