import { merge } from 'ts-deepmerge';
import { productResolver } from './product';
import { crossSellingResolver } from './cross-selling';
import { couponResolver } from './coupon';
import { wishlistResolver } from './wishlist';
import { ourStoresResolver } from './our-stores';
import { facetsResolver } from './facets';
import { productAnalysisResolver } from './product-analysis';
import { availableQuantityResolver } from './available-quantity';
import { emailCaptureResolver } from './email-capture';
import { searchResolver } from './search';

export type Resolver = Record<string, any>;

export const resolvers = merge(
	productResolver,
	crossSellingResolver,
	couponResolver,
	wishlistResolver,
	ourStoresResolver,
	facetsResolver,
	productAnalysisResolver,
	availableQuantityResolver,
	emailCaptureResolver,
	searchResolver,
);

export default resolvers;
