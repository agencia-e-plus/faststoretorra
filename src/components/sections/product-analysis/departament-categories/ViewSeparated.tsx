import { Icon } from '../../../ui/Icon';
import type { AnalysisPropertyValue, SimilarCategory } from '../types';

interface ViewSeparatedProps {
	categories: AnalysisPropertyValue[];
	similarCategories?: SimilarCategory[][];
}

const ensureFillTable = <T,>(value: T[], max: number) => {
	const filled = [...value];
	while (filled.length < max) {
		filled.push({} as T);
	}
	return filled.filter((_item, index) => index < max);
};

export const ViewSeparated = ({ categories, similarCategories }: ViewSeparatedProps) => {
	const dataTableHead = ['Departamento', 'Categorias', 'Sub Categoria', 'Sub Sub Categoria'];

	const dataTableBody = [
		{
			title: 'Principal',
			body: [ensureFillTable(categories, 4)],
		},
		{
			title: 'Similar',
			body: similarCategories?.map((similar) => ensureFillTable(similar ?? [], 4)) ?? [],
		},
	].filter((item) => item.body.length > 0);

	return (
		<div className="hidden w-full flex-col peer-checked/view-separated:flex">
			<div className="bg-info-100 mb-5 flex items-center gap-5 rounded-md px-5 py-2.5">
				{dataTableHead.map((head) => (
					<div key={head} className="group w-1/4">
						<span className="flex w-full max-w-64 items-center justify-between text-sm font-bold text-white">
							{head}
							<Icon width={13} height={13} id="ArrowRight" className="text-white group-last:hidden" />
						</span>
					</div>
				))}
			</div>

			{dataTableBody.map((data) => (
				<div key={data.title} className="mb-4 flex flex-col">
					<h3 className="text-info-100 font-inter mb-1 font-bold">{data.title}</h3>
					{data.body.map((product, index) => (
						<div
							key={`${data.title}-${index}`}
							className="odd:bg-neutral-5 border-l-primary-400 bg-neutral-4 mb-0.5 flex items-center gap-5 rounded-md border-l-4 py-3 pr-5 pl-4 last:mb-0"
						>
							{product.map((category, categoryIndex) => {
								if (!category?.value) {
									return <span key={categoryIndex} className="w-1/4 opacity-0" />;
								}

								return (
									<div
										key={categoryIndex}
										className="group w-1/4"
										data-value={Boolean(category.value)}
									>
										<div className="flex w-full max-w-64 items-center justify-between">
											<span className="group-last-of-type:bg-success-700 bg-primary-400 rounded-md px-3 py-2.5 text-sm font-normal text-white">
												<strong>{category.propertyID}</strong> - {category.value}
											</span>
											<Icon
												width={13}
												height={13}
												id="ArrowRight"
												className="text-grey-102 group-last-of-type:hidden"
											/>
										</div>
									</div>
								);
							})}
						</div>
					))}
				</div>
			))}
		</div>
	);
};
