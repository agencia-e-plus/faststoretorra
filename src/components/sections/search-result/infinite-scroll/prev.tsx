import { useRouter } from 'next/router';
import { useSearchResultContext } from '../SearchResultContext';
import { Button } from '../../../ui/Button';
import { getSearchPageHref } from '../../../../sdk/search/searchPageUrl';

const seoPathFromAsPath = (asPath: string) => {
	const url = new URL(asPath, 'http://localhost');
	const sort = url.searchParams.get('sort');
	const clean = new URL(url.pathname, 'http://localhost');
	if (sort) clean.searchParams.set('sort', sort);
	return `${clean.pathname}${clean.search}`;
};

export const InfiniteScrollPrevButton = () => {
	const { asPath } = useRouter();
	const { isLoadingMore, isLoadingPrevious, loadPreviousProducts, hasPreviousPage, prevPage } =
		useSearchResultContext();
	const href = getSearchPageHref(seoPathFromAsPath(asPath), prevPage);

	if (!hasPreviousPage) return null;

	return (
		<Button
			aria-label="Botão para ver produtos anteriores"
			loading={isLoadingPrevious}
			disabled={isLoadingMore || isLoadingPrevious}
			onClick={() => {
				loadPreviousProducts();
			}}
			className="bg-primary-700 hover:bg-primary-500 group h-12 w-52 font-semibold text-white transition-colors"
		>
			<a
				href={href}
				target="_self"
				rel="prev"
				title={`Veja a ${prevPage + 1}ª página do nosso catalogo`}
				className="pointer-events-none"
				onClick={(e) => e.preventDefault()}
			>
				<div className="flex items-center justify-center">Ver produtos anteriores</div>
			</a>
		</Button>
	);
};
