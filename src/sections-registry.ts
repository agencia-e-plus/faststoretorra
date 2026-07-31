/**
 * @fileoverview Registry of section schemas (source of truth for the deco schema).
 * @description Each section exports a schema (ex.: `HeaderSchema`) from src/components/sections.
 * @usage Run `bun run gens` (which runs `scripts/gens.ts`) to generate `.deco/section-schemas.gen.json`.
 * @author alanvncs
 */

import { BenefitsSchema } from './components/sections/benefits';
import { GlobalConfigSchema } from './components/sections/global-config';
import { HeaderSchema } from './components/sections/header';
import { FooterSchema } from './components/sections/footer';
import { BannerMosaicSchema } from './components/sections/banner-mosaic';
import { BannerSliderSchema } from './components/sections/banner-slider';
import { CampaignCarouselPLPSchema } from './components/sections/campaign-carousel-plp';
import { DescriptionSEOPLPSchema } from './components/sections/description-seo-plp';
import { SuggestionsPLPSchema } from './components/sections/suggestions-plp';
import { ProductShelfSchema } from './components/sections/product-shelf';
import { SearchResultSchema } from './components/sections/search-result';
import { ProductDetailsSchema } from './components/sections/product-details';
import { BuyTogetherSchema } from './components/sections/buy-together';
import { CodePlayerSchema } from './components/sections/code-player';
import { KonfidencyReviewsSchema } from './components/sections/konfidency-reviews';
import { KonfidencyStoreReviewCarouselSchema } from './components/sections/konfidency-store-review-carousel';
import { InstitutionalMenuSchema } from './components/sections/institutional/menu';
import { StaticBreadcrumbSchema } from './components/sections/breadcrumb';
import { AboutUsSchema } from './components/sections/institutional/about-us';
import { NewsletterSchema } from './components/sections/newsletter';
import { ContactUsSchema } from './components/sections/institutional/contact-us';
import { ExchangesAndReturnsSchema } from './components/sections/institutional/exchanges-and-returns';
import { BannerCompreERetireSchema } from './components/sections/banner-compre-e-retire';
import { ParagraphSchema } from './components/sections/paragraph';
import { ContainerSchema } from './components/sections/container';
import { CategoryListSchema } from './components/sections/category-list';
import { OurStoresSchema } from './components/sections/our-stores';
import { StepsSchema } from './components/sections/steps';
import { InstitutionalBenefitsSchema } from './components/sections/institutional-benefits';
import { FAQSchema } from './components/sections/faq';
import { FAQV2Schema } from './components/sections/faq-v2';
import { BannerFullWidthSchema } from './components/sections/banner-full-width';
import { ThreeBannerGridSchema } from './components/sections/three-banner-grid';
import { CallToActionAppSchema } from './components/sections/call-to-action-app';
import { CouponsGallerySchema } from './components/sections/coupons-gallery';
import { BannerWithFormSchema } from './components/sections/banner-with-form';
import { PageBlackFridaySchema } from './components/sections/page-black-friday';
import { LinkTreeSchema } from './components/sections/link-tree';
import { TextRowSchema } from './components/sections/text-row';
import { AppBenefitsSchema } from './components/sections/app-benefits';
import { AdminLinksSchema } from './components/sections/admin-links';
import { SealsDashboardSchema } from './components/sections/seals-dashboard';
import { DashboardHeaderSchema } from './components/sections/dashboard-header';
import { DashboardFooterSchema } from './components/sections/dashboard-footer';
import { ProductAnalysisSchema } from './components/sections/product-analysis';

type Section = {
	name: string;
	schema: SchemaObject;
};

const sections: Section[] = [
	{
		name: 'GlobalConfig',
		schema: GlobalConfigSchema,
	},
	{
		name: 'Header',
		schema: HeaderSchema,
	},
	{
		name: 'BannerSlider',
		schema: BannerSliderSchema,
	},
	{
		name: 'BannerMosaic',
		schema: BannerMosaicSchema,
	},
	{
		name: 'CampaignCarouselPLP',
		schema: CampaignCarouselPLPSchema,
	},
	{
		name: 'DescriptionSEOPLP',
		schema: DescriptionSEOPLPSchema,
	},
	{
		name: 'SuggestionsPLP',
		schema: SuggestionsPLPSchema,
	},
	{
		name: 'Benefits',
		schema: BenefitsSchema,
	},
	{
		name: 'ProductShelf',
		schema: ProductShelfSchema,
	},
	{
		name: 'SearchResult',
		schema: SearchResultSchema,
	},
	{
		name: 'ProductDetails',
		schema: ProductDetailsSchema,
	},
	{
		name: 'BuyTogether',
		schema: BuyTogetherSchema,
	},
	{
		name: 'Footer',
		schema: FooterSchema,
	},
	{
		name: 'CodePlayer',
		schema: CodePlayerSchema,
	},
	{
		name: 'KonfidencyReviews',
		schema: KonfidencyReviewsSchema,
	},
	{
		name: 'KonfidencyStoreReviewCarousel',
		schema: KonfidencyStoreReviewCarouselSchema,
	},
	{
		name: 'InstitutionalMenu',
		schema: InstitutionalMenuSchema,
	},
	{
		name: 'StaticBreadcrumb',
		schema: StaticBreadcrumbSchema,
	},
	{
		name: 'AboutUs',
		schema: AboutUsSchema,
	},
	{
		name: 'Newsletter',
		schema: NewsletterSchema,
	},
	{
		name: 'ContactUs',
		schema: ContactUsSchema,
	},
	{
		name: 'ExchangesAndReturns',
		schema: ExchangesAndReturnsSchema,
	},
	{
		name: 'BannerCompreERetire',
		schema: BannerCompreERetireSchema,
	},
	{
		name: 'Paragraph',
		schema: ParagraphSchema,
	},
	{
		name: 'Container',
		schema: ContainerSchema,
	},
	{
		name: 'CategoryList',
		schema: CategoryListSchema,
	},
	{
		name: 'OurStores',
		schema: OurStoresSchema,
	},
	{
		name: 'Steps',
		schema: StepsSchema,
	},
	{
		name: 'InstitutionalBenefits',
		schema: InstitutionalBenefitsSchema,
	},
	{
		name: 'FAQ',
		schema: FAQSchema,
	},
	{
		name: 'FAQV2',
		schema: FAQV2Schema,
	},
	{
		name: 'BannerFullWidth',
		schema: BannerFullWidthSchema,
	},
	{
		name: 'ThreeBannerGrid',
		schema: ThreeBannerGridSchema,
	},
	{
		name: 'CallToActionApp',
		schema: CallToActionAppSchema,
	},
	{
		name: 'CouponsGallery',
		schema: CouponsGallerySchema,
	},
	{
		name: 'BannerWithForm',
		schema: BannerWithFormSchema,
	},
	{
		name: 'PageBlackFriday',
		schema: PageBlackFridaySchema,
	},
	{
		name: 'LinkTree',
		schema: LinkTreeSchema,
	},
	{
		name: 'TextRow',
		schema: TextRowSchema,
	},
	{
		name: 'AppBenefits',
		schema: AppBenefitsSchema,
	},
	{
		name: 'AdminLinks',
		schema: AdminLinksSchema,
	},
	{
		name: 'SealsDashboard',
		schema: SealsDashboardSchema,
	},
	{
		name: 'DashboardHeader',
		schema: DashboardHeaderSchema,
	},
	{
		name: 'DashboardFooter',
		schema: DashboardFooterSchema,
	},
	{
		name: 'ProductAnalysis',
		schema: ProductAnalysisSchema,
	},
];

export default sections;
