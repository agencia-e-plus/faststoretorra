/**
 * Deco section for `ThreeBannerGrid`. The exported `Props` interface IS the CMS
 * schema — `deco schema` writes `.deco/schema.gen.json` from these types. Edit the types
 * here to change the section's CMS form; do not replace `Props` with
 * React.ComponentProps or Parameters<typeof ThreeBannerGrid>.
 */
import type { ComponentType } from 'react';

import { ThreeBannerGrid } from '../components/sections/three-banner-grid';

/**
 * @title Three Banner Grid - Lojas Torra
 */
export interface Props {
	/**
	 * @title Propriedades da seção
	 */
	sectionProps?: {
		/**
		 * @title Margens mobile
		 * @description Margens da seção para dispositivos móveis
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
		 * @description Margens da seção para dispositivos desktop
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
	 * @title Primeira imagem
	 */
	OneImage: {
		/**
		 * @title Imagem
		 * @format image-uri
		 */
		src: string;
		/**
		 * @title Largura (px)
		 */
		width: number;
		/**
		 * @title Altura (px)
		 */
		height: number;
		/**
		 * @title Link
		 */
		href?: string;
		/**
		 * @title Abrir em nova aba
		 */
		external?: boolean;
	};
	/**
	 * @title Segunda imagem
	 */
	TwoImage: {
		/**
		 * @title Imagem
		 * @format image-uri
		 */
		src: string;
		/**
		 * @title Largura (px)
		 */
		width: number;
		/**
		 * @title Altura (px)
		 */
		height: number;
		/**
		 * @title Link
		 */
		href?: string;
		/**
		 * @title Abrir em nova aba
		 */
		external?: boolean;
	};
	/**
	 * @title Terceira imagem
	 */
	ThreeImage: {
		/**
		 * @title Imagem
		 * @format image-uri
		 */
		src: string;
		/**
		 * @title Largura (px)
		 */
		width: number;
		/**
		 * @title Altura (px)
		 */
		height: number;
		/**
		 * @title Link
		 */
		href?: string;
		/**
		 * @title Abrir em nova aba
		 */
		external?: boolean;
	};
	/**
	 * @title Imagem principal na esquerda
	 */
	mainImageOnLeft?: boolean;
}

// FastStore component types describe their internal runtime contract and may
// require fields that its CMS schema leaves optional. Keep that mismatch at
// this private bridge; Deco must only see the schema-derived Props above.
const FastStoreSection = ThreeBannerGrid as unknown as ComponentType<Props>;

export default function ThreeBannerGridSection(props: Props) {
	return <FastStoreSection {...props} />;
}
