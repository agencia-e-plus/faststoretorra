import { useRouter } from 'next/router';
import { useSearchResultContext } from '../SearchResultContext';
import { Button } from '../../../ui/Button';
import { getSearchPageHref } from '../../../../sdk/search/searchPageUrl';

declare global {
	interface Window {
		konfidencyLoader?: {
			load: () => void;
			loadShowcase: () => void;
			attachAllReviews: () => void;
		};
	}
}

const seoPathFromAsPath = (asPath: string) => {
	const url = new URL(asPath, 'http://localhost');
	const sort = url.searchParams.get('sort');
	const clean = new URL(url.pathname, 'http://localhost');
	if (sort) clean.searchParams.set('sort', sort);
	return `${clean.pathname}${clean.search}`;
};

export const InfiniteScrollNextButton = () => {
	const { asPath } = useRouter();
	const { isLoadingMore, isLoadingPrevious, loadNextProducts, hasNextPage, nextPage } = useSearchResultContext();
	const href = getSearchPageHref(seoPathFromAsPath(asPath), nextPage);

	if (!hasNextPage) return null;

	return (
		<Button
			aria-label="Botão para ver mais produtos"
			loading={isLoadingMore}
			disabled={isLoadingMore || isLoadingPrevious}
			onClick={() => {
				loadNextProducts();

				if ('konfidencyLoader' in window) {
					// window.konfidencyLoader.loadShowcase();
				}
			}}
			className="bg-primary-700 hover:bg-primary-500 group h-12 w-52 font-semibold text-white transition-colors"
		>
			<a
				href={href}
				target="_self"
				rel="next"
				title={`Veja a ${nextPage + 1}ª página do nosso catalogo`}
				className="pointer-events-none"
				onClick={(e) => e.preventDefault()}
			>
				<div className="flex items-center justify-center">+ Ver mais produtos</div>
			</a>
		</Button>
	);
};
