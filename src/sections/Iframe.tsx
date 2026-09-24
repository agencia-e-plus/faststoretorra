import type { ComponentType } from 'react';

import { Iframe } from '../components/sections/iframe';

/** @title Iframe - Lojas Torra */
export interface Props {
	/** @title URL da página VTEX */
	src: string;
	/** @title Título acessível */
	iframeTitle?: string;
	/** @title Repassar parâmetros da URL atual */
	useQueryParams?: boolean;
	/** @title Largura em pixels */
	width?: number;
	/** @title Altura mínima em pixels */
	height?: number;
	/** @title Propriedades da seção */
	sectionProps?: {
		mobile?: { marginTop?: string; marginBottom?: string };
		desktop?: { marginTop?: string; marginBottom?: string };
	};
}

const FastStoreSection = Iframe as ComponentType<Props>;

export default function IframeSection(props: Props) {
	return <FastStoreSection {...props} />;
}
