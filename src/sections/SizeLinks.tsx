/**
 * Deco section for `SizeLinks`. The exported `Props` interface IS the CMS
 * schema — `deco schema` writes `.deco/schema.gen.json` from these types. Edit the types
 * here to change the section's CMS form; do not replace `Props` with
 * React.ComponentProps or Parameters<typeof SizeLinks>.
 */
import type { ComponentType } from 'react';

import { SizeLinks } from '../components/sections/size-links';

/**
 * @title Size Links - Lojas Torra
 * @description Atalhos de tamanho (ou outro recorte) em chips, no primeiro grupo cujo matcher de URL casa com a página. Some quando a PLP tem filtro ativo.
 */
export interface Props {
	/**
	 * @title Skip lazy loading
	 * @description Inclui o HTML da seção no documento inicial (SSR/SSG), sem ViewportObserver. Recomendado para seções above-the-fold / SEO.
	 * @default true
	 */
	skipLazyLoadingSection?: boolean;
	/**
	 * @title Propriedades da seção
	 */
	sectionProps?: {
		/** @title Margens mobile */
		mobile?: {
			/** @title Margem superior @default 0px */
			marginTop?: string;
			/** @title Margem inferior @default 0px */
			marginBottom?: string;
		};
		/** @title Margens desktop */
		desktop?: {
			/** @title Margem superior @default 0px */
			marginTop?: string;
			/** @title Margem inferior @default 0px */
			marginBottom?: string;
		};
	};
	/** @title Grupos */
	groups?: Grupo[];
}

/**
 * @title {{{title}}}
 */
export interface Grupo {
	/** @title Condições de exibição */
	matcherConfig?: {
		/**
		 * @description Se um dos matchers for verdadeiro, o grupo fica visível. Vazio = sempre visível.
		 */
		matchers?: PadraoDeURLRegex[];
	};
	/** @title Título */
	title?: string;
	/** @title Itens */
	items?: Item[];
	/** @title Desativar? */
	disabled?: boolean;
}

/**
 * @title Padrão de URL {{{urlRegex}}}
 * @description Regex do pathname em que o grupo aparece (ex.: `/calcados/feminino-calcados$`).
 */
export interface PadraoDeURLRegex {
	/** @default url */
	matcherType?: 'url';
	/** @title Regex da URL */
	urlRegex?: string;
}

/**
 * @title {{{text}}}
 */
export interface Item {
	/** @title Texto */
	text?: string;
	/** @title URL de redirecionamento */
	href?: string;
	/** @title Abrir em nova aba? */
	newTab?: boolean;
}

const FastStoreSection = SizeLinks as unknown as ComponentType<Props>;

export default function SizeLinksSection(props: Props) {
	return <FastStoreSection {...props} />;
}
