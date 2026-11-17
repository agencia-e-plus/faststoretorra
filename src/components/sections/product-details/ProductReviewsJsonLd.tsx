import { usePDP } from '@faststore/core';
import { storeUrl } from '../../../../discovery.config';
import type { ReviewsSummary } from '../../../sdk/konfidency/reviews';

type PDPReviewsData = {
	data?: {
		product?: {
			name?: string;
			isVariantOf?: { name?: string };
			seo?: { canonical?: string };
			reviewsSummary?: ReviewsSummary | null;
		};
	};
};

/**
 * Complements the core `Product` JSON-LD (same `@id`, so crawlers merge them) with
 * `aggregateRating` + `review` from Konfidency, resolved server-side by the BFF.
 * Rendered only when the product has reviews — empty ratings are invalid schema.
 */
export const ProductReviewsJsonLd = () => {
	const { data } = usePDP() as PDPReviewsData;
	const product = data?.product;
	const summary = product?.reviewsSummary;
	if (!product || !summary?.reviewCount) return null;

	const canonical = `${storeUrl.replace(/\/$/, '')}${product.seo?.canonical ?? ''}`;
	const jsonLd = {
		'@context': 'https://schema.org',
		'@type': 'Product',
		'@id': canonical,
		name: product.isVariantOf?.name ?? product.name,
		aggregateRating: {
			'@type': 'AggregateRating',
			ratingValue: summary.ratingValue,
			reviewCount: summary.reviewCount,
			bestRating: 5,
			worstRating: 1,
		},
		review: summary.reviews.map((review) => ({
			'@type': 'Review',
			author: { '@type': 'Person', name: review.author },
			datePublished: review.datePublished,
			reviewBody: review.reviewBody,
			reviewRating: { '@type': 'Rating', ratingValue: review.ratingValue, bestRating: 5, worstRating: 1 },
		})),
	};

	return (
		<script
			type="application/ld+json"
			dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
		/>
	);
};
