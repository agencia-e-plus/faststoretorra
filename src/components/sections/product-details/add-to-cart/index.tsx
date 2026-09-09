import { HTMLAttributes } from 'react';
import { Button } from '../../../ui/Button';
import { useUI } from '../../../../hooks/useUI';
import { twMerge } from 'tailwind-merge';
import { Icon } from '../../../ui/Icon';
import { usePDPContext } from '../../../../hooks/usePDPContext';
import { useCart } from '../../../../hooks/useCart';

export interface PDPAddToCartButtonProps extends HTMLAttributes<HTMLButtonElement> {}

export const PDPAddToCartButton = ({ className, ...props }: PDPAddToCartButtonProps) => {
	const { setShowSizeAlert, setCartVisible } = useUI();
	const { selectedSkuId, product, availableQuantity } = usePDPContext();
	const { addItem } = useCart();

	const handleAddToCart = () => {
		if (!product) return;

		if (!selectedSkuId) {
			setShowSizeAlert(Date.now());
			return;
		}
		addItem(product, selectedSkuId, availableQuantity);
		setCartVisible(true);
	};

	return (
		<Button
			className={twMerge(
				'bg-success-700 hover:bg-success-600 flex h-12 w-full items-center justify-center gap-2 font-bold text-white transition-colors lg:max-w-[392px]',
				className,
			)}
			{...props}
			onClick={handleAddToCart}
		>
			<Icon id="Bag" size={22} />
			Comprar
		</Button>
	);
};
