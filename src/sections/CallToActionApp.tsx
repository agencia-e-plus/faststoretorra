/**
 * Deco section for `CallToActionApp`. The exported `Props` interface IS the CMS
 * schema — `deco schema` writes `.deco/schema.gen.json` from these types. Edit the types
 * here to change the section's CMS form; do not replace `Props` with
 * React.ComponentProps or Parameters<typeof CallToActionApp>.
 */
import type { ComponentType } from 'react';

import { CallToActionApp } from '../components/sections/call-to-action-app';

/**
 * @title Call To Action App - Lojas Torra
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
	 * @title Imagem principal
	 */
	mainImage: {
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
	 * @title Título
	 * @format rich-text
	 */
	title?: string;
	/**
	 * @title Descrição
	 * @format rich-text
	 */
	description?: string;
	/**
	 * @title Imagem principal na esquerda
	 */
	mainImageOnLeft?: boolean;
}

// FastStore component types describe their internal runtime contract and may
// require fields that its CMS schema leaves optional. Keep that mismatch at
// this private bridge; Deco must only see the schema-derived Props above.
const FastStoreSection = CallToActionApp as unknown as ComponentType<Props>;

export default function CallToActionAppSection(props: Props) {
	return <FastStoreSection {...props} />;
}
