/**
 * Deco section for `BannerShelf`. The exported `Props` interface IS the CMS
 * schema — `deco schema` writes `.deco/schema.gen.json` from these types. Edit the types
 * here to change the section's CMS form; do not replace `Props` with
 * React.ComponentProps or Parameters<typeof BannerShelf>.
 */
import type { ComponentType } from 'react';

import { BannerShelf } from '../components/sections/banner-shelf';

/**
 * @title Banner Shelf - Lojas Torra
 * @description Prateleira com banner lateral (desktop) ou acima (mobile) e carrossel de produtos.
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
	 * @title Título da prateleira
	 */
	title?: string;
	/**
	 * @title Imagem desktop
	 * @format image-uri
	 */
	desktopSrc: string;
	/**
	 * @title Imagem mobile
	 * @format image-uri
	 */
	mobileSrc: string;
	/**
	 * @title Texto alternativo
	 */
	alt?: string;
	/**
	 * @title Link do banner
	 */
	href?: string;
	/**
	 * @title ID da lista (analytics)
	 */
	itemListId?: string;
	/**
	 * @title Nome da lista (analytics)
	 */
	itemListName?: string;
	/**
	 * @title Cor do background
	 * @format color
	 */
	backgroundColor?: string;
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
	searchProps?: BuscaAvancada | IDDeColecao | IDsDeSKUs | IDsDeProdutos;
}
/**
 * @title Busca avançada
 * @description Padrão. Usa a PLP/VTEX da URL; filtros do CMS complementam chaves não definidas pelo contexto.
 */
export interface BuscaAvancada {
	/**
	 * @default advanced
	 */
	type?: 'advanced';
	/**
	 * @title Termo de busca (opcional)
	 */
	term?: string;
	/**
	 * @title Filtros base (opcional)
	 * @description Filtros base do CMS; chaves já definidas pela URL/PLP têm prioridade. Filtros adicionais da URL são somados por cima.
	 */
	selectedFacets?: Facet[];
	/**
	 * @title Produtos por página
	 * @default 12
	 */
	first?: number;
	/**
	 * @title Ordenação padrão
	 * @default release_desc
	 */
	sort?:
		| 'discount_desc'
		| 'name_asc'
		| 'name_desc'
		| 'orders_desc'
		| 'price_asc'
		| 'price_desc'
		| 'release_desc'
		| 'score_desc';
}
/**
 * @title Facet
 */
export interface Facet {
	/**
	 * @title Chave do facet
	 */
	key?: string;
	/**
	 * @title Valor do facet
	 */
	value?: string;
}
/**
 * @title ID de coleção
 * @description Catálogo fixo por cluster. Sort e paginação do CMS têm prioridade sobre a VTEX.
 */
export interface IDDeColecao {
	/**
	 * @default cluster
	 */
	type?: 'cluster';
	/**
	 * @title Cluster ID
	 */
	clusterId?: string;
	/**
	 * @title Quantidade de produtos
	 * @default 12
	 */
	first?: number;
	/**
	 * @title Ordenação dos produtos
	 * @default release_desc
	 */
	sort?:
		| 'discount_desc'
		| 'name_asc'
		| 'name_desc'
		| 'orders_desc'
		| 'price_asc'
		| 'price_desc'
		| 'release_desc'
		| 'score_desc';
}
/**
 * @title IDs de SKUs
 * @description Catálogo fixo por SKU. Sort e paginação do CMS têm prioridade sobre a VTEX.
 */
export interface IDsDeSKUs {
	/**
	 * @default skus
	 */
	type?: 'skus';
	skus?: string[];
	/**
	 * @title Quantidade de produtos
	 * @default 12
	 */
	first?: number;
	/**
	 * @title Ordenação dos produtos
	 * @default release_desc
	 */
	sort?:
		| 'discount_desc'
		| 'name_asc'
		| 'name_desc'
		| 'orders_desc'
		| 'price_asc'
		| 'price_desc'
		| 'release_desc'
		| 'score_desc';
}
/**
 * @title IDs de produtos
 * @description Catálogo fixo por produto. Sort e paginação do CMS têm prioridade sobre a VTEX.
 */
export interface IDsDeProdutos {
	/**
	 * @default products
	 */
	type?: 'products';
	/**
	 * @title Lista de IDs de produtos
	 */
	products?: string[];
	/**
	 * @title Quantidade de produtos
	 * @default 12
	 */
	first?: number;
	/**
	 * @title Ordenação dos produtos
	 * @default release_desc
	 */
	sort?:
		| 'discount_desc'
		| 'name_asc'
		| 'name_desc'
		| 'orders_desc'
		| 'price_asc'
		| 'price_desc'
		| 'release_desc'
		| 'score_desc';
}

// FastStore component types describe their internal runtime contract and may
// require fields that its CMS schema leaves optional. Keep that mismatch at
// this private bridge; Deco must only see the schema-derived Props above.
const FastStoreSection = BannerShelf as unknown as ComponentType<Props>;

export default function BannerShelfSection(props: Props) {
	return <FastStoreSection {...props} />;
}
