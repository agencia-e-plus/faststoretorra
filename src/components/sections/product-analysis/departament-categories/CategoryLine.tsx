import { twMerge } from 'tailwind-merge';
import { Icon } from '../../../ui/Icon';
import type { AnalysisCategory, AnalysisPropertyValue } from '../types';
import { useProductAnalysisStore } from '../product-analysis-state';

interface CategoryLineProps {
	categories: AnalysisPropertyValue[];
	categoriesFilter: AnalysisCategory[];
	lastRender: number;
	isChildren?: boolean;
	renderQuantity?: number;
}

export const CategoryLine = ({
	categories,
	categoriesFilter,
	lastRender,
	isChildren = false,
	renderQuantity = 1,
}: CategoryLineProps) => {
	const lineActive = useProductAnalysisStore((state) => state.lineActive);

	const categoryRenderOutItem = categoriesFilter.findIndex((category) =>
		categories.find((item) => Number(item.propertyID) === category.id),
	);

	return (
		<div
			data-render={renderQuantity === 1 ? undefined : renderQuantity}
			className={twMerge('flex', renderQuantity > 2 && 'ml-10')}
		>
			{categoriesFilter.map((category, index) => {
				const categorySelected = categories.find((item) => Number(item.propertyID) === category.id);
				const categoryHasChildren = Boolean(category.children?.length);
				const renderIcon = lastRender !== renderQuantity && categoryHasChildren;

				if (index > categoryRenderOutItem && isChildren) return null;

				return (
					<div key={category.id} className="group flex flex-col gap-5">
						<div
							className={twMerge(
								'flex pr-2',
								lineActive === renderQuantity && 'bg-success-700 py-3 transition-all',
								index === 0 && lineActive === renderQuantity && 'rounded-s-md pl-5',
								(index === categoriesFilter.length - 1 ||
									(renderQuantity > 1 && index === categoryRenderOutItem)) &&
									'mr-3 rounded-e-md pr-5',
							)}
						>
							{index === 0 && isChildren ? (
								<Icon className="mr-3" id="ArrowRightDown" width={21} height={22} />
							) : null}

							<div
								data-render={renderQuantity === 1 ? renderQuantity : undefined}
								className={twMerge(
									'contents',
									(renderQuantity === 1 || index === categoryRenderOutItem) && '!flex',
								)}
							>
								<div
									className={twMerge(
										'flex w-fit items-center gap-2 rounded-md bg-[#ECECEC] px-[14px] py-[10px]',
										categorySelected && lastRender !== renderQuantity && '!bg-[#767676]',
										categorySelected &&
											(lastRender === renderQuantity || !categoryHasChildren) &&
											'!bg-[#F27237]',
									)}
								>
									<span
										className={twMerge(
											'font-inter text-sm whitespace-nowrap text-[#767676]',
											categorySelected && 'text-white',
										)}
									>
										<strong>{category.id} -</strong> {category.name}
									</span>
									{renderIcon ? (
										categorySelected ? (
											<Icon id="X" className="text-white" width={15} height={15} />
										) : (
											<Icon className="text-[#767676]" id="ArrowDown" width={11} height={11} />
										)
									) : null}
								</div>
							</div>

							{index === categoryRenderOutItem && isChildren
								? categoriesFilter
										.filter((_item, childIndex) => childIndex > categoryRenderOutItem)
										.map((childCategory) => (
											<div
												key={childCategory.id}
												className="ml-2 flex w-fit items-center gap-2 rounded-md bg-[#ECECEC] px-[14px] py-[10px]"
											>
												<span className="font-inter text-sm whitespace-nowrap text-[#767676]">
													<strong>{childCategory.id} -</strong> {childCategory.name}
												</span>
												<Icon
													className="text-[#767676]"
													id="ArrowDown"
													width={11}
													height={11}
												/>
											</div>
										))
								: null}
						</div>

						{categorySelected && category.children?.length ? (
							<CategoryLine
								categories={categories}
								categoriesFilter={category.children}
								isChildren
								renderQuantity={renderQuantity + 1}
								lastRender={lastRender}
							/>
						) : null}
					</div>
				);
			})}
		</div>
	);
};
