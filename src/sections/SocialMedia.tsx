/**
 * Deco section for `SocialMedia`. The exported `Props` interface IS the CMS
 * schema — `deco schema` writes `.deco/schema.gen.json` from these types.
 */
import type { ComponentType } from 'react';

import { SocialMedia } from '../components/sections/social-media';
import type { AvailableIcons } from '../components/ui/Icon';

/**
 * @title Social Media - Lojas Torra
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
	/**
	 * @title Texto
	 */
	title?: string;
	/**
	 * @title Redes sociais
	 */
	socials: RedeSocial[];
}

/**
 * @title Rede social
 */
export interface RedeSocial {
	/** @title Ícone */
	icon: AvailableIcons;
	/** @title Largura do ícone */
	iconWidth?: string;
	/** @title Altura do ícone */
	iconHeight?: string;
	/** @title Cor de fundo @format color */
	bgColor?: string;
	/** @title URL de redirecionamento */
	href?: string;
	/** @title Abrir em nova aba? */
	external?: boolean;
}

const FastStoreSection = SocialMedia as unknown as ComponentType<Props>;

export default function SocialMediaSection(props: Props) {
	return <FastStoreSection {...props} />;
}
