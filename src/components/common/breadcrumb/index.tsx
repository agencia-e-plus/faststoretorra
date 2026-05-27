import type { StoreBreadcrumbList } from '@faststore/api';

import { Icon } from '../../ui/Icon';

export interface BreadcrumbProps {
	breadcrumbList?: StoreBreadcrumbList;
	includeHome?: boolean;
}

export const Breadcrumb = ({ breadcrumbList, includeHome = true }: BreadcrumbProps) => {
	const { itemListElement = [] } = breadcrumbList ?? {};
	if (itemListElement.length === 0) return null;

	const items = includeHome ? [{ name: 'Home', item: '/' }, ...itemListElement] : itemListElement;

	return (
		<ul className="flex scrollbar-none gap-x-2 overflow-x-auto lg:pt-4 lg:pb-4">
			{items
				.filter(({ name }) => name)
				.map(({ name, item }, index) => (
					<li key={`${item}-${index}`} className="font-lato flex items-center gap-x-2 text-sm">
						<a
							href={item ?? '#'}
							className={
								index === items.length - 1
									? 'text-secondary-700 font-bold whitespace-nowrap'
									: 'text-neutral-2 whitespace-nowrap'
							}
						>
							{name}
						</a>
						{index !== items.length - 1 ? (
							<Icon id="BreadcrumbArrow" size={10} className="translate-y-px" />
						) : null}
					</li>
				))}
		</ul>
	);
};
