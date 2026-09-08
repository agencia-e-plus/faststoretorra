import { Icon } from '../../../ui/Icon';
import type { AnalysisPropertyValue, SimilarCategory } from '../types';
import { ViewAll } from './ViewAll';
import { ViewSeparated } from './ViewSeparated';

const VIEW_ALL_ID = 'product-analysis-view-all';
const VIEW_SEPARATED_ID = 'product-analysis-view-separated';

interface DepartamentCategoriesProps {
	categoryProperties: AnalysisPropertyValue[];
	categoryPath: string;
	similarCategories: SimilarCategory[][];
}

export const DepartamentCategories = ({
	categoryProperties,
	categoryPath,
	similarCategories,
}: DepartamentCategoriesProps) => {
	if (!categoryProperties.length) return null;

	const categoryMain = categoryPath
		.split('>')
		.map((category) =>
			categoryProperties.find((item) => item.value?.toLocaleLowerCase() === category.toLocaleLowerCase()),
		)
		.filter((item): item is AnalysisPropertyValue => Boolean(item));

	return (
		<div className="flex w-full flex-col">
			<input className="peer/view-all hidden" id={VIEW_ALL_ID} type="radio" name="departaments-categories" />
			<input
				checked
				className="peer/view-separated hidden"
				id={VIEW_SEPARATED_ID}
				type="radio"
				name="departaments-categories"
			/>

			<div className="group mb-9 flex justify-between peer-checked/view-all:[&_[for='product-analysis-view-all']]:hidden peer-checked/view-separated:[&_[for='product-analysis-view-separated']]:hidden">
				<h2 className="text-info-100 font-inter mb-2 font-bold">DEPARTAMENTOS - CATEGORIAS</h2>
				<label className="cursor-pointer" htmlFor={VIEW_ALL_ID}>
					<span className="font-inter bg-grey-102 flex h-9 items-center gap-3 rounded-md px-4 text-sm font-medium text-white select-none">
						<Icon id="Bars3White" width={24} height={24} />
						Visualizar todas categorias
					</span>
				</label>

				<label className="cursor-pointer" htmlFor={VIEW_SEPARATED_ID}>
					<span className="font-inter bg-grey-102 flex h-9 items-center gap-3 rounded-md px-4 text-sm font-medium text-white select-none">
						<Icon id="Bars3White" width={24} height={24} />
						Visualizar separado
					</span>
				</label>
			</div>

			<ViewSeparated categories={categoryMain} similarCategories={similarCategories} />
			<ViewAll categories={categoryProperties} />
		</div>
	);
};
