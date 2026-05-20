import { useSearchResultContext } from '../../../../hooks/useSearchResultContext';

export const InfiniteScrollMessage = () => {
	const { isLoading, totalCount, itemsPerPage, currentPage } = useSearchResultContext();
	const loadedItems = (currentPage + 1) * itemsPerPage;

	return (
		<div
			data-show-skeleton={isLoading ? '' : undefined}
			className="row-start-1 mt-2 flex flex-col items-center justify-center lg:col-start-3 lg:items-center"
		>
			<span className="text-sm font-normal text-black">
				Você está visualizando <strong className="text-primary-700 font-bold">{loadedItems} produtos</strong> de
				{'  '}
				<strong className="text-primary-700 font-bold">{totalCount} produtos</strong>
			</span>
		</div>
	);
};
