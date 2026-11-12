/**
 * Deco section for `GlobalConfig`. The exported `Props` interface IS the CMS
 * schema — `deco schema` writes `.deco/schema.gen.json` from these types. Edit the types
 * here to change the section's CMS form; do not replace `Props` with
 * React.ComponentProps or Parameters<typeof GlobalConfig>.
 */
import type { ComponentType } from 'react';

import { GlobalConfig } from '../components/sections/global-config';

/**
 * @title Global Config - Lojas Torra
 */
export interface Props {
	/**
	 * @title Skip lazy loading
	 * @description Sem isso o FastStore reserva 100vh e o placeholder some no hydrate — CLS ~1.0 no topo da home.
	 * @default true
	 */
	skipLazyLoadingSection?: boolean;
	/**
	 * @title Frete grátis
	 * @description Valor mínimo para ativar o frete grátis
	 */
	freeShippingTarget?: number;
	/**
	 * @title Cronômetros
	 */
	timers?: Cronometro[];
	/**
	 * @title Selos
	 */
	seals?: Selo[];
	/**
	 * @title Configurações de métodos de pagamento
	 */
	paymentMethodsConfigs?: ConfiguracaoDeMetodoDePagamento[];
	/**
	 * @title Logo
	 */
	logo?: {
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
			/**
			 * @title Largura (opcional)
			 * @description Largura da imagem
			 */
			width?: number;
			/**
			 * @title Altura (opcional)
			 * @description Altura da imagem
			 */
			height?: number;
		};
		/**
		 * @title Ir para home ao clicar
		 * @description Se marcado, o logo redireciona para a home ao ser clicado
		 * @widget checkboxes
		 */
		goToHome?: boolean;
	};
	/**
	 * @title Desconto no Pix
	 * @description Deixe vazio para desativar o desconto no Pix
	 */
	pixDiscount?: number;
}
/**
 * @title Cronômetro
 */
export interface Cronometro {
	/**
	 * @title Data inicial
	 * @format date-time
	 */
	start?: string;
	/**
	 * @title Data final
	 * @format date-time
	 */
	end: string;
	/**
	 * @title Layout do cronômetro
	 */
	layout?: {
		/**
		 * @title Cor de fundo
		 */
		bgColor?: string;
		/**
		 * @title Cor do texto
		 */
		textColor?: string;
	};
	/**
	 * @title Mostrar na prateleira
	 */
	showInShelf?: boolean;
	/**
	 * @title Mostrar na PDP
	 */
	showInPDP?: boolean;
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
/**
 * @title Selo
 */
export interface Selo {
	/**
	 * @title Texto do selo
	 */
	label?: string;
	/**
	 * @title Imagem (URL)
	 * @format image-uri
	 */
	image?: string;
	/**
	 * @title Tamanho (ex.: 32x32)
	 */
	size?: string;
	/**
	 * @title Cor de fundo
	 */
	bgColor?: string;
	/**
	 * @title Fundo transparente
	 */
	bgTransparent?: boolean;
	/**
	 * @title Cor do texto
	 */
	color?: string;
	/**
	 * @title Posição
	 */
	position?: 'top-left' | 'bottom-left' | 'bottom-right';
	/**
	 * @title Mostrar na prateleira
	 */
	showInShelf?: boolean;
	/**
	 * @title Mostrar na PDP
	 */
	showInPDP?: boolean;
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
/**
 * @title Configuração de método de pagamento
 */
export interface ConfiguracaoDeMetodoDePagamento {
	/**
	 * @title Imagem
	 */
	image: {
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
		/**
		 * @title Largura (opcional)
		 * @description Largura da imagem
		 */
		width?: number;
		/**
		 * @title Altura (opcional)
		 * @description Altura da imagem
		 */
		height?: number;
	};
	/**
	 * @title Label
	 * @description Nome a ser exibido no método de pagamento
	 */
	label?: string;
	/**
	 * @title Ativo
	 * @default true
	 */
	active?: boolean;
	/**
	 * @title Texto de parcelamento
	 * @description {{billingDuration}} -> Quantidade de parcelas, {{billingIncrement}} -> Valor da parcela
	 * @default **{{billingDuration}}x** de **{{billingIncrement}}** sem juros
	 */
	installmentText?: string;
	/**
	 * @title Máximo de parcelas
	 * @default 10
	 */
	max?: number;
	/**
	 * @title ID do método
	 * @description Identificador do método de pagamento (não usar a prop id — reservada pelo Content Platform em arrays)
	 */
	methodId: 'Cartão Torra' | 'Pix' | 'Boleto' | 'Ame' | 'Pic Pay' | 'Cartão de Crédito';
}

// FastStore component types describe their internal runtime contract and may
// require fields that its CMS schema leaves optional. Keep that mismatch at
// this private bridge; Deco must only see the schema-derived Props above.
const FastStoreSection = GlobalConfig as unknown as ComponentType<Props>;

export default function GlobalConfigSection(props: Props) {
	return <FastStoreSection {...props} />;
}
