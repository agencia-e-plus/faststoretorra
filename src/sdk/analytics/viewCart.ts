import { cartStore_unstable } from '@faststore/core/experimental';

import { useUI } from '../../hooks/useUI';
import { sendViewCartEvent, type AnalyticsCartItem } from './events';

const globalScope = globalThis as typeof globalThis & { __torraViewCartTracking?: boolean };

/**
 * `view_cart` quando o minicart abre (transição fechado → aberto), com os itens atuais.
 *
 * Coalesce as mudanças do store num microtask: o botão da sacola faz `closeAll()` +
 * `setCartVisible(true)` no mesmo tick, e esse botão também existe dentro do drawer aberto —
 * sem isso, cada clique nele contaria uma nova visualização.
 * `begin_checkout` é disparado pelo callback do Trinio Checkout Express.
 */
export function installViewCartTracking() {
	if (typeof window === 'undefined' || globalScope.__torraViewCartTracking) return;
	globalScope.__torraViewCartTracking = true;

	let lastVisible = false;
	let pending = false;

	const evaluate = () => {
		pending = false;
		const visible = useUI.getState().cartVisible;

		if (visible && !lastVisible) {
			const { items = [] } = (cartStore_unstable.read() ?? {}) as unknown as { items?: AnalyticsCartItem[] };
			sendViewCartEvent(items);
		}

		lastVisible = visible;
	};

	useUI.subscribe(() => {
		if (pending) return;
		pending = true;
		queueMicrotask(evaluate);
	});

	evaluate();
}
