/**
 * Deco section for `PersonalizedShelf`. The exported `Props` interface IS the CMS
 * schema — `deco schema` writes `.deco/schema.gen.json` from these types.
 */
import type { ComponentType } from 'react';

import { PersonalizedShelf } from '../components/sections/personalized-shelf';

/**
 * @title Vitrine Personalizada (navegação) - Lojas Torra
 * @description Mostra os produtos mais visitados / vistos recentemente pelo usuário. Na primeira sessão (sem histórico) exibe o fallback configurado.
 */
export interface Props {
	/**
	 * @title Propriedades da seção
	 */
	sectionProps?: {
		/**
		 * @title Margens mobile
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
	 * @title Título
	 * @default Vistos recentemente
	 */
	title?: string;
	/**
	 * @title Páginas onde a vitrine aparece
	 * @description Tipos de página. Deixe vazio (e sem URLs) para exibir em todas.
	 */
	pages?: Array<'all' | 'home' | 'pdp' | 'plp' | 'search'>;
	/**
	 * @title URLs específicas
	 * @description Caminhos onde a vitrine aparece, ex.: /promocoes (exato) ou /feminino/* (prefixo).
	 */
	urls?: string[];
	/**
	 * @title Ordenação do histórico
	 * @description mostViewed = mais visitados; recent = vistos mais recentemente
	 * @default mostViewed
	 */
	order?: 'mostViewed' | 'recent';
	/**
	 * @title Quantidade de produtos
	 * @default 8
	 */
	quantity?: number;
	/**
	 * @title Exibir como carrossel
	 * @description Desmarcado exibe em grade (2 colunas mobile, 4 desktop).
	 * @default true
	 */
	carousel?: boolean;
	/**
	 * @title Ocultar o produto da PDP atual
	 * @default true
	 */
	excludeCurrentProduct?: boolean;
	/**
	 * @title Primeira sessão (sem histórico)
	 * @description O que mostrar quando o usuário ainda não visitou nenhum produto.
	 */
	fallback?: {
		/**
		 * @title Tipo de produto
		 * @description similars/whosawalsosaw/whoboughtalsobought/category usam o produto da PDP; fora da PDP caem para os mais vendidos.
		 * @default bestsellers
		 */
		type?: 'similars' | 'whosawalsosaw' | 'whoboughtalsobought' | 'category' | 'cluster' | 'bestsellers' | 'none';
		/**
		 * @title ID da coleção
		 * @description Usado quando o tipo é "cluster".
		 */
		clusterId?: string;
		/**
		 * @title Título do fallback
		 * @description Substitui o título enquanto não há histórico, ex.: "Você também pode gostar".
		 */
		title?: string;
	};
	/**
	 * @title ID da lista (analytics)
	 */
	itemListId?: string;
	/**
	 * @title Nome da lista (analytics)
	 */
	itemListName?: string;
}

const FastStoreSection = PersonalizedShelf as unknown as ComponentType<Props>;

export default function PersonalizedShelfSection(props: Props) {
	return <FastStoreSection {...props} />;
}
