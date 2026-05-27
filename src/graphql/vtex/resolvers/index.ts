import { merge } from 'ts-deepmerge';
import { productResolver } from './product';
import { crossSellingResolver } from './cross-selling';

export type Resolver = Record<string, any>;

export const resolvers = merge(productResolver, crossSellingResolver);

export default resolvers;
