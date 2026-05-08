import { HTMLAttributes, ReactNode } from 'react';
import { twMerge } from 'tailwind-merge';

export interface CollapsableProps extends HTMLAttributes<HTMLDivElement> {
	titleNode: ReactNode;
	// children: ReactNode;
	open?: boolean;
	// className?: string;
	contentClass?: string;
	detailsClass?: string;
}

const Collapsable = ({
	titleNode,
	open = false,
	contentClass,
	detailsClass,
	children,
	className,
	...htmlAttributes
}: CollapsableProps) => {
	return (
		<div className={twMerge(className)} {...htmlAttributes}>
			<details className={`group peer cursor-pointer select-none marker:content-[""] ${detailsClass ?? ''}`}>
				<summary className="block">{titleNode}</summary>
			</details>
			<div
				className={twMerge(
					'grid transition-all duration-300',
					open ? 'grid-rows-[1fr] peer-open:grid-rows-[0fr]' : 'grid-rows-[0fr] peer-open:grid-rows-[1fr]',
					`${contentClass ?? ''}`,
				)}
			>
				<div className="overflow-hidden">{children}</div>
			</div>
		</div>
	);
};

export default Collapsable;
