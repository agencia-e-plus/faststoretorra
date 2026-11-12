/**
 * Deco section for `Newsletter`. The exported `Props` interface IS the CMS
 * schema — `deco schema` writes `.deco/schema.gen.json` from these types. Edit the types
 * here to change the section's CMS form; do not replace `Props` with
 * React.ComponentProps or Parameters<typeof Newsletter>.
 */
import type { ComponentType } from 'react';

import { Newsletter } from '../components/sections/newsletter';

/**
 * @title Newsletter - Lojas Torra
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
	 * @title Newsletter
	 */
	newsletter?: {
		/**
		 * @title Título
		 */
		title: string;
		/**
		 * @title Subtítulo
		 */
		subtitle: string;
	};
	/**
	 * @title App Torra
	 */
	app?: {
		/**
		 * @title QR Code
		 * @format image-uri
		 */
		qrCode: string;
		/**
		 * @title Badge da loja de apps
		 */
		ios: {
			/**
			 * @title Imagem
			 * @format image-uri
			 */
			src: string;
			/**
			 * @title URL
			 */
			href: string;
			/**
			 * @title Texto alternativo
			 */
			alt: string;
		};
		/**
		 * @title Badge da loja de apps
		 */
		android: {
			/**
			 * @title Imagem
			 * @format image-uri
			 */
			src: string;
			/**
			 * @title URL
			 */
			href: string;
			/**
			 * @title Texto alternativo
			 */
			alt: string;
		};
	};
}

// FastStore component types describe their internal runtime contract and may
// require fields that its CMS schema leaves optional. Keep that mismatch at
// this private bridge; Deco must only see the schema-derived Props above.
const FastStoreSection = Newsletter as unknown as ComponentType<Props>;

export default function NewsletterSection(props: Props) {
	return <FastStoreSection {...props} />;
}
