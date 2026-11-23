import dynamic from 'next/dynamic';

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
import { BannerSlider } from './sections/banner-slider';
import { Benefits } from './sections/benefits';
import { GlobalConfig } from './sections/global-config';
import { Footer } from './sections/footer';
import { Header } from './sections/header';
import { CodePlayer } from './sections/code-player';
import { EmailCapture } from './sections/email-capture';
import { KonfidencyReviews } from './sections/konfidency-reviews';
import { Newsletter } from './sections/newsletter';
import { ThirdPartyScripts } from './sections/third-party-scripts';
import { Loader } from './ui/Loader';

const ProductShelf = dynamic(() => import('./sections/product-shelf').then((module) => module.ProductShelf), {
	loading: () => <Loader />,
});
const BannerRow = dynamic(() => import('./sections/banner-row').then((module) => module.BannerRow));
const BannerShelf = dynamic(() => import('./sections/banner-shelf').then((module) => module.BannerShelf));
const CampaignCarouselPLP = dynamic(() =>
	import('./sections/campaign-carousel-plp').then((module) => module.CampaignCarouselPLP),
);
const DescriptionSEOPLP = dynamic(() =>
	import('./sections/description-seo-plp').then((module) => module.DescriptionSEOPLP),
);
const SuggestionsPLP = dynamic(() => import('./sections/suggestions-plp').then((module) => module.SuggestionsPLP));
const SizeLinks = dynamic(() => import('./sections/size-links').then((module) => module.SizeLinks));
const TopFilters = dynamic(() => import('./sections/top-filters').then((module) => module.TopFilters));
const PersonalizedShelf = dynamic(() =>
	import('./sections/personalized-shelf').then((module) => module.PersonalizedShelf),
);
const WishListShelf = dynamic(() =>
	import('./sections/wishlist-shelf').then((module) => module.WishListShelf),
);
const SearchResult = dynamic(() => import('./sections/search-result').then((module) => module.SearchResult));
const ProductDetails = dynamic(() => import('./sections/product-details').then((module) => module.ProductDetails));
const BuyTogether = dynamic(() => import('./sections/buy-together').then((module) => module.BuyTogether));
const KonfidencyStoreReviewCarousel = dynamic(() =>
	import('./sections/konfidency-store-review-carousel').then((module) => module.KonfidencyStoreReviewCarousel),
);
const InstitutionalMenu = dynamic(() =>
	import('./sections/institutional/menu').then((module) => module.InstitutionalMenu),
);
const StaticBreadcrumb = dynamic(() => import('./sections/breadcrumb').then((module) => module.StaticBreadcrumb));
const AboutUs = dynamic(() => import('./sections/institutional/about-us').then((module) => module.AboutUs));
const ContactUs = dynamic(() => import('./sections/institutional/contact-us').then((module) => module.ContactUs));
const ExchangesAndReturns = dynamic(() =>
	import('./sections/institutional/exchanges-and-returns').then((module) => module.ExchangesAndReturns),
);
const BannerCompreERetire = dynamic(() =>
	import('./sections/banner-compre-e-retire').then((module) => module.BannerCompreERetire),
);
const Paragraph = dynamic(() => import('./sections/paragraph').then((module) => module.Paragraph));
const Container = dynamic(() => import('./sections/container').then((module) => module.Container));
const CategoryList = dynamic(() => import('./sections/category-list').then((module) => module.CategoryList));
const OurStores = dynamic(() => import('./sections/our-stores').then((module) => module.OurStores));
const Steps = dynamic(() => import('./sections/steps').then((module) => module.Steps));
const InstitutionalBenefits = dynamic(() =>
	import('./sections/institutional-benefits').then((module) => module.InstitutionalBenefits),
);
const FAQ = dynamic(() => import('./sections/faq').then((module) => module.FAQ));
const FAQV2 = dynamic(() => import('./sections/faq-v2').then((module) => module.FAQV2));
const BannerFullWidth = dynamic(() => import('./sections/banner-full-width').then((module) => module.BannerFullWidth));
const ThreeBannerGrid = dynamic(() => import('./sections/three-banner-grid').then((module) => module.ThreeBannerGrid));
const ImageGallery = dynamic(() => import('./sections/image-gallery').then((module) => module.ImageGallery));
const VideoGrid = dynamic(() => import('./sections/video-grid').then((module) => module.VideoGrid));
const CallToActionApp = dynamic(() => import('./sections/call-to-action-app').then((module) => module.CallToActionApp));
const CouponsGallery = dynamic(() => import('./sections/coupons-gallery').then((module) => module.CouponsGallery));
const BannerWithForm = dynamic(() => import('./sections/banner-with-form').then((module) => module.BannerWithForm));
const PageBlackFriday = dynamic(() => import('./sections/page-black-friday').then((module) => module.PageBlackFriday));
const LinkTree = dynamic(() => import('./sections/link-tree').then((module) => module.LinkTree));
const TextRow = dynamic(() => import('./sections/text-row').then((module) => module.TextRow));
const AppBenefits = dynamic(() => import('./sections/app-benefits').then((module) => module.AppBenefits));
const AdminLinks = dynamic(() => import('./sections/admin-links').then((module) => module.AdminLinks));
const SealsDashboard = dynamic(() => import('./sections/seals-dashboard').then((module) => module.SealsDashboard));
const DashboardHeader = dynamic(() => import('./sections/dashboard-header').then((module) => module.DashboardHeader));
const DashboardFooter = dynamic(() => import('./sections/dashboard-footer').then((module) => module.DashboardFooter));
const ProductAnalysis = dynamic(() => import('./sections/product-analysis').then((module) => module.ProductAnalysis));
const NoIndex = dynamic(() => import('./sections/no-index').then((module) => module.NoIndex));
const HomeOpenGraph = dynamic(() => import('./sections/home-open-graph').then((module) => module.HomeOpenGraph));
const Iframe = dynamic(() => import('./sections/iframe').then((module) => module.Iframe));
const Wishlist = dynamic(() => import('./sections/wishlist').then((module) => module.Wishlist));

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
	SizeLinks,
	TopFilters,
	Benefits,
	ProductShelf,
	PersonalizedShelf,
	WishListShelf,
	SearchResult,
	ProductDetails,
	BuyTogether,
	Footer,
	CodePlayer,
	EmailCapture,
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
	HomeOpenGraph,
	Iframe,
	Wishlist,
	ThirdPartyScripts,
};
