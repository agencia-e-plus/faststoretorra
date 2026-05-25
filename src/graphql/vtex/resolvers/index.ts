import { productResolver } from './product';
import { crossSellingResolver } from './cross-selling';

export const resolvers = {
	...productResolver,
	...crossSellingResolver,
};

export default resolvers;
