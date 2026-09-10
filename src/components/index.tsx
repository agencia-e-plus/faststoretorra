if (typeof window === 'undefined') {
	// This runs before FastStore imports its Content Platform client. The adapter patches
	// ClientCP.prototype, so page content is served from `.deco/blocks` instead of the remote
	// CP Data Plane — keeping the store's content editable through the Deco CMS.
	// eslint-disable-next-line @typescript-eslint/no-require-imports
	require('../server/deco-cms-adapter').installDecoCmsAdapter();
} else if (process.env.NODE_ENV === 'development') {
	// Dev-only: auto-reload the page when a `.deco/blocks/*.json` file changes, driven by the
	// adapter's live-reload SSE server. Loaded as a split chunk under the client branch so the
	// production build tree-shakes it away entirely.
	void import('./dev/deco-live-reload').then(({ startDecoLiveReload }) => startDecoLiveReload());
}

import { BannerMosaic } from './sections/banner-mosaic';
import { BannerNewsCarrousel } from './sections/banner-news-carrousel';
import { BannerRow } from './sections/banner-row';
import { BannerShelf } from './sections/banner-shelf';
import { BannerSlider } from './sections/banner-slider';
import { CampaignCarouselPLP } from './sections/campaign-carousel-plp';
import { DescriptionSEOPLP } from './sections/description-seo-plp';
import { SuggestionsPLP } from './sections/suggestions-plp';
import { Benefits } from './sections/benefits';
import { GlobalConfig } from './sections/global-config';
import { Footer } from './sections/footer';
import { Header } from './sections/header';
import { ProductShelf } from './sections/product-shelf';
import { SearchResult } from './sections/search-result';
import { ProductDetails } from './sections/product-details';
import { BuyTogether } from './sections/buy-together';
import { CodePlayer } from './sections/code-player';
import { KonfidencyReviews } from './sections/konfidency-reviews';
import { KonfidencyStoreReviewCarousel } from './sections/konfidency-store-review-carousel';
import { InstitutionalMenu } from './sections/institutional/menu';
import { StaticBreadcrumb } from './sections/breadcrumb';
import { AboutUs } from './sections/institutional/about-us';
import { Newsletter } from './sections/newsletter';
import { ContactUs } from './sections/institutional/contact-us';
import { ExchangesAndReturns } from './sections/institutional/exchanges-and-returns';
import { BannerCompreERetire } from './sections/banner-compre-e-retire';
import { Paragraph } from './sections/paragraph';
import { Container } from './sections/container';
import { CategoryList } from './sections/category-list';
import { OurStores } from './sections/our-stores';
import { Steps } from './sections/steps';
import { InstitutionalBenefits } from './sections/institutional-benefits';
import { FAQ } from './sections/faq';
import { FAQV2 } from './sections/faq-v2';
import { BannerFullWidth } from './sections/banner-full-width';
import { ThreeBannerGrid } from './sections/three-banner-grid';
import { ImageGallery } from './sections/image-gallery';
import { VideoGrid } from './sections/video-grid';
import { CallToActionApp } from './sections/call-to-action-app';
import { CouponsGallery } from './sections/coupons-gallery';
import { BannerWithForm } from './sections/banner-with-form';
import { PageBlackFriday } from './sections/page-black-friday';
import { LinkTree } from './sections/link-tree';
import { TextRow } from './sections/text-row';
import { AppBenefits } from './sections/app-benefits';
import { AdminLinks } from './sections/admin-links';
import { SealsDashboard } from './sections/seals-dashboard';
import { DashboardHeader } from './sections/dashboard-header';
import { DashboardFooter } from './sections/dashboard-footer';
import { ProductAnalysis } from './sections/product-analysis';
import { NoIndex } from './sections/no-index';
import { ThirdPartyScripts } from './sections/third-party-scripts';

// Exports all sections

export default {
	GlobalConfig,
	Header,
	BannerSlider,
	BannerMosaic,
	BannerNewsCarrousel,
	BannerRow,
	BannerShelf,
	CampaignCarouselPLP,
	DescriptionSEOPLP,
	SuggestionsPLP,
	Benefits,
	ProductShelf,
	SearchResult,
	ProductDetails,
	BuyTogether,
	Footer,
	CodePlayer,
	KonfidencyReviews,
	KonfidencyStoreReviewCarousel,
	InstitutionalMenu,
	StaticBreadcrumb,
	AboutUs,
	Newsletter,
	ContactUs,
	ExchangesAndReturns,
	BannerCompreERetire,
	Paragraph,
	Container,
	CategoryList,
	OurStores,
	Steps,
	InstitutionalBenefits,
	FAQ,
	FAQV2,
	BannerFullWidth,
	ThreeBannerGrid,
	ImageGallery,
	VideoGrid,
	CallToActionApp,
	CouponsGallery,
	BannerWithForm,
	PageBlackFriday,
	LinkTree,
	TextRow,
	AppBenefits,
	AdminLinks,
	SealsDashboard,
	DashboardHeader,
	DashboardFooter,
	ProductAnalysis,
	NoIndex,
	ThirdPartyScripts,
};
