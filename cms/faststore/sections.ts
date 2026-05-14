/**
 * @fileoverview Sections file for generating the sections.json file
 * @description This file is used to generate the sections.json file
 * @usage Run `bun run gens` (or `npm run gens` etc), which runs `scripts/gens.ts`, to generate `sections.json`. Cada seção exporta um schema (ex.: `HeaderSchema`) tipado como `SchemaObject`.
 * @author alanvncs
 */

import { BenefitsSchema } from '../../src/components/benefits';
import { GlobalConfigSchema } from '../../src/components/global-config';
import { HeaderSchema } from '../../src/components/header';
import { FooterSchema } from '../../src/components/footer';
import { BannerMosaicSchema } from '../../src/components/banner-mosaic';
import { BannerSliderSchema } from '../../src/components/banner-slider';
import { CampaignCarouselPLPSchema } from '../../src/components/campaign-carousel-plp';
import { DescriptionSEOPLPSchema } from '../../src/components/description-seo-plp';
import { ProductShelfSchema } from '../../src/components/product-shelf';
import { SearchResultSchema } from '../../src/components/search-result';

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
		name: 'Footer',
		schema: FooterSchema,
	},
];

export default sections;
