/**
 * Deco section for `ProductDetails`. The exported `Props` interface IS the CMS
 * schema — Deco infers `.deco/meta.gen.json` from these types. Edit the types
 * here to change the section's CMS form; do not replace `Props` with
 * React.ComponentProps or Parameters<typeof ProductDetails>.
 */
import type { ComponentType } from 'react';

import { ProductDetails } from '../components/sections/product-details';

/**
 * @title Product Details - Lojas Torra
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
	 * @title Textos do simulador de frete
	 */
	shippingTexts?: {
		/**
		 * @title Label do calcular CEP
		 * @default Calcule o frete
		 */
		label?: string;
		/**
		 * @title Placeholder do CEP
		 * @default Digite seu CEP
		 */
		placeholder?: string;
		/**
		 * @title Texto do botão simular CEP
		 * @default Simular
		 */
		button?: string;
		/**
		 * @title Texto do não sei meu CEP
		 * @default Não sei meu CEP
		 */
		dontKnowCEP?: string;
	};
	/**
	 * @title Variante do simulador de frete
	 * @default open
	 */
	shippingVariant?: 'open' | 'closed';
	/**
	 * @title Exibir apenas opções de entrega
	 * @default false
	 */
	renderOnlyShipping?: boolean;
	/**
	 * @title Aviso de frete grátis (somente layout v2)
	 * @description Box exibido acima das transportadoras após simular o CEP. O valor mínimo vem do campo "Frete grátis" da Configuração Global.
	 */
	freeShippingNotice?: {
		/**
		 * @title Exibir aviso
		 * @default true
		 */
		enabled?: boolean;
		/**
		 * @title Textos: cliente ganha frete grátis
		 * @description Quando o carrinho + este produto atingem o valor mínimo.
		 */
		reached?: {
			/**
			 * @title Primeira linha
			 * @default Adicione este produto e aproveite
			 */
			text?: string;
			/**
			 * @title Segunda linha (negrito)
			 * @default frete grátis no seu pedido
			 */
			highlight?: string;
		};
		/**
		 * @title Textos: ainda falta valor
		 * @description Use {valor} para mostrar quanto falta (ex.: R$ 4,02), em destaque laranja.
		 */
		missing?: {
			/**
			 * @title Primeira linha
			 * @default Adicione este produto e faltarão {valor}
			 */
			text?: string;
			/**
			 * @title Segunda linha (negrito)
			 * @default para ganhar o seu frete grátis!
			 */
			highlight?: string;
		};
		/**
		 * @title Faixas de CEP com frete grátis
		 * @description Vazio = regra padrão (Sul e Sudeste).
		 */
		postalCodeRanges?: Array<{
			/**
			 * @title Identificação
			 * @description Ex.: SP
			 */
			label?: string;
			/**
			 * @title CEP inicial
			 * @description Ex.: 01000-000
			 */
			from: string;
			/**
			 * @title CEP final
			 * @description Ex.: 19999-999
			 */
			to: string;
		}>;
		/**
		 * @title Categorias sem frete grátis
		 * @description Nome do departamento/categoria (ex.: Casa). Produtos dessas categorias não exibem o aviso.
		 */
		excludedCategories?: string[];
	};
	/**
	 * @title Versão do layout
	 * @description v1 = layout atual; v2 = novo layout (galeria em grade, abas de descrição)
	 * @default v1
	 */
	layoutVersion?: 'v1' | 'v2';
	/**
	 * @title Teste A/B: % de visitantes no layout v2
	 * @description 0 ou vazio = teste desligado (vale a "Versão do layout"). Ex.: 20 = 20% veem a v2. O sorteio é por visitante (cookie). Para forçar: ?pdp_layout=v1 ou ?pdp_layout=v2 (?pdp_layout=auto volta ao sorteio).
	 * @minimum 0
	 * @maximum 100
	 */
	abTestV2Traffic?: number;
	/**
	 * @title Exibir quantidade de estoque baixo
	 * @description Mostra o aviso "Restam X unidades" / "Última unidade disponível" no seletor de tamanho.
	 * @default true
	 */
	showLowStockQuantity?: boolean;
	/**
	 * @title Exibir estoque abaixo de
	 * @description Limite (exclusive) para o aviso. Ex.: 10 = 1 a 9 peças; 2 = só 1 peça. Máximo 10 (limite da consulta de estoque).
	 * @minimum 1
	 * @maximum 10
	 * @default 10
	 */
	lowStockThreshold?: number;
}

// FastStore component types describe their internal runtime contract and may
// require fields that its CMS schema leaves optional. Keep that mismatch at
// this private bridge; Deco must only see the schema-derived Props above.
const FastStoreSection = ProductDetails as unknown as ComponentType<Props>;

export default function ProductDetailsSection(props: Props) {
	return <FastStoreSection {...props} />;
}
