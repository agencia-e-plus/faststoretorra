import { OurStores as OurStoresComponent } from './OurStores';
import type { OurStoresProps } from './our-stores.types';

export const OurStores = (props: OurStoresProps) => {
	return <OurStoresComponent {...props} />;
};

export { OurStoresSchema } from './OurStores';
