import { MenuProps } from '..';
import { ItemProps, LabelProps } from '..';
import { Icon } from '../../../../ui/Icon';

export const DesktopMenu = ({ items = [], gaEvent }: MenuProps) => {
	return (
		<div className="desktop:flex border-b-neutral-4 group-data-[micro-header=true]/header:border-neutral-4 hidden h-[70px] w-full items-center justify-center gap-0.5 border-b text-sm group-data-[micro-header=true]/header:invisible group-data-[micro-header=true]/header:absolute group-data-[micro-header=true]/header:top-[72px] group-data-[micro-header=true]/header:left-0 group-data-[micro-header=true]/header:z-50 group-data-[micro-header=true]/header:border-b group-data-[micro-header=true]/header:bg-white group-data-[micro-header=true]/header:opacity-0 peer-checked:transition-all peer-checked:duration-400 peer-checked:ease-in-out peer-checked:group-data-[micro-header=true]/header:visible! peer-checked:group-data-[micro-header=true]/header:opacity-100! peer-checked:group-data-[micro-header=true]/header:shadow-2xl">
			{items.filter(Boolean).map((item, index) => (
				<DepartmentItem key={item.label?.url ?? item.label?.text ?? `department-${index}`} {...item} />
			))}
		</div>
	);
};

export const DepartmentItem = (menuItem: ItemProps) => {
	const { label, children: rawChildren } = menuItem ?? {};
	const children = rawChildren ?? [];

	const hasChildren = children.length > 0;

	return (
		<div className="group/department-item">
			<a
				data-highlight-type={label?.highlightType}
				href={label?.url}
				className="group text-neutral-0 font-lato data-[highlight-type=outlet]:text-primary-700 relative flex h-8 items-center justify-center gap-2 overflow-hidden px-2 text-sm transition-all ease-in-out hover:text-white data-[highlight-type=new]:font-bold data-[highlight-type=outlet]:font-bold data-[highlight-type=outlet]:hover:text-white"
			>
				{/* Forma decorativa de destaque do item — o nome acessível do link vem do <span> abaixo. */}
				<svg
					aria-hidden="true"
					focusable="false"
					className="group-hover:fill-primary-700 group-data-[highlight-type=outlet]:stroke-primary-700 group-data-[highlight-type=outlet]:hover:fill-primary-700 absolute inset-0 h-full w-full fill-none group-data-[highlight-type=outlet]:bg-white"
					viewBox="0 0 59 33"
					xmlns="http://www.w3.org/2000/svg"
					preserveAspectRatio="none"
				>
					<path id="Vector" d="M58.5 32.4093 L0.5 30.0 V5.5 L58.5 1.08529 V32.4093Z"></path>
				</svg>

				<span className="z-10 whitespace-nowrap max-[1331px]:text-xs min-[1332px]:text-sm">{label?.text}</span>

				{hasChildren && (
					<Icon
						id="ArrowDown"
						width={10}
						height={5.8}
						className="text-neutral-3 z-10 rotate-0 transition-all duration-400 ease-in-out group-hover/department-item:-rotate-180 group-hover/department-item:text-white"
					/>
				)}
			</a>

			{hasChildren && <CategoryMenu {...menuItem} />}
		</div>
	);
};

export const CategoryMenu = ({ label, children: rawChildren }: ItemProps) => {
	const children = rawChildren ?? [];
	const { text } = label ?? {};
	const showAnyWay = text === 'none'; // "Feminino";

	return (
		<div
			data-show-any-way={showAnyWay ? '' : undefined}
			className="invisible absolute top-full left-0 flex max-h-[calc(100vh-176px-60px)] w-full -translate-y-px justify-center bg-white pb-5 opacity-0 shadow-md delay-300 duration-300 group-hover/department-item:visible group-hover/department-item:opacity-100 data-show-any-way:visible data-show-any-way:opacity-100"
		>
			<div className="flex w-full max-w-[1150px] flex-col gap-5">
				<div className="scrollbar flex justify-between gap-5 overflow-auto pr-2">
					{children.filter(Boolean).map((menuItem, index) => {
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
	children: rawChildren,
	departmentLabel,
}: ItemProps & { departmentLabel?: LabelProps }) => {
	const children = rawChildren ?? [];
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
			{children.filter(Boolean).map(({ label }, index) => {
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
