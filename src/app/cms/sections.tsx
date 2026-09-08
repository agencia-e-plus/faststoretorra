import { BannerMosaic } from 'src/components/sections/banner-mosaic';
import { BannerSlider } from 'src/components/sections/banner-slider';
import { Benefits } from 'src/components/sections/benefits';
import { CodePlayer } from 'src/components/sections/code-player';
import { Footer } from 'src/components/sections/footer';
import { Header } from 'src/components/sections/header';
import { KonfidencyReviews } from 'src/components/sections/konfidency-reviews';
import { Newsletter } from 'src/components/sections/newsletter';
import { NoIndex } from 'src/components/sections/no-index';
import { ProductShelf } from 'src/components/sections/product-shelf';
import { ProductDetails } from 'src/components/sections/product-details';
import { ThirdPartyScripts } from 'src/components/sections/third-party-scripts';
import { GlobalConfig } from 'src/components/sections/global-config';
import { SearchResult } from 'src/components/sections/search-result';
import { AboutUs } from 'src/components/sections/institutional/about-us';
import { AppBenefits } from 'src/components/sections/app-benefits';
import { BannerCompreERetire } from 'src/components/sections/banner-compre-e-retire';
import { BannerFullWidth } from 'src/components/sections/banner-full-width';
import { BannerRow } from 'src/components/sections/banner-row';
import { BannerWithButton } from 'src/components/sections/banner-with-button';
import { BannerWithForm } from 'src/components/sections/banner-with-form';
import { BuyTogether } from 'src/components/sections/buy-together';
import { CallToActionApp } from 'src/components/sections/call-to-action-app';
import { CampaignCarouselPLP } from 'src/components/sections/campaign-carousel-plp';
import { CategoryList } from 'src/components/sections/category-list';
import { ContactUs } from 'src/components/sections/institutional/contact-us';
import { Container } from 'src/components/sections/container';
import { CouponsGallery } from 'src/components/sections/coupons-gallery';
import { DescriptionSEOPLP } from 'src/components/sections/description-seo-plp';
import { FAQ } from 'src/components/sections/faq';
import { FAQV2 } from 'src/components/sections/faq-v2';
import { ImageGallery } from 'src/components/sections/image-gallery';
import { InstitutionalBenefits } from 'src/components/sections/institutional-benefits';
import { InstitutionalMenu } from 'src/components/sections/institutional/menu';
import { LinkTree } from 'src/components/sections/link-tree';
import { OurStores } from 'src/components/sections/our-stores';
import { PageBlackFriday } from 'src/components/sections/page-black-friday';
import { Paragraph } from 'src/components/sections/paragraph';
import { SocialMedia } from 'src/components/sections/social-media';
import { StaticBreadcrumb } from 'src/components/sections/breadcrumb';
import { Steps } from 'src/components/sections/steps';
import { SuggestionsPLP } from 'src/components/sections/suggestions-plp';
import { TextRow } from 'src/components/sections/text-row';
import { ThreeBannerGrid } from 'src/components/sections/three-banner-grid';
import { VideoGrid } from 'src/components/sections/video-grid';

export const cmsSections = {
	header: Header,
	footer: Footer,
	Header,
	Footer,
	'BannerMosaic - Calcados_Marcas': BannerMosaic,
	'BannerMosaic - GrandesMarcas_home': BannerMosaic,
	'BannerRow - Categories': BannerRow,
	BannerMosaic,
	BannerCompreERetire,
	BannerFullWidth,
	BannerRow,
	BannerSlider,
	BannerWithButton,
	BannerWithForm,
	Benefits,
	BuyTogether,
	CallToActionApp,
	CampaignCarouselPLP,
	'CategoryList - BolinhasPersonagens': CategoryList,
	CategoryList,
	CodePlayer,
	ContactUs,
	Container,
	CouponsGallery,
	DescriptionSEOPLP,
	'DescriptionSEOPLP - Category': DescriptionSEOPLP,
	FAQ,
	FAQV2,
	GlobalConfig,
	ImageGallery,
	InstitutionalBenefits,
	InstitutionalMenu,
	KonfidencyReviews,
	LinkTree,
	Newsletter,
	NoIndex,
	OurStores,
	PageBlackFriday,
	Paragraph,
	ProductShelf,
	ProductDetails,
	SearchResult,
	'SearchResult - Category': SearchResult,
	'SearchResult - Paginas': SearchResult,
	SocialMedia,
	StaticBreadcrumb,
	Steps,
	SuggestionsPLP,
	TextRow,
	ThirdPartyScripts,
	ThreeBannerGrid,
	VideoGrid,
	'Rotativo Topo Category - CampaignCarouselPLP': CampaignCarouselPLP,
	AboutUs,
	AppBenefits,
} as const;
