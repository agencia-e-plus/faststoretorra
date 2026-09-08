import { useBreadcrumb } from '../../../../hooks/useBreadcrumb';

/**
 * Retorna o link da categoria do produto (último nível do breadcrumb antes do
 * próprio produto), usado no botão "Ver coleção completa".
 */
const useCollectionUrl = (): string => {
	const { itemListElement = [] } = useBreadcrumb() ?? {};

	const categories = itemListElement.filter(({ item }) => item);
	// O último item do breadcrumb da PDP é o próprio produto.
	const category = categories[categories.length - 2];

	return category?.item ?? '/';
};

export const OutOfStock = () => {
	const collectionUrl = useCollectionUrl();

	return (
		<div className="flex flex-col justify-start gap-y-2">
			<span className="text-neutral-1 text-2xl font-extrabold">Este produto não está mais disponível.</span>
			<span className="text-neutral-2 text-sm">
				Mas não se preocupe! Temos muitas outras opções que você pode gostar.
			</span>

			<a
				href={collectionUrl}
				className="bg-primary-700 hover:bg-primary-500 mt-6 inline-flex items-center justify-center px-4 py-2 text-white transition-colors"
			>
				Ver coleção completa
			</a>
		</div>
	);
};
