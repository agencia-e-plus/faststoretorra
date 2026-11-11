/**
 * Deco section for `BannerCompreERetire`. The exported `Props` interface IS the CMS
 * schema — `deco schema` writes `.deco/schema.gen.json` from these types. Edit the types
 * here to change the section's CMS form; do not replace `Props` with
 * React.ComponentProps or Parameters<typeof BannerCompreERetire>.
 */
import type { ComponentType } from 'react';

import { BannerCompreERetire } from '../components/sections/banner-compre-e-retire';

/**
 * @title Banner Compre E Retire - Lojas Torra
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
	 * @title Texto
	 * @format rich-text
	 */
	text: string;
	/**
	 * @title Banner desktop
	 * @format image-uri
	 */
	banner: string;
	/**
	 * @title Banner mobile
	 * @format image-uri
	 */
	bannerMobile: string;
	/**
	 * @title Texto alternativo do banner
	 */
	bannerAlt: string;
}

// FastStore component types describe their internal runtime contract and may
// require fields that its CMS schema leaves optional. Keep that mismatch at
// this private bridge; Deco must only see the schema-derived Props above.
const FastStoreSection = BannerCompreERetire as unknown as ComponentType<Props>;

export default function BannerCompreERetireSection(props: Props) {
	return <FastStoreSection {...props} />;
}
