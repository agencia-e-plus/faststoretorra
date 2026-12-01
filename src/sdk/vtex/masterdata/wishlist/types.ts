/** Item dentro de `ListItemsWrapper[].ListItems` no Master Data. */
export type WishlistStoredItem = {
	Id: number;
	ProductId: string;
	Sku: string;
	Title?: string | null;
	/** `cart` quando o item entrou automaticamente ao ir para o carrinho. Ausente = favorito manual. */
	Source?: WishlistItemSource | null;
	/** ISO da inclusão; usado para achar pedidos feitos depois dela. */
	AddedAt?: string | null;
};

export type WishlistItemSource = 'favorite' | 'cart';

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
	source: WishlistItemSource;
};

export type NormalizedWishlist = {
	id: string | null;
	userId: string;
	items: WishlistItem[];
};
