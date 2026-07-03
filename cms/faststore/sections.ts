/**
 * @fileoverview Sections file for generating the sections.json file
 * @description This file is used to generate the sections.json file
 * @usage Run `bun run gens` (or `npm run gens` etc), which runs `scripts/gens.ts`, to generate `sections.json`. Cada seção exporta um schema (ex.: `HeaderSchema`) tipado como `SchemaObject`.
 * @author alanvncs
 */

import { BenefitsSchema } from '../../src/components/sections/benefits';
import { GlobalConfigSchema } from '../../src/components/sections/global-config';
import { HeaderSchema } from '../../src/components/sections/header';
import { FooterSchema } from '../../src/components/sections/footer';
import { BannerMosaicSchema } from '../../src/components/sections/banner-mosaic';
import { BannerSliderSchema } from '../../src/components/sections/banner-slider';
import { CampaignCarouselPLPSchema } from '../../src/components/sections/campaign-carousel-plp';
import { DescriptionSEOPLPSchema } from '../../src/components/sections/description-seo-plp';
import { SuggestionsPLPSchema } from '../../src/components/sections/suggestions-plp';
import { ProductShelfSchema } from '../../src/components/sections/product-shelf';
import { SearchResultSchema } from '../../src/components/sections/search-result';
import { ProductDetailsSchema } from '../../src/components/sections/product-details';
import { BuyTogetherSchema } from '../../src/components/sections/buy-together';
import { CodePlayerSchema } from '../../src/components/sections/code-player';
import { KonfidencyReviewsSchema } from '../../src/components/sections/konfidency-reviews';
import { KonfidencyStoreReviewCarouselSchema } from '../../src/components/sections/konfidency-store-review-carousel';
import { InstitutionalMenuSchema } from '../../src/components/sections/institutional/menu';
import { StaticBreadcrumbSchema } from '../../src/components/sections/breadcrumb';
import { AboutUsSchema } from '../../src/components/sections/institutional/about-us';
import { NewsletterSchema } from '../../src/components/sections/newsletter';
import { ContactUsSchema } from '../../src/components/sections/institutional/contact-us';
import { ExchangesAndReturnsSchema } from '../../src/components/sections/institutional/exchanges-and-returns';
import { BannerCompreERetireSchema } from '../../src/components/sections/banner-compre-e-retire';
import { ParagraphSchema } from '../../src/components/sections/paragraph';
import { ContainerSchema } from '../../src/components/sections/container';
import { CategoryListSchema } from '../../src/components/sections/category-list';
import { OurStoresSchema } from '../../src/components/sections/our-stores';
import { StepsSchema } from '../../src/components/sections/steps';
import { InstitutionalBenefitsSchema } from '../../src/components/sections/institutional-benefits';
import { FAQSchema } from '../../src/components/sections/faq';
import { FAQV2Schema } from '../../src/components/sections/faq-v2';
import { BannerFullWidthSchema } from '../../src/components/sections/banner-full-width';
import { ThreeBannerGridSchema } from '../../src/components/sections/three-banner-grid';
import { CallToActionAppSchema } from '../../src/components/sections/call-to-action-app';
import { CouponsGallerySchema } from '../../src/components/sections/coupons-gallery';
import { BannerWithFormSchema } from '../../src/components/sections/banner-with-form';
import { PageBlackFridaySchema } from '../../src/components/sections/page-black-friday';
import { LinkTreeSchema } from '../../src/components/sections/link-tree';
import { TextRowSchema } from '../../src/components/sections/text-row';
import { AppBenefitsSchema } from '../../src/components/sections/app-benefits';
import { AdminLinksSchema } from '../../src/components/sections/admin-links';
import { SealsDashboardSchema } from '../../src/components/sections/seals-dashboard';
import { DashboardHeaderSchema } from '../../src/components/sections/dashboard-header';
import { DashboardFooterSchema } from '../../src/components/sections/dashboard-footer';
import { ProductAnalysisSchema } from '../../src/components/sections/product-analysis';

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
