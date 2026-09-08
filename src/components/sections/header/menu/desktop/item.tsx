import { ItemProps, LabelProps } from '..';
import { Icon } from '../../../../ui/Icon';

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
				<span className="whitespace-nowrap max-xl:text-xs xl:text-sm">{label?.text}</span>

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
			className="invisible absolute top-full left-0 flex max-h-screen w-full justify-center bg-white pb-5 opacity-0 shadow-md delay-300 duration-300 group-hover/department-item:visible group-hover/department-item:opacity-100 data-show-any-way:visible data-show-any-way:opacity-100"
		>
			<div className="flex w-full max-w-6xl flex-col gap-5">
				<div className="[&::-webkit-scrollbar-track]:bg-neutral-4 [&::-webkit-scrollbar-thumb]:bg-neutral-3 flex [scrollbar-width:thin] [scrollbar-color:var(--color-neutral-3)_var(--color-neutral-4)] justify-between gap-5 overflow-auto pr-2 [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar]:w-1.5">
					{children.map((menuItem) => {
						return <SubCategoryMenu {...menuItem} departmentLabel={label} />;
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
			{children.map(({ label }) => {
				return (
					<a className="hover:underline" href={url}>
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
