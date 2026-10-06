/**
 * Deco section for `BannerNewsCarrousel`. The exported `Props` interface IS the CMS
 * schema — `deco schema` writes `.deco/schema.gen.json` from these types. Edit the types
 * here to change the section's CMS form; do not replace `Props` with
 * React.ComponentProps or Parameters<typeof BannerNewsCarrousel>.
 */
import type { ComponentType } from 'react';

import { BannerNewsCarrousel } from '../components/sections/banner-news-carrousel';

/**
 * @title Banner News Carrousel - Lojas Torra
 * @description Carrossel de banners "Fique por dentro": 3 tiles no desktop, 1 no mobile; oculto na PLP quando há filtro ativo no FastStore.
 */
export interface Props {
	/**
	 * @title Skip lazy loading
	 * @description Inclui o HTML da seção no documento inicial (SSR/SSG), sem ViewportObserver. Recomendado para seções above-the-fold / SEO.
	 * @default false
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
	 * @title Título da seção
	 */
	title?: string;
	/**
	 * @title Banners
	 */
	banners?: Banner[];
	/**
	 * @title Autoplay (segundos)
	 * @description 0 desliga o avanço automático.
	 * @default 0
	 */
	interval?: number;
}
/**
 * @title Banner
 * @titleBy alt
 */
export interface Banner {
	/**
	 * @title Imagem desktop
	 * @format image-uri
	 */
	desktop: string;
	/**
	 * @title Imagem mobile
	 * @description Se vazia, usa a imagem desktop.
	 * @format image-uri
	 */
	mobile: string;
	/**
	 * @title Texto alternativo - Desktop
	 */
	alt?: string;
	/**
	 * @title Texto alternativo - Mobile
	 */
	altMobile?: string;
	/**
	 * @title URL de destino - Desktop
	 */
	href?: string;
	/**
	 * @title URL de destino - Mobile
	 */
	hrefMobile?: string;
	/**
	 * @title Ocultar no desktop
	 * @default false
	 */
	hiddenDesktop?: boolean;
	/**
	 * @title Ocultar no mobile
	 * @default false
	 */
	hiddenMobile?: boolean;
	/**
	 * @title Evento Analytics (opcional)
	 */
	gaEvent?: {
		/**
		 * @title Tipo de evento
		 * @default both
		 */
		eventType?: 'click' | 'view' | 'both' | 'none';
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

const FastStoreSection = BannerNewsCarrousel as unknown as ComponentType<Props>;

export default function BannerNewsCarrouselSection(props: Props) {
	return <FastStoreSection {...props} />;
}
