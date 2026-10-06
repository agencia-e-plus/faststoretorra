/**
 * Deco section for `PageBlackFriday`. The exported `Props` interface IS the CMS
 * schema — `deco schema` writes `.deco/schema.gen.json` from these types. Edit the types
 * here to change the section's CMS form; do not replace `Props` with
 * React.ComponentProps or Parameters<typeof PageBlackFriday>.
 */
import type { ComponentType } from 'react';

import { PageBlackFriday } from '../components/sections/page-black-friday';

/**
 * @title Page Black Friday - Lojas Torra
 * @default {"sectionProps":{"mobile":{"marginTop":"0px","marginBottom":"0px"},"desktop":{"marginTop":"0px","marginBottom":"0px"}}}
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
	 * @title Título das categorias
	 * @format rich-text
	 */
	categoriesTitle?: string;
	/**
	 * @title Descrição das categorias
	 * @format rich-text
	 */
	categoriesDescription?: string;
	/**
	 * @title Slides de categorias
	 */
	categorySlides?: Categoria[];
	/**
	 * @title Intervalo do carrossel (ms)
	 */
	sliderInterval?: number;
	/**
	 * @title Título da seção do app
	 * @format rich-text
	 */
	appTitle?: string;
	/**
	 * @title Imagem do app
	 */
	appImage?: {
		/**
		 * @title Imagem
		 * @format image-uri
		 */
		src: string;
		/**
		 * @title Largura (px)
		 */
		width: number;
		/**
		 * @title Altura (px)
		 */
		height: number;
		/**
		 * @title Texto alternativo
		 */
		alt: string;
	};
	/**
	 * @title URL das lojas de apps
	 */
	appStoreUrl?: string;
	/**
	 * @title Título do FAQ
	 * @format rich-text
	 */
	faqTitle?: string;
	/**
	 * @title Perguntas frequentes
	 */
	faqItems?: Pergunta[];
	/**
	 * @title Título do contato
	 * @format rich-text
	 */
	contactTitle?: string;
	/**
	 * @title Conteúdo do contato
	 * @format rich-text
	 */
	contactContent?: string;
	/**
	 * @title Imagem de fundo do rodapé
	 * @format image-uri
	 */
	contactBackgroundImage?: string;
	/**
	 * @title Informações da empresa
	 * @format rich-text
	 */
	companyInfo?: string;
	/**
	 * @title Links de redes sociais
	 * @format rich-text
	 */
	socialLinks?: string;
}
/**
 * @title Categoria
 */
export interface Categoria {
	/**
	 * @title Link
	 */
	href: string;
	/**
	 * @title Imagem
	 * @format image-uri
	 */
	imageSrc: string;
	/**
	 * @title Texto alternativo
	 */
	imageAlt: string;
	/**
	 * @title Título
	 * @format rich-text
	 */
	title: string;
	/**
	 * @title Descrição
	 * @format rich-text
	 */
	description: string;
}
/**
 * @title Pergunta
 */
export interface Pergunta {
	/**
	 * @title Pergunta
	 * @format rich-text
	 */
	question: string;
	/**
	 * @title Resposta
	 * @format rich-text
	 */
	answer: string;
}

// FastStore component types describe their internal runtime contract and may
// require fields that its CMS schema leaves optional. Keep that mismatch at
// this private bridge; Deco must only see the schema-derived Props above.
const FastStoreSection = PageBlackFriday as unknown as ComponentType<Props>;

export default function PageBlackFridaySection(props: Props) {
	return <FastStoreSection {...props} />;
}
