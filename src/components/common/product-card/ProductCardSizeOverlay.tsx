import { useEffect, useMemo, useState } from 'react';
import { twMerge } from 'tailwind-merge';

import { SIZE_ORDER } from '../../../constants';
import { useCart } from '../../../hooks/useCart';
import { useUI } from '../../../hooks/useUI';
import { Product, getProductSizes } from '../../../sdk/vtex/product';
import type { AddToCartAnalyticsContext } from '../../../sdk/analytics';
import { Button } from '../../ui/Button';
import type { ProductCardSelectItemList } from './selectItemList';

export interface ProductCardSizeOverlayProps {
	product: Product;
	isAvailable: boolean;
	selectItemList?: ProductCardSelectItemList;
	index?: number;
}

export const ProductCardSizeOverlay = ({
	product,
	isAvailable,
	selectItemList,
	index,
}: ProductCardSizeOverlayProps) => {
	const sizes = useMemo(() => getProductSizes(product), [product.id]);
	const { addItem, isSyncing } = useCart();
	const { setCartVisible } = useUI();

	const availableSizes = useMemo(
		() =>
			sizes
				.filter(({ inStock }) => inStock)
				.sort((a, b) => SIZE_ORDER.indexOf(a.size) - SIZE_ORDER.indexOf(b.size)),
		[sizes],
	);

	const [selectedSkuId, setSelectedSkuId] = useState<string | null>(null);

	useEffect(() => {
		const available = getProductSizes(product)
			.filter(({ inStock }) => inStock)
			.sort((a, b) => SIZE_ORDER.indexOf(a.size) - SIZE_ORDER.indexOf(b.size));

		setSelectedSkuId(available.length === 1 ? (available[0]?.skuId ?? null) : null);
	}, [product.id]);

	if (sizes.length === 0) return null;

	const handleSizeClick = (event: React.MouseEvent, skuId: string) => {
		event.preventDefault();
		event.stopPropagation();
		setSelectedSkuId(skuId);
	};

	const handleAddToCart = async (event: React.MouseEvent) => {
		event.preventDefault();
		event.stopPropagation();
		if (!selectedSkuId || isSyncing) return;

		const analytics: AddToCartAnalyticsContext | undefined = selectItemList
			? {
					index,
					item_list_id: selectItemList.id,
					item_list_name: selectItemList.name,
					categories: selectItemList.categories,
				}
			: undefined;

		await addItem(product, selectedSkuId, undefined, analytics);
		setCartVisible(true);
	};

	return (
		<div className="absolute bottom-0 z-40 hidden w-full flex-col gap-4 bg-white/80 px-2 py-4 backdrop-blur-[2px] sm:group-hover/slide:flex">
			{availableSizes.length > 0 ? (
				<ul className="flex flex-wrap items-center justify-center gap-2 px-2">
					{availableSizes.map(({ size, skuId }) => {
						const isSelected = skuId === selectedSkuId;

						return (
							<li key={skuId}>
								<Button
									type="button"
									disabled={isSelected}
									onClick={(event) => handleSizeClick(event, skuId)}
									className={twMerge(
										'border-neutral-3 text-neutral-1 font-lato hover:border-neutral-1 h-[35px] border bg-transparent p-2 px-2 text-sm font-semibold',
										'disabled:bg-primary-700 disabled:cursor-default disabled:border-none disabled:text-white',
									)}
								>
									{size}
								</Button>
							</li>
						);
					})}
				</ul>
			) : null}

			{selectedSkuId ? (
				<Button
					type="button"
					loading={isSyncing}
					onClick={handleAddToCart}
					className="bg-success-700 hover:bg-success-600 font-lato mx-auto h-[33px] w-full max-w-[183px] border-transparent px-3 text-sm font-bold text-white transition-colors"
				>
					Comprar
				</Button>
			) : isAvailable ? (
				<strong className="text-neutral-2 font-lato text-center text-sm">Selecione o tamanho</strong>
			) : null}
		</div>
	);
};
