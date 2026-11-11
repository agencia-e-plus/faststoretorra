/**
 * Deco section for `ImageGallery`. The exported `Props` interface IS the CMS
 * schema — `deco schema` writes `.deco/schema.gen.json` from these types.
 */
import type { ComponentType } from 'react';

import { ImageGallery } from '../components/sections/image-gallery';

/**
 * @title Image Gallery - Lojas Torra
 */
export interface Props {
	/**
	 * @title Propriedades da seção
	 */
	sectionProps?: {
		/** @title Margens mobile */
		mobile?: {
			/** @title Margem superior @default 0px */
			marginTop?: string;
			/** @title Margem inferior @default 0px */
			marginBottom?: string;
		};
		/** @title Margens desktop */
		desktop?: {
			/** @title Margem superior @default 0px */
			marginTop?: string;
			/** @title Margem inferior @default 0px */
			marginBottom?: string;
		};
	};
	/** @title Título */
	title?: string;
	/** @title Descrição */
	description?: string;
	/**
	 * @title Banners
	 * @maxItems 4
	 * @minItems 4
	 */
	banners?: Banner[];
	/** @title Layout */
	layout?: {
		/** @title Borda */
		borderRadius?: {
			/** @default none */
			mobile?: BorderRadius;
			/** @default none */
			desktop?: BorderRadius;
		};
		/** @title Alinhamento do cabeçalho */
		headerAlignment?: 'center' | 'left';
		/** @title Mobile */
		mobile?: 'Asymmetric' | 'Symmetrical';
		/** @title Desktop */
		desktop?: 'Asymmetric' | 'Symmetrical';
	};
}

export type BorderRadius = 'none' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | 'full';

/**
 * @title {{{alt}}}
 */
export interface Banner {
	/** @title Imagem mobile @format image-uri */
	srcMobile: string;
	/** @title Imagem desktop @format image-uri */
	srcDesktop?: string;
	/** @title Texto alternativo */
	alt: string;
	/** @title Link */
	href?: string;
	/** @title Evento do analytics */
	gaEvent?: GaEvent;
}

/**
 * @title Evento do analytics
 */
export interface GaEvent {
	/**
	 * @title Tipo de evento
	 * @default both
	 */
	eventType?: 'click' | 'view' | 'both' | 'none';
	promotionID?: string;
	promotionName?: string;
	locationID?: string;
	creativeName?: string;
	creativeSlot?: string;
}

const FastStoreSection = ImageGallery as unknown as ComponentType<Props>;

export default function ImageGallerySection(props: Props) {
	return <FastStoreSection {...props} />;
}
