import { merge } from 'ts-deepmerge';

import { blackFridayLeadResolver } from './black-friday-lead';

const resolvers = merge(blackFridayLeadResolver);

export default resolvers;
