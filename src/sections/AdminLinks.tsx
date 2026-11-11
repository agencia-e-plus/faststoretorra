/**
 * Deco section for `AdminLinks`. The exported `Props` interface IS the CMS
 * schema — `deco schema` writes `.deco/schema.gen.json` from these types. Edit the types
 * here to change the section's CMS form; do not replace `Props` with
 * React.ComponentProps or Parameters<typeof AdminLinks>.
 */
import type { ComponentType } from 'react';

import { AdminLinks } from '../components/sections/admin-links';

/**
 * @title Admin Links - Lojas Torra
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
	 * @title Links
	 */
	links: LinkAdministrativo[];
}
/**
 * @title Link administrativo
 */
export interface LinkAdministrativo {
	/**
	 * @title Imagem
	 * @format image-uri
	 */
	image: string;
	/**
	 * @title Categoria
	 */
	category: string;
	/**
	 * @title Ação
	 */
	action: string;
	/**
	 * @title URL
	 */
	href?: string;
	/**
	 * @title Abrir em nova aba
	 */
	newTab?: boolean;
}

// FastStore component types describe their internal runtime contract and may
// require fields that its CMS schema leaves optional. Keep that mismatch at
// this private bridge; Deco must only see the schema-derived Props above.
const FastStoreSection = AdminLinks as unknown as ComponentType<Props>;

export default function AdminLinksSection(props: Props) {
	return <FastStoreSection {...props} />;
}
