/**
 * Deco section for `VideoGrid`. The exported `Props` interface IS the CMS
 * schema — Deco infers `.deco/meta.gen.json` from these types.
 */
import type { ComponentType } from 'react';

import { VideoGrid } from '../components/sections/video-grid';

/**
 * @title Video Grid - Lojas Torra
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
	/** @title Imagem de fundo @format image-uri */
	backgroundSrc?: string;
	/** @title Key / ID do YouTube do vídeo principal */
	mainVideoKey?: string;
	/** @title Título do grid de vídeos */
	title?: string;
	/** @title Vídeos exibidos no grid */
	videos?: Video[];
}

/**
 * @title {{{theme}}}
 */
export interface Video {
	/** @title Key / ID do vídeo do YouTube */
	videoKey: string;
	/** @title Data @format datetime */
	date: string;
	/** @title Tema */
	theme: string;
	/** @title Descrição */
	description: string;
}

const FastStoreSection = VideoGrid as unknown as ComponentType<Props>;

export default function VideoGridSection(props: Props) {
	return <FastStoreSection {...props} />;
}
