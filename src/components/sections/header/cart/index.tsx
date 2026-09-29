import { CartButton } from './CartButton';
import { CartBody } from './CartBody';

/** Ícone do carrinho — pode aparecer em mobile e desktop. */
export const Cart = () => {
	return <CartButton />;
};

/** Drawer do minicart — deve existir uma única instância no Header. */
export const CartDrawer = ({
	disableTrinioCheckout,
	checkoutHref,
}: {
	disableTrinioCheckout?: boolean;
	checkoutHref?: string;
}) => {
	return <CartBody disableTrinioCheckout={disableTrinioCheckout} checkoutHref={checkoutHref} />;
};
