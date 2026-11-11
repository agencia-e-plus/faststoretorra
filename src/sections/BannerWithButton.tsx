/**
 * Deco section for `BannerWithButton`. The exported `Props` interface IS the CMS
 * schema — `deco schema` writes `.deco/schema.gen.json` from these types.
 */
import type { ComponentType } from 'react';

import { BannerWithButton } from '../components/sections/banner-with-button';

/**
 * @title Banner With Button - Lojas Torra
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
	/** @title Grupos */
	groups?: Grupo[];
	/**
	 * @title Intervalo do autoplay (s)
	 */
	interval?: number;
}

/**
 * @title Grupo
 */
export interface Grupo {
	/** @title Condições de exibição */
	matcherConfig?: {
		matchers?: PadraoDeURLRegex[];
	};
	/** @title Título */
	title?: string;
	/** @title Banners */
	banners: Banner[];
}

/**
 * @title Padrão de URL (regex)
 */
export interface PadraoDeURLRegex {
	/** @default url */
	matcherType?: 'url';
	/** @title Regex da URL */
	urlRegex?: string;
}

/**
 * @title {{{alt}}}
 */
export interface Banner {
	/** @title Imagem @format image-uri */
	src: string;
	/** @title Largura */
	width: number;
	/** @title Altura */
	height: number;
	/** @title Texto alternativo */
	alt?: string;
	/** @title Link */
	href?: string;
	/** @title Abrir em nova aba? */
	openInNewTab?: boolean;
	/** @title Legenda (abaixo da imagem) */
	label?: string;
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

const FastStoreSection = BannerWithButton as unknown as ComponentType<Props>;

export default function BannerWithButtonSection(props: Props) {
	return <FastStoreSection {...props} />;
}
