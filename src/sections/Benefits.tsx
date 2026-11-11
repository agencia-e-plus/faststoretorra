/**
 * Deco section for `Benefits`. The exported `Props` interface IS the CMS
 * schema — `deco schema` writes `.deco/schema.gen.json` from these types. Edit the types
 * here to change the section's CMS form; do not replace `Props` with
 * React.ComponentProps or Parameters<typeof Benefits>.
 */
import type { ComponentType } from 'react';

import { Benefits } from '../components/sections/benefits';

/**
 * @title Benefits - Lojas Torra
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
	 * @title Intervalo do carrossel (segundos)
	 * @description Use 0 para desativar o avanço automático.
	 * @default 5
	 */
	interval?: number;
	/**
	 * @title Lista de benefícios
	 */
	benefits?: Beneficio[];
}
/**
 * @title Benefício
 */
export interface Beneficio {
	/**
	 * @title Ícone
	 */
	icon: 'FreeShipping' | 'Card' | 'Discount' | 'DownloadApp';
	/**
	 * @title Título
	 */
	title: string;
	/**
	 * @title Linhas de texto
	 */
	label: string[];
	/**
	 * @title Largura do ícone (px ou número como string)
	 */
	width?: string;
	/**
	 * @title Altura do ícone (px ou número como string)
	 */
	height?: string;
	/**
	 * @title URL (opcional; transforma o bloco em link)
	 */
	link?: string;
}

// FastStore component types describe their internal runtime contract and may
// require fields that its CMS schema leaves optional. Keep that mismatch at
// this private bridge; Deco must only see the schema-derived Props above.
const FastStoreSection = Benefits as unknown as ComponentType<Props>;

export default function BenefitsSection(props: Props) {
	return <FastStoreSection {...props} />;
}
