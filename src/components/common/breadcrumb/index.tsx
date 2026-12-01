import type { StoreBreadcrumbList } from '@faststore/api';

import { stripBreadcrumbTrailingSlash } from '../../../utils/stripBreadcrumbTrailingSlash';
import { Icon } from '../../ui/Icon';

export interface BreadcrumbProps {
	breadcrumbList?: StoreBreadcrumbList;
	hideHome?: boolean;
}

export const Breadcrumb = ({ breadcrumbList, hideHome = false }: BreadcrumbProps) => {
	const { itemListElement = [] } = breadcrumbList ?? {};
	if (itemListElement.length === 0) return null;

	const items = hideHome ? itemListElement : [{ name: 'Home', item: '/' }, ...itemListElement];

	return (
		<ul className="flex scrollbar-none gap-x-2 overflow-x-auto lg:pt-4 lg:pb-4">
			{items
				.filter(({ name }) => name)
				.map(({ name, item }, index) => {
					const href = stripBreadcrumbTrailingSlash(item) || '#';
					return (
						<li key={`${href}-${index}`} className="font-lato flex items-center gap-x-2 text-sm">
							<a
								href={href}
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
					);
				})}
		</ul>
	);
};
