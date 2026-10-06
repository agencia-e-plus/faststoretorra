/**
 * Deco section for `DashboardFooter`. The exported `Props` interface IS the CMS
 * schema — `deco schema` writes `.deco/schema.gen.json` from these types. Edit the types
 * here to change the section's CMS form; do not replace `Props` with
 * React.ComponentProps or Parameters<typeof DashboardFooter>.
 */
import type { ComponentType } from 'react';

import { DashboardFooter } from '../components/sections/dashboard-footer';

/**
 * @title Dashboard Footer - Lojas Torra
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
	 * @title Texto de copyright
	 */
	text: string;
	/**
	 * @title Redes sociais
	 */
	socialNetworkImages: RedeSocial[];
}
/**
 * @title Rede social
 */
export interface RedeSocial {
	/**
	 * @title Imagem
	 */
	image: {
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
		 * @title Largura
		 */
		width?: number;
		/**
		 * @title Altura
		 */
		height?: number;
	};
	/**
	 * @title URL
	 */
	url: string;
}

// FastStore component types describe their internal runtime contract and may
// require fields that its CMS schema leaves optional. Keep that mismatch at
// this private bridge; Deco must only see the schema-derived Props above.
const FastStoreSection = DashboardFooter as unknown as ComponentType<Props>;

export default function DashboardFooterSection(props: Props) {
	return <FastStoreSection {...props} />;
}
