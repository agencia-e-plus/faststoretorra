/**
 * Deco section for `Paragraph`. The exported `Props` interface IS the CMS
 * schema — `deco schema` writes `.deco/schema.gen.json` from these types. Edit the types
 * here to change the section's CMS form; do not replace `Props` with
 * React.ComponentProps or Parameters<typeof Paragraph>.
 */
import type { ComponentType } from 'react';

import { Paragraph } from '../components/sections/paragraph';

/**
 * @title Paragraph - Lojas Torra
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
	 * @title Título
	 */
	title?: string;
	/**
	 * @title Texto
	 * @format rich-text
	 */
	section: string;
	/**
	 * @title Código HTML
	 * @description Bloco de código HTML inserido diretamente abaixo do texto (ex.: <embed>, <iframe>)
	 * @format code
	 * @language html
	 */
	html?: string;
}

// FastStore component types describe their internal runtime contract and may
// require fields that its CMS schema leaves optional. Keep that mismatch at
// this private bridge; Deco must only see the schema-derived Props above.
const FastStoreSection = Paragraph as unknown as ComponentType<Props>;

export default function ParagraphSection(props: Props) {
	return <FastStoreSection {...props} />;
}
