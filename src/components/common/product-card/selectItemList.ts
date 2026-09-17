/** Contexto da lista (GA4 `select_item` / `add_to_cart`) — omitir em cards fora de vitrine/PLP. */
export interface ProductCardSelectItemList {
	id: string;
	name: string;
	categories?: string[];
}
