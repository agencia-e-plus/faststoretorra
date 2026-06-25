import { PageBlackFriday as PageBlackFridayComponent } from './PageBlackFriday';
import type { PageBlackFridayProps } from './page-black-friday.types';

export const PageBlackFriday = (props: PageBlackFridayProps) => {
	return <PageBlackFridayComponent {...props} />;
};

export { PageBlackFridaySchema } from './page-black-friday-schemas';
