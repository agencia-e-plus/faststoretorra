import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';

import { useUI } from '../../../../hooks/useUI';
import { installViewCartTracking } from '../../../../sdk/analytics/viewCart';
import { CartButton } from './CartButton';

installViewCartTracking();

/**
 * O corpo do minicart (itens, cupom, simulação de frete, Drawer) só é baixado e montado quando o
 * carrinho abre pela primeira vez. Antes ele hidratava em toda página, somando bootup de JS e
 * trabalho na main thread sem nada visível. Depois de aberto, fica montado.
 */
const CartBody = dynamic(() => import(/* webpackChunkName: "CartBody" */ './CartBody').then((m) => m.CartBody), {
	ssr: false,
});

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
	const cartVisible = useUI((state) => state.cartVisible);
	const [activated, setActivated] = useState(cartVisible);

	useEffect(() => {
		if (cartVisible) setActivated(true);
	}, [cartVisible]);

	if (!activated) return null;

	return <CartBody disableTrinioCheckout={disableTrinioCheckout} checkoutHref={checkoutHref} />;
};
