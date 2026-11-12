/**
 * Deco section for `BannerFullWidth`. The exported `Props` interface IS the CMS
 * schema — `deco schema` writes `.deco/schema.gen.json` from these types. Edit the types
 * here to change the section's CMS form; do not replace `Props` with
 * React.ComponentProps or Parameters<typeof BannerFullWidth>.
 */
import type { ComponentType } from 'react';

import { BannerFullWidth } from '../components/sections/banner-full-width';

/**
 * @title Banner Full Width - Lojas Torra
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
	 * @title Imagem desktop
	 */
	desktop: {
		/**
		 * @title Imagem
		 * @format image-uri
		 */
		src: string;
		/**
		 * @title Largura (px)
		 */
		width?: number;
	};
	/**
	 * @title Imagem mobile
	 */
	mobile: {
		/**
		 * @title Imagem
		 * @format image-uri
		 */
		src: string;
		/**
		 * @title Largura (px)
		 */
		width?: number;
	};
	/**
	 * @title Texto alternativo
	 */
	alt?: string;
	/**
	 * @title Link de destino
	 */
	href?: string;
}

// FastStore component types describe their internal runtime contract and may
// require fields that its CMS schema leaves optional. Keep that mismatch at
// this private bridge; Deco must only see the schema-derived Props above.
const FastStoreSection = BannerFullWidth as unknown as ComponentType<Props>;

export default function BannerFullWidthSection(props: Props) {
	return <FastStoreSection {...props} />;
}
