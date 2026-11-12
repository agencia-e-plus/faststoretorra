/**
 * Deco section for `Steps`. The exported `Props` interface IS the CMS
 * schema — `deco schema` writes `.deco/schema.gen.json` from these types. Edit the types
 * here to change the section's CMS form; do not replace `Props` with
 * React.ComponentProps or Parameters<typeof Steps>.
 */
import type { ComponentType } from 'react';

import { Steps } from '../components/sections/steps';

/**
 * @title Steps - Lojas Torra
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
	 * @title Texto superior
	 */
	upperText?: string;
	/**
	 * @title Título principal
	 */
	title?: string;
	/**
	 * @title Descrição
	 */
	description?: string;
	/**
	 * @title Passos
	 */
	steps?: Passo[];
}
/**
 * @title Passo
 */
export interface Passo {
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
	 * @title Largura do ícone (px)
	 */
	iconWidth: number;
	/**
	 * @title Altura do ícone (px)
	 */
	iconHeight: number;
	/**
	 * @title Título
	 */
	title: string;
	/**
	 * @title Descrição
	 * @format rich-text
	 */
	description: string;
}

// FastStore component types describe their internal runtime contract and may
// require fields that its CMS schema leaves optional. Keep that mismatch at
// this private bridge; Deco must only see the schema-derived Props above.
const FastStoreSection = Steps as unknown as ComponentType<Props>;

export default function StepsSection(props: Props) {
	return <FastStoreSection {...props} />;
}
