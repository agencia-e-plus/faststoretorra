/**
 * Deco section for `StaticBreadcrumb`. The exported `Props` interface IS the CMS
 * schema — `deco schema` writes `.deco/schema.gen.json` from these types. Edit the types
 * here to change the section's CMS form; do not replace `Props` with
 * React.ComponentProps or Parameters<typeof StaticBreadcrumb>.
 */
import type { ComponentType } from 'react';

import { StaticBreadcrumb } from '../components/sections/breadcrumb';

/**
 * @title Static Breadcrumb - Lojas Torra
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
	 * @title Itens do breadcrumb
	 */
	items?: Item[];
	/**
	 * @title Ocultar home
	 * @description Se marcado, a home não será exibida no breadcrumb
	 * @default false
	 * @widget checkboxes
	 */
	hideHome?: boolean;
}
/**
 * @title Item
 */
export interface Item {
	/**
	 * @title Nome visível do item
	 */
	label: string;
	/**
	 * @title URL do item
	 */
	url: string;
}

// FastStore component types describe their internal runtime contract and may
// require fields that its CMS schema leaves optional. Keep that mismatch at
// this private bridge; Deco must only see the schema-derived Props above.
const FastStoreSection = StaticBreadcrumb as unknown as ComponentType<Props>;

export default function StaticBreadcrumbSection(props: Props) {
	return <FastStoreSection {...props} />;
}
