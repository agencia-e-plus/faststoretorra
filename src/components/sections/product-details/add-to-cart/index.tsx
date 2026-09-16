import { HTMLAttributes } from 'react';
import { Button } from '../../../ui/Button';
import { useUI } from '../../../../hooks/useUI';
import { twMerge } from 'tailwind-merge';
import { Icon } from '../../../ui/Icon';
import { usePDPContext } from '../../../../hooks/usePDPContext';
import { useCart } from '../../../../hooks/useCart';
import { useBreadcrumb } from '../../../../hooks/useBreadcrumb';
import { getCategoriesFromBreadcrumb } from '../../../../sdk/analytics';

export interface PDPAddToCartButtonProps extends HTMLAttributes<HTMLButtonElement> {}

export const PDPAddToCartButton = ({ className, ...props }: PDPAddToCartButtonProps) => {
	const { setShowSizeAlert, setCartVisible } = useUI();
	const { selectedSkuId, product, availableQuantity } = usePDPContext();
	const breadcrumbList = useBreadcrumb();
	const { addItem, isSyncing } = useCart();

	const handleAddToCart = async () => {
		if (!product || isSyncing) return;

		if (!selectedSkuId) {
			setShowSizeAlert(Date.now());
			return;
		}

		const next = await addItem(product, selectedSkuId, availableQuantity, {
			categories: getCategoriesFromBreadcrumb({ breadcrumbList, cutLastLevel: true }),
			view: {
				id: 'product_details',
				name: 'Página de Produto',
				pageType: 'PDP',
			},
		});
		if (next.items.length > 0) {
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
