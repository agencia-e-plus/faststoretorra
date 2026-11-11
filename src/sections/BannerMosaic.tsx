/**
 * Deco section for `BannerMosaic`. The exported `Props` interface IS the CMS
 * schema — `deco schema` writes `.deco/schema.gen.json` from these types. Edit the types
 * here to change the section's CMS form; do not replace `Props` with
 * React.ComponentProps or Parameters<typeof BannerMosaic>.
 */
import type { ComponentType } from 'react';

import { BannerMosaic } from '../components/sections/banner-mosaic';

/**
 * @title Banner Mosaic - Lojas Torra
 * @description Carrossel de múltiplos banners por linha, equivalente ao BannerMosaic v2 da Deco.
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
	 * @title Variantes por contexto
	 */
	items?: VarianteDoMosaico[];
}
/**
 * @title {{{name}}}
 * @description Matchers definem onde esta variante vale. Todas as variantes cujo matcher passar no filtro são exibidas, na ordem do CMS (ex.: vitrine de categorias + guia de tamanhos na mesma URL). Variante sem matcherConfig = sempre visível.
 */
export interface VarianteDoMosaico {
	/**
	 * @title Nome de identificação
	 * @description Só para uso interno no CMS (não aparece no site). Descreva onde/quando essa variante é exibida, ex: "Home - Black Friday" ou "Categoria Feminino - padrão".
	 */
	name?: string;
	/**
	 * @title Configuração de exibição (matcher)
	 * @description Defina as condições de visibilidade do elemento
	 */
	matcherConfig?: {
		/**
		 * @description Se um dos matchers for verdadeiro, o elemento ficará visível.
		 */
		matchers?: (Periodo | PadraoDeURLRegex | ProdutoGrupo | Cluster | Categoria)[];
	};
	/**
	 * @title Slider / mosaico
	 */
	sliderOptions?: {
		/**
		 * @title Modo de dimensão
		 */
		mode?:
			| '293x394 | 367x493'
			| '250x350 | 182x255'
			| '285x125 | 350x150'
			| '150x205 | 160x215'
			| '400x280 | 400x280'
			| '140x189 | 140x189';
		/**
		 * @title Banners
		 */
		banners?: Banner[];
		/**
		 * @title Quantidade por dispositivo
		 */
		itemsPerDevice?: {
			/**
			 * @title Mobile
			 */
			mobile?: number;
			/**
			 * @title Tablet
			 */
			tablet?: number;
			/**
			 * @title Desktop
			 */
			desktop?: number;
		};
		/**
		 * @title Setas
		 */
		arrowControl?: {
			/**
			 * @title Estilo
			 */
			type?: 'v1' | 'v2' | 'v3' | 'v4';
			/**
			 * @title Esconder setas
			 */
			hideControls?: {
				/**
				 * @title Mobile
				 */
				mobile?: boolean;
				/**
				 * @title Desktop
				 */
				desktop?: boolean;
			};
		};
		/**
		 * @title Indicadores (dots)
		 */
		dotsControl?: {
			/**
			 * @title Estilo
			 */
			type?: 'v1' | 'v2';
			/**
			 * @title Esconder dots
			 */
			hideControls?: {
				/**
				 * @title Mobile
				 */
				mobile?: boolean;
				/**
				 * @title Desktop
				 */
				desktop?: boolean;
			};
		};
		/**
		 * @title Slider infinito
		 */
		infinite?: boolean;
		/**
		 * @title Brilho reduzido até hover
		 */
		brightness?: boolean;
		/**
		 * @title Zoom no hover (desktop)
		 */
		zoom?: boolean;
		/**
		 * @title Botão Ver tudo
		 */
		showAllButton?: boolean;
		/**
		 * @title Centralizar quando couber tudo
		 */
		center?: boolean;
		/**
		 * @title Respiro no mobile
		 */
		breathing?: boolean;
		/**
		 * @title Autoplay (segundos)
		 * @description Omitir ou 0 desliga.
		 */
		interval?: number;
	};
	/**
	 * @title Título da seção
	 */
	titleOptions?: {
		/**
		 * @title Texto
		 */
		title?: string;
		/**
		 * @title Estilo do título
		 */
		mobile?: {
			/**
			 * @title Centralizar
			 * @default true
			 */
			center?: boolean;
			/**
			 * @title Linha nas laterais
			 */
			line?: boolean;
			/**
			 * @title Maiúsculas
			 */
			uppercase?: boolean;
			/**
			 * @title Tamanho
			 * @default Grande
			 */
			size?: 'Pequeno' | 'Médio' | 'Grande';
		};
		/**
		 * @title Estilo do título
		 */
		desktop?: {
			/**
			 * @title Centralizar
			 * @default true
			 */
			center?: boolean;
			/**
			 * @title Linha nas laterais
			 */
			line?: boolean;
			/**
			 * @title Maiúsculas
			 */
			uppercase?: boolean;
			/**
			 * @title Tamanho
			 * @default Grande
			 */
			size?: 'Pequeno' | 'Médio' | 'Grande';
		};
	};
	/**
	 * @title Priorizar primeiro banner (LCP)
	 */
	preload?: boolean;
}
/**
 * @title Período {{{start}}} — {{{end}}}
 * @description Se vazio, o elemento fica sempre visível. Caso contrário, só no intervalo informado.
 */
export interface Periodo {
	/**
	 * @default date
	 */
	matcherType?: 'date';
	/**
	 * @title Data de início (opcional)
	 * @format date-time
	 */
	start?: string;
	/**
	 * @title Data de fim (opcional)
	 * @format date-time
	 */
	end?: string;
}
/**
 * @title Padrão de URL {{{urlRegex}}}
 * @description Defina o padrão (regex) de URL onde o elemento deve ser exibido
 */
export interface PadraoDeURLRegex {
	/**
	 * @default url
	 */
	matcherType?: 'url';
	/**
	 * @title Regex da URL
	 * @description Pathname completo. Use `/infantil` ou `/infantil$` para a PLP exata; `/casa/infantil` não casa com `/infantil`. Prefixo Deco (matchAll): comece com `^` (ex.: `^/casa`).
	 */
	urlRegex?: string;
}
/**
 * @title Produto {{{value}}}
 * @description Exibe quando o produto for o grupo (productGroupID) informado.
 */
export interface ProdutoGrupo {
	/**
	 * @default product
	 */
	matcherType?: 'product';
	/**
	 * @title ID do produto
	 */
	value?: string;
}
/**
 * @title Cluster {{{value}}}
 * @description Defina o cluster onde o elemento deve ser exibido
 */
export interface Cluster {
	/**
	 * @default cluster
	 */
	matcherType?: 'cluster';
	/**
	 * @title ID do cluster
	 */
	value?: string;
}
/**
 * @title Categoria {{{id}}}
 * @description Defina a categoria onde o elemento deve ser exibido
 */
export interface Categoria {
	/**
	 * @default category
	 */
	matcherType?: 'category';
	/**
	 * @title ID da categoria
	 */
	id?: string;
}
/**
 * @title Banner
 */
export interface Banner {
	/**
	 * @title Imagem desktop
	 * @format image-uri
	 */
	desktop?: string;
	/**
	 * @title Imagem mobile
	 * @format image-uri
	 */
	mobile?: string;
	/**
	 * @title Texto alternativo
	 */
	alt?: string;
	/**
	 * @title URL de destino (opcional)
	 */
	href?: string;
	/**
	 * @title Abrir em nova aba
	 */
	target?: boolean;
	/**
	 * @title Título abaixo da imagem
	 */
	title?: string;
	/**
	 * @title Descrição abaixo da imagem
	 */
	description?: string;
	/**
	 * @title Evento Analytics (opcional)
	 */
	gaEvent?: {
		/**
		 * @title promotion-id
		 */
		promotionID?: string;
		/**
		 * @title promotion-name
		 */
		promotionName?: string;
		/**
		 * @title location-id
		 */
		locationID?: string;
		/**
		 * @title creative-name
		 */
		creativeName?: string;
		/**
		 * @title creative-slot
		 */
		creativeSlot?: string;
	};
	/**
	 * @title Configuração de exibição (matcher)
	 * @description Defina as condições de visibilidade do elemento
	 */
	matcherConfig?: {
		/**
		 * @description Se um dos matchers for verdadeiro, o elemento ficará visível.
		 */
		matchers?: (Periodo1 | PadraoDeURLRegex1 | ProdutoGrupo1 | Cluster1 | Categoria1)[];
	};
}
/**
 * @title Período {{{start}}} — {{{end}}}
 * @description Se vazio, o elemento fica sempre visível. Caso contrário, só no intervalo informado.
 */
export interface Periodo1 {
	/**
	 * @default date
	 */
	matcherType?: 'date';
	/**
	 * @title Data de início (opcional)
	 * @format date-time
	 */
	start?: string;
	/**
	 * @title Data de fim (opcional)
	 * @format date-time
	 */
	end?: string;
}
/**
 * @title Padrão de URL {{{urlRegex}}}
 * @description Defina o padrão (regex) de URL onde o elemento deve ser exibido
 */
export interface PadraoDeURLRegex1 {
	/**
	 * @default url
	 */
	matcherType?: 'url';
	/**
	 * @title Regex da URL
	 * @description Pathname completo. Use `/infantil` ou `/infantil$` para a PLP exata; `/casa/infantil` não casa com `/infantil`. Prefixo Deco (matchAll): comece com `^` (ex.: `^/casa`).
	 */
	urlRegex?: string;
}
/**
 * @title Produto {{{value}}}
 * @description Exibe quando o produto for o grupo (productGroupID) informado.
 */
export interface ProdutoGrupo1 {
	/**
	 * @default product
	 */
	matcherType?: 'product';
	/**
	 * @title ID do produto
	 */
	value?: string;
}
/**
 * @title Cluster {{{value}}}
 * @description Defina o cluster onde o elemento deve ser exibido
 */
export interface Cluster1 {
	/**
	 * @default cluster
	 */
	matcherType?: 'cluster';
	/**
	 * @title ID do cluster
	 */
	value?: string;
}
/**
 * @title Categoria {{{id}}}
 * @description Defina a categoria onde o elemento deve ser exibido
 */
export interface Categoria1 {
	/**
	 * @default category
	 */
	matcherType?: 'category';
	/**
	 * @title ID da categoria
	 */
	id?: string;
}

// FastStore component types describe their internal runtime contract and may
// require fields that its CMS schema leaves optional. Keep that mismatch at
// this private bridge; Deco must only see the schema-derived Props above.
const FastStoreSection = BannerMosaic as unknown as ComponentType<Props>;

export default function BannerMosaicSection(props: Props) {
	return <FastStoreSection {...props} />;
}
