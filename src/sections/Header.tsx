/**
 * Hand-written CMS section bridge for Header.
 *
 * Unlike the sibling adapters in this directory, this one is NOT generated
 * from cms/faststore/sections.json — blocks-cli infers Header's CMS schema
 * straight from the JSDoc-annotated types below.
 *
 * Nothing under src/components/sections/header/** or src/components/ui/**
 * has its field types changed to support this (only JSDoc was added, which
 * doesn't affect the still-present HeaderSchema/SectionSchema/
 * AlertCarouselSchema/CustomLinkSchema/MenuSchema's type-checking). This file
 * reuses those real types via Omit/indexed access wherever their shape is
 * already CMS-safe (CustomLinkProps, LabelProps, Banner's link, Header's own
 * `links` field), and only introduces new types for the spots where it
 * isn't:
 *   - Section's margins (the real field type pulls in csstype's full
 *     marginTop/marginBottom unions + MDN doc comments via
 *     Pick<CSSProperties, ...>)
 *   - the banner image src/alt bridge (real `image: ImageProps` pulls in
 *     next/image's full contract via a non-plain-string `src` union)
 *   - the menu recursion depth cap (JSON Schema can't represent the
 *     unbounded `ItemProps.children` recursion; the old hand-written
 *     buildSchema(2) capped it at the same depth)
 *
 * Composed types don't inherit T's own object-level @title — an
 * `interface X extends Omit<T, K> {...}` needs its own @title (blocks-cli
 * reads it off the interface's own symbol), and a `type X = Omit<T, K> &
 * {...}` can't carry one at all (intersections merge each member's already-
 * resolved title, never the intersection's own symbol) — so the composed
 * types below use `interface extends`, not `&`, wherever a title matters.
 * Any field being overridden this way also loses its own JSDoc and is
 * re-annotated explicitly at the point of override.
 *
 * Rolling Header back onto the old Schema-driven pipeline is just: re-add
 * its entry to cms/faststore/sections.ts and delete this file.
 */
import type { ComponentType } from 'react';

import type { AlertCarouselProps } from '../components/sections/header/alert-carousel';
import { Header, type HeaderProps } from '../components/sections/header/Header';
import type { LabelProps, MenuProps } from '../components/sections/header/menu';
import type { BannerProps } from '../components/ui/Banner';
import type { ImageWidget } from '../typings/widgets';

/** @title Propriedades da seção */
interface SectionCmsProps {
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
}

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
	link: BannerProps['link'];
}

// Note: this must be an `interface X extends Omit<...>` — a `type X =
// Omit<...> & {...}` (intersection) is invisible to blocks-cli's own-title
// lookup, which only reads a type's alias/interface symbol for plain object
// types, not for intersections (it merges each intersection member's
// *resolved* title/description instead, which none of these members have).
/** @title Alertas */
interface AlertCarouselCmsProps extends Omit<AlertCarouselProps, 'carouselInterval' | 'mobile' | 'desktop'> {
	/** @title Configuração de banners - Mobile */
	mobile: Omit<AlertCarouselProps['mobile'], 'items'> & {
		/** @title Banners */
		items?: AlertCarouselBannerItemCms[];
	};
	/** @title Configuração de banners - Desktop */
	desktop: Omit<AlertCarouselProps['desktop'], 'items'> & {
		/** @title Banners */
		items?: AlertCarouselBannerItemCms[];
	};
}

// JSON Schema has no clean way to represent an arbitrarily deep recursive
// type, so the CMS-configurable menu is unrolled to a fixed depth instead —
// same limit the old hand-written buildSchema(2) enforced. Title is a
// Mustache template (supported by the deco admin): shows label.text — the
// item's own name — in the list (see menu/index.tsx's buildSchema).
/** @title {{{label.text}}} */
interface MenuItemLevel2Cms {
	label?: LabelProps;
}

/** @title {{{label.text}}} */
interface MenuItemLevel1Cms {
	label?: LabelProps;
	children?: MenuItemLevel2Cms[];
}

/** @title {{{label.text}}} */
interface MenuItemLevel0Cms {
	label?: LabelProps;
	children?: MenuItemLevel1Cms[];
}

/** @title Configuração do menu (navbar) */
interface MenuCmsProps extends Omit<MenuProps, 'gaEvent' | 'items'> {
	items?: MenuItemLevel0Cms[];
}

/** @title Header - Lojas Torra */
interface HeaderCmsProps extends Omit<HeaderProps, 'sectionProps' | 'alertCarousel' | 'menu'> {
	sectionProps: SectionCmsProps;
	alertCarousel: AlertCarouselCmsProps;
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
