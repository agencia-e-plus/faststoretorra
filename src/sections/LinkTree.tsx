/**
 * Deco section for `LinkTree`. The exported `Props` interface IS the CMS
 * schema — `deco schema` writes `.deco/schema.gen.json` from these types. Edit the types
 * here to change the section's CMS form; do not replace `Props` with
 * React.ComponentProps or Parameters<typeof LinkTree>.
 */
import type { ComponentType } from 'react';

import { LinkTree } from '../components/sections/link-tree';

/**
 * @title Link Tree - Lojas Torra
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
	 * @title Título
	 */
	title?: string;
	/**
	 * @title Descrição
	 */
	description?: string;
	/**
	 * @title Estilo dos botões
	 * @default Dark
	 */
	style?: 'Dark' | 'Ligth';
	/**
	 * @title Links
	 */
	links?: Link[];
	/**
	 * @title Imagem de fundo
	 * @format image-uri
	 */
	bgImage?: string;
	/**
	 * @title Avatar
	 * @format image-uri
	 */
	avatar?: string;
	/**
	 * @title Título das redes sociais
	 */
	titleRedes?: string;
	/**
	 * @title Redes sociais
	 */
	social?: RedeSocial[];
}
/**
 * @title Link
 */
export interface Link {
	/**
	 * @title Texto
	 */
	label: string;
	/**
	 * @title URL
	 */
	href: string;
	/**
	 * @title Abrir em nova aba
	 */
	newTab?: boolean;
	/**
	 * @title Evento Analytics (opcional)
	 */
	gaEvent?: {
		/**
		 * @title Tipo de evento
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
}
/**
 * @title Rede social
 */
export interface RedeSocial {
	/**
	 * @title Nome
	 */
	label: string;
	/**
	 * @title URL
	 */
	href: string;
	/**
	 * @title Ícone
	 * @format image-uri
	 */
	icon: string;
	/**
	 * @title Abrir em nova aba
	 */
	newTab?: boolean;
	/**
	 * @title Evento Analytics (opcional)
	 */
	gaEvent?: {
		/**
		 * @title Tipo de evento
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
}

// FastStore component types describe their internal runtime contract and may
// require fields that its CMS schema leaves optional. Keep that mismatch at
// this private bridge; Deco must only see the schema-derived Props above.
const FastStoreSection = LinkTree as unknown as ComponentType<Props>;

export default function LinkTreeSection(props: Props) {
	return <FastStoreSection {...props} />;
}
