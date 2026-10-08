/**
 * Deco section for `TopFilters`. The exported `Props` interface IS the CMS
 * schema — `deco schema` writes `.deco/schema.gen.json` from these types. Edit the types
 * here to change the section's CMS form; do not replace `Props` with
 * React.ComponentProps or Parameters<typeof TopFilters>.
 */
import type { ComponentType } from 'react';

import { TopFilters } from '../components/sections/top-filters';

/**
 * @title Top Filters - Lojas Torra
 * @description Destaca no topo da PLP/busca uma faceta da sidebar (Tamanho, Cor, Marca…) como atalhos de filtro. Usa as mesmas facetas e o mesmo estado dos filtros laterais (sincronizados). Deve estar na mesma página que o SearchResult; some quando a faceta não existe ou não tem valores.
 */
export interface Props {
	/**
	 * @title Skip lazy loading
	 * @description Inclui o HTML da seção no documento inicial. Recomendado (above-the-fold, evita CLS).
	 * @default true
	 */
	skipLazyLoadingSection?: boolean;
	/** @title Propriedades da seção */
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
	/**
	 * @title Configurações
	 * @description Uma configuração por página/contexto. A mais específica que casar vence (regex de URL > tipo de página > global).
	 */
	configs?: Configuracao[];
}

/**
 * @title {{{label}}} — {{{filter}}}
 */
export interface Configuracao {
	/** @title Nome interno */
	label?: string;
	/**
	 * @title Tipo de página
	 * @description "Todas" = global. Coleção = PLP de cluster; Landing = páginas com SearchResult fora de PLP/busca.
	 * @default all
	 */
	pageType?: 'all' | 'department' | 'category' | 'collection' | 'search' | 'landing';
	/** @title Páginas específicas (opcional) */
	matcherConfig?: {
		/** @description Se algum casar, a configuração vale para a página e tem prioridade sobre a global. Vazio = qualquer URL. */
		matchers?: PadraoDeURLRegex[];
	};
	/**
	 * @title Filtro (atributo)
	 * @description Nome do filtro exatamente como aparece na sidebar (ex.: Tamanho, Cor, Marca, Categoria, Gênero). Os valores são carregados automaticamente das facetas da página.
	 */
	filter?: string;
	/**
	 * @title Layout
	 * @default pills
	 */
	layout?: 'pills' | 'cards' | 'navigation';
	/**
	 * @title Alinhamento dos filtros
	 * @default left
	 */
	align?: 'left' | 'center';
	/** @title Máximo de opções (0 = todas) */
	maxItems?: number;
	/** @title Valores a ocultar */
	hiddenValues?: string[];
	/** @title Imagens dos cards (layout Cards) */
	images?: ImagemDoValor[];
	/** @title Título */
	title?: {
		/** @title Exibir título? @default true */
		show?: boolean;
		/** @title Texto */
		text?: string;
		/** @title Alinhamento @default left */
		align?: 'left' | 'center';
		/** @title Tamanho @default medium */
		size?: 'small' | 'medium' | 'large';
		/** @title Cor @format color */
		color?: string;
	};
	/** @title Cores (vazio = Design System) */
	colors?: {
		/** @title Fundo da seção @format color */
		background?: string;
		/** @title Texto @format color */
		text?: string;
		/** @title Botão/card @format color */
		item?: string;
		/** @title Texto do botão/card @format color */
		itemText?: string;
		/** @title Hover @format color */
		hover?: string;
		/** @title Texto no hover @format color */
		hoverText?: string;
		/** @title Selecionado @format color */
		selected?: string;
		/** @title Texto selecionado @format color */
		selectedText?: string;
		/** @title Borda @format color */
		border?: string;
	};
	/** @title Border radius (ex.: 9999px, 8px) */
	borderRadius?: string;
	/** @title Espaçamento entre itens (ex.: 8px) */
	gap?: string;
	/** @title Padding superior (ex.: 16px) */
	paddingTop?: string;
	/** @title Padding inferior (ex.: 16px) */
	paddingBottom?: string;
	/** @title Desativar? */
	disabled?: boolean;
}

/**
 * @title Padrão de URL {{{urlRegex}}}
 * @description Regex do pathname (ex.: `/feminino/vestidos$`).
 */
export interface PadraoDeURLRegex {
	/** @default url */
	matcherType?: 'url';
	/** @title Regex da URL */
	urlRegex?: string;
}

/**
 * @title {{{value}}}
 */
export interface ImagemDoValor {
	/** @title Valor do filtro (ex.: Feminino) */
	value?: string;
	/**
	 * @title Imagem
	 * @format image-uri
	 */
	image?: string;
	/** @title Texto alternativo */
	alt?: string;
}

const FastStoreSection = TopFilters as unknown as ComponentType<Props>;

export default function TopFiltersSection(props: Props) {
	return <FastStoreSection {...props} />;
}
