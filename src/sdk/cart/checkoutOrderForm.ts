const CHECKOUT_COOKIE = 'checkout.vtex.com';

/** Valor que o `validateCart` do FastStore lê: `cookie.split('=')[1]`. */
export function checkoutOrderFormCookieValue(orderFormId: string) {
	return `__ofid=${orderFormId}`;
}

/**
 * O resolver ignora `order.orderNumber` e usa este cookie. Sem ele, cada
 * `validateCart` cria um orderForm novo, sem `cartEtag`, e devolve a sacola
 * vazia antes de incluir o item.
 */
export function rememberCheckoutOrderForm(orderFormId: string) {
	if (typeof document === 'undefined' || !orderFormId) return;

	const prefix = `${CHECKOUT_COOKIE}=`;
	const expected = checkoutOrderFormCookieValue(orderFormId);
	const current = document.cookie
		.split('; ')
		.find((part) => part.startsWith(prefix))
		?.slice(prefix.length);

	if (current && decodeURIComponent(current) === expected) return;

	document.cookie = `${prefix}${expected}; path=/; SameSite=Lax`;
}
