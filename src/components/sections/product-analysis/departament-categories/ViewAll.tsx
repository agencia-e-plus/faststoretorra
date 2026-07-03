import type { AnalysisCategory, AnalysisPropertyValue } from '../types';
import { useProductAnalysisStore } from '../product-analysis-state';
import { CategoryLine } from './CategoryLine';

interface ViewAllProps {
	categories: AnalysisPropertyValue[];
}

const categoriesQuantityTree = (categoriesIds: string[][]) => {
	return categoriesIds.reduce((max, categoryIds) => {
		return categoryIds.length > max ? categoryIds.length : max;
	}, 0);
};

export const ViewAll = ({ categories }: ViewAllProps) => {
	const allCategories = useProductAnalysisStore((state) => state.allCategories);
	const categoriesIds = useProductAnalysisStore((state) => state.categoriesIds);
	const lineActive = useProductAnalysisStore((state) => state.lineActive);
	const setLineActive = useProductAnalysisStore((state) => state.setLineActive);

	const categoriesFilter = allCategories.filter((category) =>
		categories.find((item) => Number(item.propertyID) === category.id),
	);

	const handleChecked = (index: number) => {
		setLineActive(lineActive === index + 1 ? 0 : index + 1);
	};

	if (!categoriesFilter.length) return null;

	const treeDepth = categoriesQuantityTree(categoriesIds);

	return (
		<div className="hidden w-full peer-checked/view-all:flex">
			<div className="mr-5 flex flex-col gap-5 pb-10">
				{Array.from({ length: treeDepth }).map((_, index) => (
					<div
						key={index}
						data-checked={index + 1 === lineActive}
						className="group flex h-10 items-center data-[checked=true]:h-16"
					>
						<button
							type="button"
							aria-label={`Selecionar linha ${index + 1}`}
							className="h-4 w-4 cursor-pointer border border-[#BEBEBE] p-[2px] before:flex before:h-full before:w-full before:bg-[#BEBEBE] before:opacity-0 group-data-[checked=true]:before:opacity-100"
							onClick={() => handleChecked(index)}
						/>
					</div>
				))}
			</div>

			<div className="product-analysis-scroll flex w-full flex-col overflow-y-auto pb-10">
				<CategoryLine categories={categories} categoriesFilter={categoriesFilter} lastRender={treeDepth} />
			</div>
		</div>
	);
};
