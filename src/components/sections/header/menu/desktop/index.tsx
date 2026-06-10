import { MenuProps } from '..';
import { ItemProps, LabelProps } from '..';
import { Icon } from '../../../../ui/Icon';

export const DesktopMenu = ({ items = [], gaEvent }: MenuProps) => {
	return (
		<div className="desktop:flex hidden h-[70px] w-full items-center justify-center gap-0.5 text-sm">
			{items.map((item, index) => (
				<DepartmentItem key={item.label?.url ?? item.label?.text ?? `department-${index}`} {...item} />
			))}
		</div>
	);
};

export const DepartmentItem = (menuItem: ItemProps) => {
	const { label, children = [] } = menuItem;

	const hasChildren = children.length > 0;

	return (
		<div className="group/department-item">
			<a
				data-highlight-type={label?.highlightType}
				href={label?.url}
				className="text-neutral-0 font-lato border-primary-700 hover:bg-primary-700 data-[highlight-type=outlet]:bg-primary-700 relative flex h-8 items-center justify-center gap-2 overflow-hidden px-2 text-sm transition-all ease-in-out hover:text-white data-[highlight-type=new]:font-bold data-[highlight-type=outlet]:font-bold data-[highlight-type=outlet]:text-white"
				style={{
					clipPath: 'polygon(0 13%,100% 0,100% 100%,0 87%)',
				}}
			>
				<span className="whitespace-nowrap max-[1331px]:text-xs min-[1332px]:text-sm">{label?.text}</span>

				{hasChildren && (
					<Icon
						id="ArrowDown"
						width={10}
						height={5.8}
						className="text-neutral-3 rotate-0 transition-all duration-400 ease-in-out group-hover/department-item:-rotate-180 group-hover/department-item:text-white"
					/>
				)}
			</a>

			{hasChildren && <CategoryMenu {...menuItem} />}
		</div>
	);
};

export const CategoryMenu = ({ label, children = [] }: ItemProps) => {
	const { text } = label ?? {};
	const showAnyWay = text === 'none'; // "Feminino";

	return (
		<div
			data-show-any-way={showAnyWay ? '' : undefined}
			className="invisible absolute top-full left-0 flex max-h-[calc(100vh-176px-60px)] w-full justify-center bg-white pb-5 opacity-0 shadow-md delay-300 duration-300 group-hover/department-item:visible group-hover/department-item:opacity-100 data-show-any-way:visible data-show-any-way:opacity-100"
		>
			<div className="flex w-full max-w-[1150px] flex-col gap-5">
				<div className="scrollbar flex justify-between gap-5 overflow-auto pr-2">
					{children.map((menuItem, index) => {
						return (
							<SubCategoryMenu
								key={menuItem.label?.url ?? menuItem.label?.text ?? `subcategory-${index}`}
								{...menuItem}
								departmentLabel={label}
							/>
						);
					})}
				</div>
			</div>
		</div>
	);
};

export const SubCategoryMenu = ({
	label,
	children = [],
	departmentLabel,
}: ItemProps & { departmentLabel?: LabelProps }) => {
	const { url, text } = label ?? {};

	return (
		<div className="flex flex-col gap-2">
			{/* Title */}
			{url && text && (
				<a href={url}>
					<span className="mb-2 text-base font-bold">{text}</span>
				</a>
			)}

			{/* Items */}
			{children.map(({ label }, index) => {
				return (
					<a
						key={label?.url ?? label?.text ?? `subcategory-item-${index}`}
						className="hover:underline"
						href={label?.url}
					>
						{label?.text}
					</a>
				);
			})}

			{/* See more */}
			{children.length > 0 && (
				<a href={url ?? departmentLabel?.url} className="text-primary-700 underline">
					Ver todos
				</a>
			)}
		</div>
	);
};
