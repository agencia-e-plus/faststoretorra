import { CategoryList as CategoryListComponent } from './CategoryList';
import type { CategoryListProps } from './category-list.types';

export const CategoryList = (props: CategoryListProps) => {
	return <CategoryListComponent {...props} />;
};

export { CategoryListSchema } from './category-list-schemas';
