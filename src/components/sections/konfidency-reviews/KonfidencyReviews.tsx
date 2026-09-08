import { Section, SectionProps } from '../../ui/Section';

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
				className="group font-lato mx-auto w-full max-w-7xl px-5 pb-12 has-[.konfidency-reviews-details:empty]:hidden lg:px-0"
			>
				<div className="border-neutral-4 mx-auto mb-8 w-full border-b lg:w-full" />
				<div className="p:empty:mb-2 p:empty:mt-2 [&>*:empty]:h-5">
					<div className="konfidency-reviews-details" />
				</div>
			</div>
		</Section>
	);
};
