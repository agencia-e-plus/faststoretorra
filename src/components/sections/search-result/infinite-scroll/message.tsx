import { useSearchResultContext } from '../SearchResultContext';

export const InfiniteScrollMessage = () => {
	const { totalCount, products } = useSearchResultContext();
	const loadedItems = products.length > 0 ? products.length : 0;

	return (
		<div className="row-start-1 mt-2 flex flex-col items-center justify-center lg:col-start-3 lg:items-center">
			<span className="text-sm font-normal text-black">
				Você está visualizando <strong className="text-primary-700 font-bold">{loadedItems} produtos</strong> de
				{'  '}
				<strong className="text-primary-700 font-bold">{totalCount} produtos</strong>
			</span>
		</div>
	);
};
