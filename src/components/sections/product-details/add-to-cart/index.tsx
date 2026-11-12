import { HTMLAttributes } from 'react';
import { Button } from '../../../ui/Button';
import { useUI } from '../../../../hooks/useUI';
import { twMerge } from 'tailwind-merge';
import { Icon } from '../../../ui/Icon';
import { usePDPContext } from '../../../../hooks/usePDPContext';
import { useCart } from '../../../../hooks/useCart';
import { useBreadcrumb } from '../../../../hooks/useBreadcrumb';
import { getCategoriesFromBreadcrumb } from '../../../../sdk/analytics';
import { getProductPricing } from '../../../../sdk/vtex/product';

export interface PDPAddToCartButtonProps extends HTMLAttributes<HTMLButtonElement> {}

export const PDPAddToCartButton = ({ className, ...props }: PDPAddToCartButtonProps) => {
	const { setShowSizeAlert, setCartVisible } = useUI();
	const { selectedSkuId, product, availableQuantity } = usePDPContext();
	const breadcrumbList = useBreadcrumb();
	const { addItem, isSyncing, items } = useCart();

	const handleAddToCart = async () => {
		if (!product || isSyncing) return;

		if (!selectedSkuId) {
			setShowSizeAlert(Date.now());
			return;
		}

		if (availableQuantity === 0) return;

		const sellerId = getProductPricing(product).defaultOffer?.seller?.identifier ?? '1';
		const quantityBefore =
			items.find(
				(item) => item.itemOffered.sku === selectedSkuId && item.seller.identifier === sellerId,
			)?.quantity ?? 0;

		const next = await addItem(product, selectedSkuId, availableQuantity, {
			categories: getCategoriesFromBreadcrumb({ breadcrumbList, cutLastLevel: true }),
		});

		const quantityAfter =
			next.items.find(
				(item) => item.itemOffered.sku === selectedSkuId && item.seller.identifier === sellerId,
			)?.quantity ?? 0;

		if (quantityAfter > quantityBefore) {
			setCartVisible(true);
		}
	};

	return (
		<Button
			className={twMerge(
				'bg-success-700 hover:bg-success-600 flex h-12 w-full items-center justify-center gap-2 font-bold text-white transition-colors lg:max-w-[392px]',
				className,
			)}
			{...props}
			loading={isSyncing}
			onClick={handleAddToCart}
		>
			<Icon id="Bag" size={22} />
			Comprar
		</Button>
	);
};
