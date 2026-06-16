import { merge } from 'ts-deepmerge';
import { productResolver } from './product';
import { crossSellingResolver } from './cross-selling';
import { couponResolver } from './coupon';
import { wishlistResolver } from './wishlist';
import { ourStoresResolver } from './our-stores';

export type Resolver = Record<string, any>;

export const resolvers = merge(
	productResolver,
	crossSellingResolver,
	couponResolver,
	wishlistResolver,
	ourStoresResolver,
);

export default resolvers;
