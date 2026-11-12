import dynamic from 'next/dynamic';

if (typeof window === 'undefined') {
	// This runs before FastStore imports its Content Platform client. The adapter patches
	// ClientCP.prototype, so page content is served from the Deco CMS release (read at runtime from
	// the delivery CDN) instead of the remote CP Data Plane.
	// eslint-disable-next-line @typescript-eslint/no-require-imports
	require('../server/deco-cms-adapter').installDecoCmsAdapter();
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
import { DecoStudio } from './deco/studio-bridge';
import { withStudioMarker } from './deco/studio-marker';
import { EmptyState as NativeEmptyState, getOverriddenSection } from '@faststore/core';

const ProductShelf = dynamic(
	() => import('./sections/product-shelf').then((module) => withStudioMarker(module.ProductShelf, 'ProductShelf')),
	{
		loading: () => <Loader />,
	},
);
const BannerRow = dynamic(() =>
	import('./sections/banner-row').then((module) => withStudioMarker(module.BannerRow, 'BannerRow')),
);
const BannerShelf = dynamic(() =>
	import('./sections/banner-shelf').then((module) => withStudioMarker(module.BannerShelf, 'BannerShelf')),
);
const CampaignCarouselPLP = dynamic(() =>
	import('./sections/campaign-carousel-plp').then((module) =>
		withStudioMarker(module.CampaignCarouselPLP, 'CampaignCarouselPLP'),
	),
);
const DescriptionSEOPLP = dynamic(() =>
	import('./sections/description-seo-plp').then((module) =>
		withStudioMarker(module.DescriptionSEOPLP, 'DescriptionSEOPLP'),
	),
);
const SuggestionsPLP = dynamic(() =>
	import('./sections/suggestions-plp').then((module) => withStudioMarker(module.SuggestionsPLP, 'SuggestionsPLP')),
);
const SizeLinks = dynamic(() =>
	import('./sections/size-links').then((module) => withStudioMarker(module.SizeLinks, 'SizeLinks')),
);
const TopFilters = dynamic(() =>
	import('./sections/top-filters').then((module) => withStudioMarker(module.TopFilters, 'TopFilters')),
);
const PersonalizedShelf = dynamic(() =>
	import('./sections/personalized-shelf').then((module) =>
		withStudioMarker(module.PersonalizedShelf, 'PersonalizedShelf'),
	),
);
const SearchResult = dynamic(() =>
	import('./sections/search-result').then((module) => withStudioMarker(module.SearchResult, 'SearchResult')),
);
const ProductDetails = dynamic(() =>
	import('./sections/product-details').then((module) => withStudioMarker(module.ProductDetails, 'ProductDetails')),
);
const BuyTogether = dynamic(() =>
	import('./sections/buy-together').then((module) => withStudioMarker(module.BuyTogether, 'BuyTogether')),
);
const KonfidencyStoreReviewCarousel = dynamic(() =>
	import('./sections/konfidency-store-review-carousel').then((module) =>
		withStudioMarker(module.KonfidencyStoreReviewCarousel, 'KonfidencyStoreReviewCarousel'),
	),
);
const InstitutionalMenu = dynamic(() =>
	import('./sections/institutional/menu').then((module) =>
		withStudioMarker(module.InstitutionalMenu, 'InstitutionalMenu'),
	),
);
const StaticBreadcrumb = dynamic(() =>
	import('./sections/breadcrumb').then((module) => withStudioMarker(module.StaticBreadcrumb, 'StaticBreadcrumb')),
);
const AboutUs = dynamic(() =>
	import('./sections/institutional/about-us').then((module) => withStudioMarker(module.AboutUs, 'AboutUs')),
);
const ContactUs = dynamic(() =>
	import('./sections/institutional/contact-us').then((module) => withStudioMarker(module.ContactUs, 'ContactUs')),
);
const ExchangesAndReturns = dynamic(() =>
	import('./sections/institutional/exchanges-and-returns').then((module) =>
		withStudioMarker(module.ExchangesAndReturns, 'ExchangesAndReturns'),
	),
);
const BannerCompreERetire = dynamic(() =>
	import('./sections/banner-compre-e-retire').then((module) =>
		withStudioMarker(module.BannerCompreERetire, 'BannerCompreERetire'),
	),
);
const Paragraph = dynamic(() =>
	import('./sections/paragraph').then((module) => withStudioMarker(module.Paragraph, 'Paragraph')),
);
const Container = dynamic(() =>
	import('./sections/container').then((module) => withStudioMarker(module.Container, 'Container')),
);
const CategoryList = dynamic(() =>
	import('./sections/category-list').then((module) => withStudioMarker(module.CategoryList, 'CategoryList')),
);
const OurStores = dynamic(() =>
	import('./sections/our-stores').then((module) => withStudioMarker(module.OurStores, 'OurStores')),
);
const Steps = dynamic(() => import('./sections/steps').then((module) => withStudioMarker(module.Steps, 'Steps')));
const InstitutionalBenefits = dynamic(() =>
	import('./sections/institutional-benefits').then((module) =>
		withStudioMarker(module.InstitutionalBenefits, 'InstitutionalBenefits'),
	),
);
const FAQ = dynamic(() => import('./sections/faq').then((module) => withStudioMarker(module.FAQ, 'FAQ')));
const FAQV2 = dynamic(() => import('./sections/faq-v2').then((module) => withStudioMarker(module.FAQV2, 'FAQV2')));
const BannerFullWidth = dynamic(() =>
	import('./sections/banner-full-width').then((module) =>
		withStudioMarker(module.BannerFullWidth, 'BannerFullWidth'),
	),
);
const ThreeBannerGrid = dynamic(() =>
	import('./sections/three-banner-grid').then((module) =>
		withStudioMarker(module.ThreeBannerGrid, 'ThreeBannerGrid'),
	),
);
const ImageGallery = dynamic(() =>
	import('./sections/image-gallery').then((module) => withStudioMarker(module.ImageGallery, 'ImageGallery')),
);
const VideoGrid = dynamic(() =>
	import('./sections/video-grid').then((module) => withStudioMarker(module.VideoGrid, 'VideoGrid')),
);
const CallToActionApp = dynamic(() =>
	import('./sections/call-to-action-app').then((module) =>
		withStudioMarker(module.CallToActionApp, 'CallToActionApp'),
	),
);
const CouponsGallery = dynamic(() =>
	import('./sections/coupons-gallery').then((module) => withStudioMarker(module.CouponsGallery, 'CouponsGallery')),
);
const BannerWithForm = dynamic(() =>
	import('./sections/banner-with-form').then((module) => withStudioMarker(module.BannerWithForm, 'BannerWithForm')),
);
const PageBlackFriday = dynamic(() =>
	import('./sections/page-black-friday').then((module) =>
		withStudioMarker(module.PageBlackFriday, 'PageBlackFriday'),
	),
);
const LinkTree = dynamic(() =>
	import('./sections/link-tree').then((module) => withStudioMarker(module.LinkTree, 'LinkTree')),
);
const TextRow = dynamic(() =>
	import('./sections/text-row').then((module) => withStudioMarker(module.TextRow, 'TextRow')),
);
const AppBenefits = dynamic(() =>
	import('./sections/app-benefits').then((module) => withStudioMarker(module.AppBenefits, 'AppBenefits')),
);
const AdminLinks = dynamic(() =>
	import('./sections/admin-links').then((module) => withStudioMarker(module.AdminLinks, 'AdminLinks')),
);
const SealsDashboard = dynamic(() =>
	import('./sections/seals-dashboard').then((module) => withStudioMarker(module.SealsDashboard, 'SealsDashboard')),
);
const DashboardHeader = dynamic(() =>
	import('./sections/dashboard-header').then((module) => withStudioMarker(module.DashboardHeader, 'DashboardHeader')),
);
const DashboardFooter = dynamic(() =>
	import('./sections/dashboard-footer').then((module) => withStudioMarker(module.DashboardFooter, 'DashboardFooter')),
);
const ProductAnalysis = dynamic(() =>
	import('./sections/product-analysis').then((module) => withStudioMarker(module.ProductAnalysis, 'ProductAnalysis')),
);
const NoIndex = dynamic(() => import('./sections/no-index').then((module) => module.NoIndex));
const Iframe = dynamic(() => import('./sections/iframe').then((module) => withStudioMarker(module.Iframe, 'Iframe')));
const Wishlist = dynamic(() =>
	import('./sections/wishlist').then((module) => withStudioMarker(module.Wishlist, 'Wishlist')),
);

// FastStore's own EmptyState (the 404, 500 and login pages), registered here only to carry
// Studio's marker; a key in this map replaces the native one.
const EmptyState = getOverriddenSection({ Section: NativeEmptyState });

// Exports all sections. Each one that renders markup is marked for Studio's site editor
// (`withStudioMarker`, src/components/deco/studio-marker.tsx); GlobalConfig, NoIndex and
// ThirdPartyScripts render none, and DecoStudio is the editor's bridge itself.

export default {
	GlobalConfig,
	Header: withStudioMarker(Header, 'Header'),
	BannerSlider: withStudioMarker(BannerSlider, 'BannerSlider'),
	BannerMosaic: withStudioMarker(BannerMosaic, 'BannerMosaic'),
	BannerNewsCarrousel: withStudioMarker(BannerNewsCarrousel, 'BannerNewsCarrousel'),
	BannerRow,
	BannerShelf,
	CampaignCarouselPLP,
	DescriptionSEOPLP,
	SuggestionsPLP,
	SizeLinks,
	TopFilters,
	Benefits: withStudioMarker(Benefits, 'Benefits'),
	ProductShelf,
	PersonalizedShelf,
	SearchResult,
	ProductDetails,
	BuyTogether,
	Footer: withStudioMarker(Footer, 'Footer'),
	CodePlayer: withStudioMarker(CodePlayer, 'CodePlayer'),
	EmailCapture: withStudioMarker(EmailCapture, 'EmailCapture'),
	KonfidencyReviews: withStudioMarker(KonfidencyReviews, 'KonfidencyReviews'),
	KonfidencyStoreReviewCarousel,
	InstitutionalMenu,
	StaticBreadcrumb,
	AboutUs,
	Newsletter: withStudioMarker(Newsletter, 'Newsletter'),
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
	Iframe,
	Wishlist,
	ThirdPartyScripts,
	EmptyState: withStudioMarker(EmptyState, 'EmptyState'),
	DecoStudio,
};
