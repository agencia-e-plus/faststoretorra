import { useMemo } from 'react';
import type { AnalysisCategory, SimilarCategory } from './types';
import { useProductAnalysisStore } from './product-analysis-state';
import { DepartamentCategories } from './departament-categories/DepartamentCategories';

const findCategory = (allCategories: AnalysisCategory[], categoryIdsList: string[][]): SimilarCategory[][] => {
	const recursiveFind = (
		children: AnalysisCategory[],
		similarCategory: SimilarCategory[],
		index: number,
		categorys: string[][],
	) => {
		const category = children.find((child) => categorys[index].find((id) => id === String(child.id)));

		if (!category) return;

		similarCategory.push({
			value: category.name,
			propertyID: String(category.id),
		});

		if (category.children) {
			recursiveFind(category.children, similarCategory, index, categorys);
		}
	};

	return categoryIdsList.reduce<SimilarCategory[][]>((acc, categoryIds, index) => {
		const category = allCategories.find((item) => categoryIds.find((id) => id === String(item.id)));

		if (category?.id) {
			acc[index] = [];
			const similarCategory = acc[index];

			similarCategory.push({
				value: category.name,
				propertyID: String(category.id),
			});

			if (category.children) {
				recursiveFind(category.children, similarCategory, index, categoryIdsList);
			}
		}

		return acc;
	}, []);
};

export const ProductAnalysisDepartamentCategories = () => {
	const productGroupId = useProductAnalysisStore((state) => state.productGroupId);
	const categoryProperties = useProductAnalysisStore((state) => state.categoryProperties);
	const categoryPath = useProductAnalysisStore((state) => state.categoryPath);
	const categoriesIds = useProductAnalysisStore((state) => state.categoriesIds);
	const allCategories = useProductAnalysisStore((state) => state.allCategories);

	const similarCategories = useMemo(() => {
		if (!productGroupId || !categoryProperties.length) return [];

		const categoryMainIds = categoryPath
			.split('>')
			.map(
				(category) =>
					categoryProperties.find((item) => item.value?.toLocaleLowerCase() === category.toLocaleLowerCase())
						?.propertyID,
			)
			.filter(Boolean);

		const similarCategoriesIds = categoriesIds.filter(
			(categoryList) => !categoryList.every((id) => categoryMainIds.some((categoryId) => categoryId === id)),
		);

		return findCategory(allCategories, similarCategoriesIds);
	}, [allCategories, categoriesIds, categoryPath, categoryProperties, productGroupId]);

	if (!productGroupId) return null;

	return (
		<DepartamentCategories
			categoryProperties={categoryProperties}
			categoryPath={categoryPath}
			similarCategories={similarCategories}
		/>
	);
};
