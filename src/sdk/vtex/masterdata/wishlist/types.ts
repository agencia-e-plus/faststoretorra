/** Item dentro de `ListItemsWrapper[].ListItems` no Master Data. */
export type WishlistStoredItem = {
	Id: number;
	ProductId: string;
	Sku: string;
	Title?: string | null;
};

/** Uma lista nomeada dentro de `ListItemsWrapper`. A loja usa `Name: "Wishlist"`. */
export type WishlistStoredList = {
	Name: string;
	IsPublic?: boolean;
	ListItems?: WishlistStoredItem[];
};

/** Documento da entidade `wishlist`: um por e-mail. */
export type WishlistDocument = {
	id?: string;
	email: string;
	ListItemsWrapper?: WishlistStoredList[];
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
