/**
 * Hand-written CMS section bridge for Header.
 *
 * Unlike the sibling adapters in this directory, this one is NOT generated
 * from cms/faststore/sections.json. blocks-cli infers Header's CMS schema
 * straight from the JSDoc-annotated types below.
 *
 * This file is fully self-contained on purpose: the type tree below
 * intentionally duplicates shapes already described by HeaderSchema /
 * SectionSchema / AlertCarouselSchema / CustomLinkSchema / MenuSchema
 * (still present, untouched, in their original files) instead of reusing
 * HeaderProps and friends directly. Nothing under
 * src/components/sections/header/** or src/components/ui/{Section,Image}.tsx
 * is modified to support this — rolling Header back onto the old
 * Schema-driven pipeline is just: re-add its entry to
 * cms/faststore/sections.ts and delete this file.
 */
import type { ComponentType } from 'react';

import { Header } from '../components/sections/header/Header';
import type { AvailableIcons } from '../components/ui/IconTypes';
import type { ImageWidget } from '../typings/widgets';

/** @title Imagem */
interface AlertCarouselBannerImageCms {
	/** @title Imagem */
	src: ImageWidget;
	/**
	 * @title Texto alternativo
	 * @description Texto alternativo da imagem
	 */
	alt: string;
}

/** @title Banner */
interface AlertCarouselBannerItemCms {
	image: AlertCarouselBannerImageCms;
	link: {
		/**
		 * @title URL
		 * @description URL de redirecionamento do banner
		 */
		url: string;
		/**
		 * @title Abrir em nova aba?
		 * @description Se marcado, o banner redireciona para a URL em uma nova aba
		 * @widget checkboxes
		 */
		openInNewTab?: boolean;
	};
}

interface AlertCarouselBannersConfigCms {
	/** @title Largura */
	width: number;
	/** @title Altura */
	height: number;
	/** @title Banners */
	items?: AlertCarouselBannerItemCms[];
}

/** @title Alertas */
interface AlertCarouselCmsProps {
	/** @title Configuração de banners - Mobile */
	mobile: AlertCarouselBannersConfigCms;
	/** @title Configuração de banners - Desktop */
	desktop: AlertCarouselBannersConfigCms;
}

/** @title Item */
interface CustomLinkCmsProps {
	/** @title URL */
	url: string;
	/** @title Ícone */
	icon: AvailableIcons;
	/** @title Texto */
	text: string;
	/** @title Largura */
	width?: number;
	/** @title Altura */
	height?: number;
	/** @title Abrir em nova aba? */
	openInNewTab?: boolean;
	/**
	 * @title Mostrar no desktop?
	 * @default true
	 */
	showInDesktop?: boolean;
	/**
	 * @title Destacar no mobile?
	 * @description Se marcado, o link aparecerá acima do menu (mobile)
	 */
	highlightInMobile?: boolean;
}

interface MenuLabelCms {
	/**
	 * @title Nome/Título
	 * @description Nome do item / Título do submenu
	 */
	text: string;
	/** @title URL */
	url?: string;
	/**
	 * @title Tipo de destaque
	 * @default regular
	 */
	highlightType?: 'regular' | 'new' | 'outlet';
}

// JSON Schema has no clean way to represent an arbitrarily deep recursive
// type, so the CMS-configurable menu is unrolled to a fixed depth instead —
// same limit the old hand-written buildSchema(2) enforced. Title is a
// Mustache template (supported by the deco admin): shows label.text — the
// item's own name — in the list, instead of a static "Item" label (see
// src/components/sections/header/menu/index.tsx's buildSchema).
/** @title {{{label.text}}} */
interface MenuItemLevel2Cms {
	label?: MenuLabelCms;
}

/** @title {{{label.text}}} */
interface MenuItemLevel1Cms {
	label?: MenuLabelCms;
	children?: MenuItemLevel2Cms[];
}

/** @title {{{label.text}}} */
interface MenuItemLevel0Cms {
	label?: MenuLabelCms;
	children?: MenuItemLevel1Cms[];
}

/** @title Configuração do menu (navbar) */
interface MenuCmsProps {
	items?: MenuItemLevel0Cms[];
}

interface SectionMarginsCms {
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
}

/** @title Propriedades da seção */
interface SectionCmsProps {
	/**
	 * @title Margens mobile
	 * @description Margens da seção para dispositivos móveis
	 */
	mobile?: SectionMarginsCms;
	/**
	 * @title Margens desktop
	 * @description Margens da seção para dispositivos desktop
	 */
	desktop?: SectionMarginsCms;
}

/** @title Header - Lojas Torra */
interface HeaderCmsProps {
	sectionProps: SectionCmsProps;
	alertCarousel: AlertCarouselCmsProps;
	/** @title Links do header */
	links: CustomLinkCmsProps[];
	menu: MenuCmsProps;
}

// Header's real runtime Props (HeaderProps) require more than what's
// CMS-configurable — same mismatch the old schema-derived adapters in this
// directory already accept via their own `as unknown as ComponentType<Props>`
// cast (see generate-deco-sections.ts).
const FastStoreSection = Header as unknown as ComponentType<HeaderCmsProps>;

export default function HeaderSection(props: HeaderCmsProps) {
	return <FastStoreSection {...props} />;
}
