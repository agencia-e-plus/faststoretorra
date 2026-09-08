'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { CartButton } from './CartButton';
import { useUI } from '../../../../hooks/useUI';

const CartBody = dynamic(() => import('./CartBody').then((module) => module.CartBody), {
	ssr: false,
});

/** Ícone do carrinho — pode aparecer em mobile e desktop. */
export const Cart = () => {
	return <CartButton />;
};

/** Drawer do minicart — deve existir uma única instância no Header. */
export const CartDrawer = () => {
	const cartVisible = useUI((state) => state.cartVisible);
	const [cartHasOpened, setCartHasOpened] = useState(false);

	useEffect(() => {
		if (cartVisible) setCartHasOpened(true);
	}, [cartVisible]);

	return cartHasOpened ? <CartBody /> : null;
};
