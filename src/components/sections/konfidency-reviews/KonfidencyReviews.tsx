import { useEffect } from 'react';

import { usePDPContext } from '../../../hooks/usePDPContext';
import { Section, SectionProps } from '../../ui/Section';

export interface KonfidencyReviewsProps {
	sectionProps: SectionProps;
	skipLazyLoadingSection?: boolean;
}

export const KonfidencyReviews = (props: KonfidencyReviewsProps) => {
	const { sectionProps } = props;
	const { product } = usePDPContext();
	const productGroupID = product?.isVariantOf?.productGroupID;

	// Garante re-anexo dos widgets ao montar a seção (loader já pode ter rodado antes do mount).
	useEffect(() => {
		if (!productGroupID) return;
		window.konfidencyLoader?.load?.();
	}, [productGroupID]);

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
