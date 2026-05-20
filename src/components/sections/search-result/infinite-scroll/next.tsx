import { useSearchResultContext } from '../../../../hooks/useSearchResultContext';
import { Button } from '../../../ui/Button';

export const InfiniteScrollNextButton = () => {
	const { isLoading, currentPage, loadNextProducts } = useSearchResultContext();
	const anchorLinkSEO = '/feminino?page=2';

	return (
		<Button
			aria-label="Botão para ver mais produtos"
			data-show-skeleton={isLoading ? '' : undefined}
			onClick={async (event) => {
				const target = event.currentTarget as HTMLElement;
				target.setAttribute('data-loading', '');
				try {
					// await fetchNextPage();
					loadNextProducts();
				} finally {
					target.removeAttribute('data-loading');
				}
			}}
			className="bg-primary-700 hover:bg-primary-500 group h-12 w-52 font-semibold text-white transition-colors"
		>
			<a
				href={`/${anchorLinkSEO}`}
				target="_self"
				title={`Veja a ${currentPage + 1}ª página do nosso catalogo`}
				className="pointer-events-none"
				onClick={(e) => e.preventDefault()}
			>
				<div className="flex items-center justify-center">+ Ver mais produtos</div>
			</a>
		</Button>
	);
};
