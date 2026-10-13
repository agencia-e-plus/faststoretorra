/** SKU assinado no JWT do Pricing Fallback (`data.id`). */
export function priceTokenSkuId(token?: string | null): string | null {
	if (!token) return null;

	const segment = token.split('.')[1];
	if (!segment) return null;

	try {
		const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
		const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), '=');
		const payload = JSON.parse(atob(padded)) as { data?: { id?: string | number } };
		const id = payload.data?.id;
		return id == null || id === '' ? null : String(id);
	} catch {
		return null;
	}
}

/** O checkout recusa a linha quando o token pertence a outro SKU. */
export function priceTokenForSku(token: string | null | undefined, skuId: string): string | null {
	if (!token || !skuId) return null;
	return priceTokenSkuId(token) === skuId ? token : null;
}
