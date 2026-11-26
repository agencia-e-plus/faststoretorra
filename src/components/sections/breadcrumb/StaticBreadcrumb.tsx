import type { StoreBreadcrumbList } from '@faststore/api';

import { stripBreadcrumbTrailingSlash } from '../../../utils/stripBreadcrumbTrailingSlash';
import { Breadcrumb as BreadcrumbComponent } from '../../common/breadcrumb';
import { Section, SectionProps } from '../../ui/Section';

export interface StaticBreadcrumbItem {
	label: string;
	url: string;
}

export interface StaticBreadcrumbProps {
	sectionProps: SectionProps;
	items?: StaticBreadcrumbItem[];
	hideHome?: boolean;
}

export const StaticBreadcrumb = (props: StaticBreadcrumbProps) => {
	const { sectionProps, items = [], hideHome } = props;

	if (items.length === 0) return null;

	const breadcrumbList: StoreBreadcrumbList = {
		itemListElement: items.map((item, index) => ({
			name: item.label,
			item: stripBreadcrumbTrailingSlash(item.url),
			position: index + 1,
		})),
		numberOfItems: items.length,
	};

	return (
		<Section {...sectionProps}>
			<div className="flex w-full justify-center">
				<div className="container-center w-full px-5 lg:px-0">
					<BreadcrumbComponent breadcrumbList={breadcrumbList} hideHome={hideHome} />
				</div>
			</div>
		</Section>
	);
};
