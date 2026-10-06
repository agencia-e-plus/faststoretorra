/**
 * Deco section for `SearchResult`. The exported `Props` interface IS the CMS
 * schema — Deco infers `.deco/meta.gen.json` from these types. Edit the types
 * here to change the section's CMS form; do not replace `Props` with
 * React.ComponentProps or Parameters<typeof SearchResult>.
 */
import type { ComponentType } from 'react';

import { SearchResult } from '../components/sections/search-result';

/**
 * @title Search Result - Lojas Torra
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
	 * @title Motor de busca
	 * @description Alterna a vitrine entre Algolia e VTEX Intelligent Search. A página /s usa sempre VTEX (paridade com a produção). Em PLPs/LPs, o CMS pode optar por Algolia; nesse caso só relevância/preço têm réplica Algolia.
	 */
	engine?:
		| /**
		 * @title Com Algolia
		 */
		'algolia' /**
		 * @title Sem Algolia (VTEX)
		 */
		| 'vtex';
	/**
	 * @title Parâmetros de busca
	 * @description Busca avançada (padrão) usa a PLP/VTEX da URL; filtros do CMS complementam o contexto. Demais opções definem catálogo fixo para landing pages.
	 * @default {"type":"advanced"}
	 */
	searchProps?: BuscaAvancada | IDDeColecao | IDsDeSKUs | IDsDeProdutos;
	/**
	 * @title Títulos e textos SEO (PLP)
	 * @description Bloco de H1 + descrição HTML por página, com matchers (URL, data etc.). Prioriza a entrada cujo label coincide com o pathname.
	 */
	titlesSEOPLPs?: TituloSEOPLP[];
	/**
	 * @title Categorias (busca sem resultado)
	 */
	notFoundBanners?: CategoriaBuscaVazia[];
	/**
	 * @title Filtro de preço
	 * @description Como o preço aparece nas PLPs e páginas semelhantes. Faixas usa os intervalos originais da VTEX. Slider usa o intervalo contínuo.
	 * @default ranges
	 */
	priceFilter?:
		| /**
		 * @title Faixas de preço
		 */
		'ranges' /**
		 * @title Slider
		 */
		| 'slider';
	/**
	 * @title Filtros (ordem e visibilidade)
	 * @description Lista ordenada de facets da PLP: posição na sidebar e regras para ocultar ou abrir expandido por URL (paridade filterSetup Deco).
	 */
	filterSetup?: Filtro[];
	/**
	 * @title Controles flutuantes (mobile)
	 * @description Barra fixa inferior no mobile com filtro, ordenação e layout da vitrine (paridade Deco).
	 * @default true
	 */
	floatingControls?: boolean;
	/**
	 * @title Modal de compra (mobile)
	 * @description Exibe o botão de sacola nos cards e o modal de compra rápida no mobile.
	 * @default true
	 */
	renderModalBuy?: boolean;
	/**
	 * @title Modal de similares
	 * @description Exibe o botão "Ver mais cores" nos cards e o drawer lateral de produtos similares.
	 * @default true
	 */
	renderModalSimilars?: boolean;
	/**
	 * @title Top Filters
	 * @description Destaca, no topo da página, atributos/facetas já existentes na navegação lateral (ex.: Tamanho, Cor, Marca). Usa exatamente a mesma lógica de filtragem da sidebar — não cria um sistema paralelo. Cada entrada sem "Página(s) de exibição" é Global; entradas com regra de URL/categoria/departamento/coleção têm prioridade sobre a Global para a página correspondente. Sem atributo disponível na página atual, a seção se oculta automaticamente.
	 */
	topFilters?: TopFilterTopo[];
}
/**
 * @title Top Filter
 */
export interface TopFilterTopo {
	/**
	 * @title Identificador
	 * @description Apenas para organização no painel; não afeta o funcionamento.
	 */
	id?: string;
	/**
	 * @title Atributo/filtro
	 * @description Label do facet a destacar, igual ao exibido na sidebar (ex.: Tamanho, Cor, Marca, Categoria, Gênero, Modelagem, Material). Os valores (ex.: PP, P, M, G) são carregados automaticamente a partir da navegação/facetas da página — não há necessidade de cadastrá-los aqui.
	 */
	facetLabel?: string;
	/**
	 * @title Página(s) de exibição
	 * @description Sem regra = Global (todas as páginas compatíveis). Com regra = específica para a URL/categoria/departamento/coleção/busca que casar — e tem prioridade sobre a configuração Global.
	 */
	matcherConfig?: {
		/**
		 * @description Se um dos matchers for verdadeiro, esta configuração é usada.
		 */
		matchers?: (Periodo2 | PadraoDeURLRegex2 | ProdutoGrupo2 | Cluster2 | Categoria2)[];
	};
	/**
	 * @title Layout
	 * @default pills
	 */
	layout?:
		| /**
		 * @title Pills / Chips
		 */
		'pills' /**
		 * @title Cards
		 */
		| 'cards' /**
		 * @title Navegação horizontal
		 */
		| 'horizontal-nav';
	/**
	 * @title Alinhamento no desktop
	 * @description Quando há espaço para todas as opções.
	 * @default center
	 */
	desktopAlign?:
		| /**
		 * @title Centralizado
		 */
		'center' /**
		 * @title Alinhado à esquerda
		 */
		| 'left';
	/**
	 * @title Título da seção
	 */
	title?: {
		/**
		 * @title Exibir título?
		 * @default false
		 */
		enabled?: boolean;
		/**
		 * @title Texto
		 * @description Ex.: "Compre por tamanho", "Encontre seu estilo".
		 */
		text?: string;
		/**
		 * @title Alinhamento
		 * @default left
		 */
		align?:
			| /**
			 * @title Esquerda
			 */
			'left' /**
			 * @title Centro
			 */
			| 'center' /**
			 * @title Direita
			 */
			| 'right';
		/**
		 * @title Cor do texto
		 * @format color
		 */
		color?: string;
		/**
		 * @title Tamanho
		 * @description Classe de tipografia do Design System (ex.: text-lg, text-xl, text-2xl).
		 * @default text-lg
		 */
		size?: string;
	};
	/**
	 * @title Valores com imagem (opcional)
	 * @description Usado pelo layout Cards. Mapeia um valor do facet (ex.: "Feminino") para uma imagem/ícone.
	 */
	valueOverrides?: ValorComImagem[];
	/**
	 * @title Aparência
	 * @description Cores, bordas e espaçamentos. Em branco, respeita o Design System padrão.
	 */
	theme?: {
		/**
		 * @title Cor de fundo da seção
		 * @format color
		 */
		backgroundColor?: string;
		/**
		 * @title Cor do texto da seção
		 * @format color
		 */
		textColor?: string;
		/**
		 * @title Cor de fundo do botão/card
		 * @format color
		 */
		itemBackgroundColor?: string;
		/**
		 * @title Cor do texto do botão/card
		 * @format color
		 */
		itemTextColor?: string;
		/**
		 * @title Cor de fundo no hover
		 * @format color
		 */
		hoverBackgroundColor?: string;
		/**
		 * @title Cor do texto no hover
		 * @format color
		 */
		hoverTextColor?: string;
		/**
		 * @title Cor de fundo selecionado
		 * @format color
		 */
		selectedBackgroundColor?: string;
		/**
		 * @title Cor do texto selecionado
		 * @format color
		 */
		selectedTextColor?: string;
		/**
		 * @title Cor da borda
		 * @format color
		 */
		borderColor?: string;
		/**
		 * @title Border radius
		 * @default 999px
		 */
		borderRadius?: string;
		/**
		 * @title Espaçamento entre os itens
		 * @default 8px
		 */
		itemGap?: string;
		/**
		 * @title Padding superior da seção
		 * @default 16px
		 */
		paddingTop?: string;
		/**
		 * @title Padding inferior da seção
		 * @default 16px
		 */
		paddingBottom?: string;
	};
}
/**
 * @title Valor com imagem {{{value}}}
 */
export interface ValorComImagem {
	/**
	 * @title Valor do facet
	 * @description Deve coincidir exatamente com o valor retornado pela busca (ex.: Feminino, Preto).
	 */
	value?: string;
	/**
	 * @title Imagem
	 * @format image-uri
	 */
	image?: string;
}
/**
 * @title Período {{{start}}} — {{{end}}}
 * @description Se vazio, o elemento fica sempre visível. Caso contrário, só no intervalo informado.
 */
export interface Periodo2 {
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
 * @description Defina o padrão (regex) de URL onde a configuração deve ser usada — categoria, departamento, coleção ou página de busca específica.
 */
export interface PadraoDeURLRegex2 {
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
 * @description Usa esta configuração quando o produto for do grupo (productGroupID) informado.
 */
export interface ProdutoGrupo2 {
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
 * @title Cluster/Coleção {{{value}}}
 * @description Usa esta configuração para o cluster/coleção informado.
 */
export interface Cluster2 {
	/**
	 * @default cluster
	 */
	matcherType?: 'cluster';
	/**
	 * @title ID do cluster/coleção
	 */
	value?: string;
}
/**
 * @title Categoria/Departamento {{{id}}}
 * @description Usa esta configuração para a categoria/departamento informado.
 */
export interface Categoria2 {
	/**
	 * @default category
	 */
	matcherType?: 'category';
	/**
	 * @title ID da categoria/departamento
	 */
	id?: string;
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
	 * @title Motor de busca (legado)
	 * @description Preferir o campo "Motor de busca" da seção. Mantido para conteúdo já publicado em searchProps.engine.
	 * @ignore
	 */
	engine?: 'algolia' | 'vtex';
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
/**
 * @title Título SEO (PLP)
 */
export interface TituloSEOPLP {
	/**
	 * @title Identificador
	 * @description Opcional. Se coincidir com o pathname atual (ex.: /nike), esta entrada é escolhida entre as que passaram nos matchers.
	 */
	label?: string;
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
	 * @title Título (H1)
	 */
	title?: string;
	/**
	 * @title Descrição
	 * @format rich-text
	 */
	description?: string;
	/**
	 * @title Esconder botão ver mais?
	 * @description Campo herdado da Deco; o “Ver mais” no mobile continua automático quando o HTML tem mais de 200 caracteres.
	 */
	showMore?: boolean;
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
/**
 * @title Categoria (busca vazia)
 */
export interface CategoriaBuscaVazia {
	/**
	 * @title Imagem
	 */
	image?: {
		/**
		 * @title Imagem
		 * @format image-uri
		 */
		src: string;
		/**
		 * @title Texto alternativo
		 * @description Texto alternativo da imagem
		 */
		alt: string;
	};
	/**
	 * @title Link
	 */
	link?: {
		/**
		 * @title URL
		 * @description URL de redirecionamento do banner
		 */
		url?: string;
		/**
		 * @title Abrir em nova aba?
		 * @description Se marcado, o banner redireciona para a URL em uma nova aba
		 * @widget checkboxes
		 */
		openInNewTab?: boolean;
	};
	/**
	 * @title Rótulo
	 * @description Texto da categoria abaixo da imagem
	 */
	label?: string;
}
/**
 * @title Filtro
 */
export interface Filtro {
	/**
	 * @title Label do facet
	 * @description Deve coincidir com o label retornado pela busca VTEX (ex.: Categoria, Subcategoria, Preço). Define também a ordem na vitrine.
	 */
	label?: string;
	/**
	 * @title Regras de visibilidade
	 */
	configs?: RegraPorURL[];
}
/**
 * @title Regra por URL
 * @description Sem matcherConfig = regra padrão (equivalente a /* na Deco). Com matcherConfig = override para URLs que casarem.
 */
export interface RegraPorURL {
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
	/**
	 * @title Abrir expandido
	 * @description Facet aberto por padrão na sidebar/modal (paridade com isOpen na Deco).
	 */
	startOpen?: boolean;
	/**
	 * @title Ocultar filtro
	 * @description Remove o facet da PLP (paridade com notRender na Deco).
	 */
	hide?: boolean;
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
const FastStoreSection = SearchResult as unknown as ComponentType<Props>;

export default function SearchResultSection(props: Props) {
	return <FastStoreSection {...props} />;
}
