/** Registro no Master Data (um documento = um item da lista). */
export type WishlistItemDocument = {
	id?: string;
	userId: string;
	productId: string;
	skuId: string;
};

export type WishlistItem = {
	id?: string;
	userId: string;
	productId: string;
	skuId: string;
};

export type NormalizedWishlist = {
	id: string | null;
	userId: string;
	items: WishlistItem[];
};
