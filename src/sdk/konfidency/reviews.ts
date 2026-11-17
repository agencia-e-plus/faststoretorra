// Konfidency public reviews API (the same one the client loader widgets call).
// Used server-side only, to put `aggregateRating` + `review` in the PDP JSON-LD.
const API_URL = 'https://reviews-api.konfidency.com.br/lojastorra';
const TIMEOUT_MS = 1500;
const MAX_REVIEWS = 5;

type KonfidencyReview = {
	name?: string;
	text?: string;
	rating?: number;
	created?: string;
};

type KonfidencySummary = {
	reviews?: Array<{
		aggregateRating?: number;
		reviewCount?: number;
		reviews?: KonfidencyReview[];
	}>;
};

export type ReviewsSummary = {
	ratingValue: number;
	reviewCount: number;
	reviews: Array<{ author: string; datePublished: string; reviewBody: string; ratingValue: number }>;
};

export async function fetchReviewsSummary(productGroupID: string): Promise<ReviewsSummary | null> {
	const url = `${API_URL}/${encodeURIComponent(productGroupID)}/summary/helpfulScore,desc?pageSize=${MAX_REVIEWS}&page=1`;
	const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
	if (!response.ok) throw new Error(`Konfidency summary ${response.status}`);

	const data = (await response.json()) as KonfidencySummary;
	const summary = data.reviews?.[0];
	if (!summary?.reviewCount || !summary.aggregateRating) return null;

	const reviews = (summary.reviews ?? [])
		.filter((review) => review.rating && review.name && review.created)
		.slice(0, MAX_REVIEWS)
		.map((review) => ({
			author: review.name!,
			datePublished: review.created!.slice(0, 10),
			reviewBody: review.text ?? '',
			ratingValue: review.rating!,
		}));

	return { ratingValue: summary.aggregateRating, reviewCount: summary.reviewCount, reviews };
}
