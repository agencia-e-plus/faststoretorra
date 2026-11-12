/**
 * Deco section for `BannerWithForm`. The exported `Props` interface IS the CMS
 * schema — `deco schema` writes `.deco/schema.gen.json` from these types. Edit the types
 * here to change the section's CMS form; do not replace `Props` with
 * React.ComponentProps or Parameters<typeof BannerWithForm>.
 */
import type { ComponentType } from 'react';

import { BannerWithForm } from '../components/sections/banner-with-form';

/**
 * @title Banner With Form - Lojas Torra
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
	 * @title Imagem de fundo
	 * @format image-uri
	 */
	backgroundSrc: string;
	/**
	 * @title Cor de fundo
	 */
	backgroundcolor?: {
		/**
		 * @title Cor (hex)
		 */
		text?: string;
	};
	/**
	 * @title Altura desktop (px)
	 */
	desktopHeight?: number;
	/**
	 * @title Altura mobile (px)
	 */
	mobileHeight?: number;
	/**
	 * @title Banner
	 */
	banner: {
		/**
		 * @title Imagem
		 * @format image-uri
		 */
		src: string;
		/**
		 * @title Texto alternativo
		 */
		alt: string;
		/**
		 * @title Largura (px)
		 */
		width: number;
		/**
		 * @title Altura (px)
		 */
		height: number;
	};
	/**
	 * @title Título do formulário
	 * @format rich-text
	 */
	title: string;
	/**
	 * @title Menu superior
	 */
	active?: {
		/**
		 * @title Exibir menu
		 */
		status?: 'sim' | 'nao';
	};
}

// FastStore component types describe their internal runtime contract and may
// require fields that its CMS schema leaves optional. Keep that mismatch at
// this private bridge; Deco must only see the schema-derived Props above.
const FastStoreSection = BannerWithForm as unknown as ComponentType<Props>;

export default function BannerWithFormSection(props: Props) {
	return <FastStoreSection {...props} />;
}
