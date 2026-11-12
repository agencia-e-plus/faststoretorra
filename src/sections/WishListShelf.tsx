/**
 * Deco section for `WishListShelf`. The exported `Props` interface IS the CMS
 * schema — Deco infers `.deco/meta.gen.json` from these types.
 */
import type { ComponentType } from 'react';

import { WishListShelf } from '../components/sections/wishlist-shelf';

/**
 * @title Vitrine de Favoritos - Lojas Torra
 * @description Mostra os produtos que o usuário logado salvou na lista de favoritos. Não aparece para visitantes ou quando a lista está vazia.
 */
export interface Props {
	/**
	 * @title Propriedades da seção
	 */
	sectionProps?: {
		/**
		 * @title Margens mobile
		 */
		mobile?: {
			/**
			 * @title Margem superior
			 * @default 0px
			 */
			marginTop?: string;
			/**
			 * @title Margem inferior
			 * @default 0px
			 */
			marginBottom?: string;
		};
		/**
		 * @title Margens desktop
		 */
		desktop?: {
			/**
			 * @title Margem superior
			 * @default 0px
			 */
			marginTop?: string;
			/**
			 * @title Margem inferior
			 * @default 0px
			 */
			marginBottom?: string;
		};
	};
	/**
	 * @title Título
	 * @default Seus favoritos
	 */
	title?: string;
	/**
	 * @title Quantidade de produtos
	 * @default 8
	 */
	quantity?: number;
	/**
	 * @title Exibir como carrossel
	 * @description Desmarcado exibe em grade (2 colunas mobile, 4 desktop).
	 * @default true
	 */
	carousel?: boolean;
	/**
	 * @title ID da lista (analytics)
	 */
	itemListId?: string;
	/**
	 * @title Nome da lista (analytics)
	 */
	itemListName?: string;
}

const FastStoreSection = WishListShelf as unknown as ComponentType<Props>;

export default function WishListShelfSection(props: Props) {
	return <FastStoreSection {...props} />;
}
