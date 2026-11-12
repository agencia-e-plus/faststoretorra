/**
 * Deco section for `Header`. The exported `Props` interface IS the CMS
 * schema — `deco schema` writes `.deco/schema.gen.json` from these types. Edit the types
 * here to change the section's CMS form; do not replace `Props` with
 * React.ComponentProps or Parameters<typeof Header>.
 */
import type { ComponentType } from 'react';

import { Header } from '../components/sections/header';

/**
 * @title {{{path}}}
 */
export interface HideOnPath {
	/**
	 * @title Path
	 * @description Pathname completo, com barra inicial (ex.: /product-view-analysis)
	 */
	path: string;
}

/**
 * @title Header - Lojas Torra
 */
export interface Props {
	/**
	 * @title Skip lazy loading
	 * @description Inclui o HTML da seção no documento inicial (SSR/SSG), sem ViewportObserver. Recomendado para header.
	 * @default true
	 */
	skipLazyLoadingSection?: boolean;
	/**
	 * @title Ocultar nestas URLs
	 * @description Pathnames (com `/` inicial) onde o Header da loja não renderiza — use em landings com chrome próprio (ex.: dashboard, Black Friday).
	 */
	hideOnPaths?: HideOnPath[];
	/**
	 * @title Desativar Trinio
	 * @description Quando ativo, o botão Fechar pedido do minicart redireciona para o checkout nativo.
	 * @default false
	 */
	disableTrinioCheckout?: boolean;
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
	 * @title Alertas
	 */
	alertCarousel?: {
		/**
		 * @title Configuração de banners - Mobile
		 */
		mobile?: {
			/**
			 * @title Largura
			 */
			width?: number;
			/**
			 * @title Altura
			 */
			height?: number;
			/**
			 * @title Banners
			 */
			items?: Banner[];
		};
		/**
		 * @title Configuração de banners - Desktop
		 */
		desktop?: {
			/**
			 * @title Largura
			 */
			width?: number;
			/**
			 * @title Altura
			 */
			height?: number;
			/**
			 * @title Banners
			 */
			items?: Banner1[];
		};
	};
	/**
	 * @title Links do header
	 */
	links?: Item[];
	/**
	 * @title Configuração do menu (navbar)
	 */
	menu?: {
		items?: LabelText2[];
	};
}
/**
 * @title Banner
 */
export interface Banner {
	/**
	 * @title Imagem
	 */
	image?: {
		/**
		 * @title Imagem
		 * @format image-uri
		 */
		src: string;
		/**
		 * @title Texto alternativo
		 * @description Texto alternativo da imagem
		 */
		alt: string;
	};
	/**
	 * @title Link
	 */
	link?: {
		/**
		 * @title URL
		 * @description URL de redirecionamento do banner
		 */
		url?: string;
		/**
		 * @title Abrir em nova aba?
		 * @description Se marcado, o banner redireciona para a URL em uma nova aba
		 * @widget checkboxes
		 */
		openInNewTab?: boolean;
	};
}
/**
 * @title Banner
 */
export interface Banner1 {
	/**
	 * @title Imagem
	 */
	image?: {
		/**
		 * @title Imagem
		 * @format image-uri
		 */
		src: string;
		/**
		 * @title Texto alternativo
		 * @description Texto alternativo da imagem
		 */
		alt: string;
	};
	/**
	 * @title Link
	 */
	link?: {
		/**
		 * @title URL
		 * @description URL de redirecionamento do banner
		 */
		url?: string;
		/**
		 * @title Abrir em nova aba?
		 * @description Se marcado, o banner redireciona para a URL em uma nova aba
		 * @widget checkboxes
		 */
		openInNewTab?: boolean;
	};
}
/**
 * @title Item
 */
export interface Item {
	/**
	 * @title URL
	 */
	url: string;
	/**
	 * @title Texto
	 */
	text: string;
	/**
	 * @title Ícone
	 */
	icon:
		| 'Alert'
		| 'App'
		| 'Arrow'
		| 'ArrowDown'
		| 'ArrowLeft'
		| 'ArrowLeftCircle'
		| 'ArrowLeftCircleBg'
		| 'ArrowLeftCircleCart'
		| 'ArrowLeftCircleDark'
		| 'ArrowLeftVar'
		| 'ArrowRight'
		| 'ArrowRightCircle'
		| 'ArrowRightCircleBg'
		| 'ArrowRightCircleDark'
		| 'ArrowRightDown'
		| 'ArrowRightVar'
		| 'ArrowsPointingOut'
		| 'Bag'
		| 'BannerArrowLeft'
		| 'Bars3'
		| 'Bars3White'
		| 'Blog'
		| 'BlogWithB'
		| 'BreadcrumbArrow'
		| 'BuyTogetherChecked'
		| 'Calculator'
		| 'Card'
		| 'Chat'
		| 'Check'
		| 'Checked'
		| 'CheckoutBag'
		| 'CheckoutBuyTogetherEqual'
		| 'CheckoutBuyTogetherPlus'
		| 'CheckoutChevronDown'
		| 'CheckoutEdit'
		| 'CheckoutGift'
		| 'CheckoutHomePin'
		| 'CheckoutInputCheck'
		| 'CheckoutLock'
		| 'CheckoutMapPin'
		| 'CheckoutMapPinStar'
		| 'CheckoutMinus'
		| 'CheckoutMobileMinus'
		| 'CheckoutMobilePlus'
		| 'CheckoutMoney'
		| 'CheckoutPin'
		| 'CheckoutPlus'
		| 'CheckoutRedudantX'
		| 'CheckoutRefresh'
		| 'CheckoutShipping'
		| 'CheckoutTrash'
		| 'CheckoutUnion'
		| 'CheckoutWarning'
		| 'ChevronDown'
		| 'ChevronDownOld'
		| 'ChevronLeft'
		| 'ChevronRight'
		| 'ChevronUp'
		| 'Circle'
		| 'Clipboard'
		| 'Close'
		| 'Close-Cookie'
		| 'Close-Shipping'
		| 'CollapsableArrow'
		| 'creditCard'
		| 'DebitCard'
		| 'Deco'
		| 'Delivery'
		| 'DescChevronDown'
		| 'DescChevronUp'
		| 'Diners'
		| 'Discord'
		| 'Discount'
		| 'DiscountRounded'
		| 'DiscountTag'
		| 'DiscountWithBg'
		| 'DownloadApp'
		| 'Ellipse'
		| 'Elo'
		| 'Email'
		| 'EPlus'
		| 'Facebook'
		| 'FaleConosco'
		| 'Faq'
		| 'Filter'
		| 'FilterBars'
		| 'FilterList'
		| 'FindStore'
		| 'FindStoreWhite'
		| 'FreeShipping'
		| 'Gift'
		| 'Heart'
		| 'Help'
		| 'Home'
		| 'Horizontal3Bars'
		| 'House'
		| 'Hypercard'
		| 'Info'
		| 'InputError'
		| 'InputSuccess'
		| 'Instagram'
		| 'Iphone'
		| 'LayoutHorizontal'
		| 'LayoutMosaic'
		| 'LayoutSquare'
		| 'LetsEncrypt'
		| 'Linkedin'
		| 'LinkProductAnalysis'
		| 'Loading'
		| 'Location'
		| 'LocationPin'
		| 'Logo'
		| 'LogoNormalized'
		| 'MagnifyingGlass'
		| 'MagnifyingGlassOld'
		| 'MagnifyingGlassProductAnalysis'
		| 'Map'
		| 'MapPin'
		| 'Mastercard'
		| 'Microphone'
		| 'Minus'
		| 'OrderBy'
		| 'PaymentMethodsChevron'
		| 'Percent'
		| 'Person'
		| 'Phone'
		| 'PhoneCall'
		| 'Pix'
		| 'pixCard'
		| 'Plus'
		| 'ProductCard'
		| 'ProductZoom'
		| 'QuestionMarkCircle'
		| 'Questions'
		| 'Replace'
		| 'Return'
		| 'RoundCheck'
		| 'RoundedEmail'
		| 'Sac'
		| 'Sale'
		| 'Security'
		| 'ShoppingCart'
		| 'SizeArrowLeft'
		| 'SizeArrowRight'
		| 'SolarSaleLinear'
		| 'SpecialCollection'
		| 'Spinner'
		| 'Store'
		| 'TableSearch'
		| 'Tiktok'
		| 'Timer'
		| 'torraCard'
		| 'TorraLogo'
		| 'TorraLogoBg'
		| 'TorraSkewFill'
		| 'Trash'
		| 'TriangleDown'
		| 'Trolley'
		| 'Truck'
		| 'TruckCheckout'
		| 'Twitter'
		| 'TwoCards'
		| 'User'
		| 'Vertical3Bars'
		| 'Vertical4Bars'
		| 'Visa'
		| 'Vtex'
		| 'VtexCertified'
		| 'WhatsApp'
		| 'WhatsAppPrimary'
		| 'Wishlist'
		| 'WishlistFill'
		| 'X'
		| 'XMark'
		| 'Youtube';
	/**
	 * @title Largura (desktop)
	 * @description Largura do ícone na barra superior do desktop
	 */
	width?: number;
	/**
	 * @title Altura (desktop)
	 * @description Altura do ícone na barra superior do desktop
	 */
	height?: number;
	/**
	 * @title Largura (mobile)
	 * @description Largura do ícone no menu mobile. Se vazio, usa o tamanho padrão do site atual.
	 */
	mobileWidth?: number;
	/**
	 * @title Altura (mobile)
	 * @description Altura do ícone no menu mobile. Se vazio, usa o tamanho padrão do site atual.
	 */
	mobileHeight?: number;
	/**
	 * @title Abrir em nova aba?
	 */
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
/**
 * @title {{{label.text}}}
 */
export interface LabelText2 {
	label?: {
		/**
		 * @title Nome/Título
		 * @description Nome do item / Título do submenu
		 */
		text?: string;
		/**
		 * @title URL
		 */
		url?: string;
		/**
		 * @title Tipo de destaque
		 * @default regular
		 */
		highlightType?: 'regular' | 'new' | 'outlet';
	};
	children?: LabelText1[];
}
/**
 * @title {{{label.text}}}
 */
export interface LabelText1 {
	label?: {
		/**
		 * @title Nome/Título
		 * @description Nome do item / Título do submenu
		 */
		text?: string;
		/**
		 * @title URL
		 */
		url?: string;
		/**
		 * @title Tipo de destaque
		 * @default regular
		 */
		highlightType?: 'regular' | 'new' | 'outlet';
	};
	children?: LabelText[];
}
/**
 * @title {{{label.text}}}
 */
export interface LabelText {
	label?: {
		/**
		 * @title Nome/Título
		 * @description Nome do item / Título do submenu
		 */
		text?: string;
		/**
		 * @title URL
		 */
		url?: string;
		/**
		 * @title Tipo de destaque
		 * @default regular
		 */
		highlightType?: 'regular' | 'new' | 'outlet';
	};
}

// FastStore component types describe their internal runtime contract and may
// require fields that its CMS schema leaves optional. Keep that mismatch at
// this private bridge; Deco must only see the schema-derived Props above.
const FastStoreSection = Header as unknown as ComponentType<Props>;

export default function HeaderSection(props: Props) {
	return <FastStoreSection {...props} />;
}
