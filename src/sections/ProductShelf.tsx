/**
 * Deco section for `ProductShelf`. The exported `Props` interface IS the CMS
 * schema — `deco schema` writes `.deco/schema.gen.json` from these types. Edit the types
 * here to change the section's CMS form; do not replace `Props` with
 * React.ComponentProps or Parameters<typeof ProductShelf>.
 */
import type { ComponentType } from 'react';

import { ProductShelf } from '../components/sections/product-shelf';

/**
 * @title Product Shelf - Lojas Torra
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
	 * @title Título da prateleira
	 */
	title?: string;
	/**
	 * @title Link "Ver tudo"
	 */
	seeMore?: {
		/**
		 * @title Texto
		 */
		description?: string;
		/**
		 * @title URL
		 */
		href?: string;
	};
	/**
	 * @title ID da lista (analytics)
	 */
	itemListId?: string;
	/**
	 * @title Nome da lista (analytics)
	 */
	itemListName?: string;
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
	 * @default 24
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
	 * @default 24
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
	 * @default 24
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
	 * @default 24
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
const FastStoreSection = ProductShelf as unknown as ComponentType<Props>;

export default function ProductShelfSection(props: Props) {
	return <FastStoreSection {...props} />;
}
