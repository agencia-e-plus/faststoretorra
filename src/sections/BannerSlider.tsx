/**
 * Deco section for `BannerSlider`. The exported `Props` interface IS the CMS
 * schema — `deco schema` writes `.deco/schema.gen.json` from these types. Edit the types
 * here to change the section's CMS form; do not replace `Props` with
 * React.ComponentProps or Parameters<typeof BannerSlider>.
 */
import type { ComponentType } from 'react';

import { BannerSlider } from '../components/sections/banner-slider';

/**
 * @title Banner Slider - Lojas Torra
 * @description Carrossel full-width com imagens desktop/mobile, equivalente ao BannerSlider v2 da Deco.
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
	 * @title Modo de dimensão
	 * @description Define width/height declarados das imagens por breakpoint.
	 * @default 1920x550 | 570x650
	 */
	mode?: '1920x550 | 570x650' | '1920x350 | 570x650' | '1920x350 | 720x750';
	/**
	 * @title Slides
	 */
	banners?: Slide[];
	/**
	 * @title Autoplay (segundos)
	 * @description 0 desliga o avanço automático.
	 * @default 0
	 */
	interval?: number;
	/**
	 * @title Slider infinito
	 * @default false
	 */
	infinite?: boolean;
	/**
	 * @title Priorizar primeiro slide (LCP)
	 * @description Eager + fetchpriority=high + preload no head. Mantenha ligado no slider above-the-fold.
	 * @default true
	 */
	preload?: boolean;
}
/**
 * @title Slide
 */
export interface Slide {
	/**
	 * @title Imagem desktop
	 * @format image-uri
	 */
	desktop: string;
	/**
	 * @title Imagem mobile
	 * @format image-uri
	 */
	mobile: string;
	/**
	 * @title Texto alternativo
	 */
	alt: string;
	/**
	 * @title URL de destino (opcional)
	 */
	href?: string;
	/**
	 * @title Abrir em nova aba
	 * @default false
	 */
	target?: boolean;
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
		matchers?: (Periodo | PadraoDeURLRegex | ProdutoGrupo | Cluster | Categoria)[];
	};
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

// FastStore component types describe their internal runtime contract and may
// require fields that its CMS schema leaves optional. Keep that mismatch at
// this private bridge; Deco must only see the schema-derived Props above.
const FastStoreSection = BannerSlider as unknown as ComponentType<Props>;

export default function BannerSliderSection(props: Props) {
	return <FastStoreSection {...props} />;
}
