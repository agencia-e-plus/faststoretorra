/**
 * Deco section for `AboutUs`. The exported `Props` interface IS the CMS
 * schema — `deco schema` writes `.deco/schema.gen.json` from these types. Edit the types
 * here to change the section's CMS form; do not replace `Props` with
 * React.ComponentProps or Parameters<typeof AboutUs>.
 */
import type { ComponentType } from 'react';

import { AboutUs } from '../components/sections/institutional/about-us';

/**
 * @title About Us - Lojas Torra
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
	 * @title Seções
	 */
	sections?: Secao[];
	/**
	 * @title Dados de contato
	 * @format rich-text
	 */
	contact: string;
}
/**
 * @title Seção
 */
export interface Secao {
	/**
	 * @title Título
	 */
	title?: string;
	/**
	 * @title Conteúdo
	 * @format rich-text
	 */
	content: string;
	/**
	 * @title Banner
	 * @format image-uri
	 */
	bannerSrc: string;
	/**
	 * @title Banner alt
	 */
	bannerAlt: string;
}

// FastStore component types describe their internal runtime contract and may
// require fields that its CMS schema leaves optional. Keep that mismatch at
// this private bridge; Deco must only see the schema-derived Props above.
const FastStoreSection = AboutUs as unknown as ComponentType<Props>;

export default function AboutUsSection(props: Props) {
	return <FastStoreSection {...props} />;
}
