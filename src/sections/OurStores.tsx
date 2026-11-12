/**
 * Deco section for `OurStores`. The exported `Props` interface IS the CMS
 * schema — `deco schema` writes `.deco/schema.gen.json` from these types. Edit the types
 * here to change the section's CMS form; do not replace `Props` with
 * React.ComponentProps or Parameters<typeof OurStores>.
 */
import type { ComponentType } from 'react';

import { OurStores } from '../components/sections/our-stores';

/**
 * @title Our Stores - Lojas Torra
 * @default {"sectionProps":{},"alt":"Background","mobile":"/images/our-stores/hero-mobile.webp","desktop":"/images/our-stores/hero-desktop.webp","preload":true}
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
	 * @title Pré-carregar imagem
	 * @default true
	 */
	preload?: boolean;
	/**
	 * @title Imagem mobile
	 * @format image-uri
	 */
	mobile: string;
	/**
	 * @title Imagem desktop
	 * @format image-uri
	 */
	desktop: string;
	/**
	 * @title Texto alternativo da imagem
	 */
	alt: string;
}

// FastStore component types describe their internal runtime contract and may
// require fields that its CMS schema leaves optional. Keep that mismatch at
// this private bridge; Deco must only see the schema-derived Props above.
const FastStoreSection = OurStores as unknown as ComponentType<Props>;

export default function OurStoresSection(props: Props) {
	return <FastStoreSection {...props} />;
}
