/**
 * Deco section for `Wishlist`. The exported `Props` interface IS the CMS
 * schema — Deco infers `.deco/meta.gen.json` from these types.
 */
import type { ComponentType } from 'react';

import { Wishlist } from '../components/sections/wishlist';

/** @title Wishlist - Lojas Torra */
export interface Props {
	/**
	 * @title Skip lazy loading
	 * @description Inclui o HTML da seção no documento inicial (SSR/SSG), sem ViewportObserver.
	 * @default true
	 */
	skipLazyLoadingSection?: boolean;
	/**
	 * @title Propriedades da seção
	 */
	sectionProps?: {
		/**
		 * @title Margens mobile
		 */
		mobile?: {
			/** @title Margem superior @default 0px */
			marginTop?: string;
			/** @title Margem inferior @default 0px */
			marginBottom?: string;
		};
		/**
		 * @title Margens desktop
		 */
		desktop?: {
			/** @title Margem superior @default 0px */
			marginTop?: string;
			/** @title Margem inferior @default 0px */
			marginBottom?: string;
		};
	};
	/** @title Título @default Favoritos */
	title?: string;
	/** @title Título da lista vazia */
	emptyTitle?: string;
	/** @title Mensagem da lista vazia */
	emptyMessage?: string;
	/** @title Título para visitante */
	loginTitle?: string;
	/** @title Mensagem para visitante */
	loginMessage?: string;
	/** @title Texto do botão de login @default Entrar */
	loginLabel?: string;
	/** @title Link do botão de login */
	loginHref?: string;
	/** @title Título dos itens que vieram do carrinho @default Você já colocou no carrinho */
	cartTitle?: string;
}

const FastStoreSection = Wishlist as ComponentType<Props>;

export default function WishlistSection(props: Props) {
	return <FastStoreSection {...props} />;
}
