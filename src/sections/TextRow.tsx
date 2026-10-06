/**
 * Deco section for `TextRow`. The exported `Props` interface IS the CMS
 * schema — `deco schema` writes `.deco/schema.gen.json` from these types. Edit the types
 * here to change the section's CMS form; do not replace `Props` with
 * React.ComponentProps or Parameters<typeof TextRow>.
 */
import type { ComponentType } from 'react';

import { TextRow } from '../components/sections/text-row';

/**
 * @title Text Row - Lojas Torra
 * @default {"sectionProps":{"mobile":{"marginTop":"0px","marginBottom":"0px"},"desktop":{"marginTop":"0px","marginBottom":"0px"}},"texts":["Live Shop","Live Shop","Live Shop","Live Shop","Live Shop","Live Shop","Live Shop","Live Shop","Live Shop"]}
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
	 * @title Textos
	 */
	texts: string[];
}

// FastStore component types describe their internal runtime contract and may
// require fields that its CMS schema leaves optional. Keep that mismatch at
// this private bridge; Deco must only see the schema-derived Props above.
const FastStoreSection = TextRow as unknown as ComponentType<Props>;

export default function TextRowSection(props: Props) {
	return <FastStoreSection {...props} />;
}
