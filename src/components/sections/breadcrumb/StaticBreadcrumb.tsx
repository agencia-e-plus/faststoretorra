import type { StoreBreadcrumbList } from '@faststore/api';

import { Breadcrumb as BreadcrumbComponent } from '../../common/breadcrumb';
import { Section, SectionProps, SectionSchema } from '../../ui/Section';

export interface StaticBreadcrumbItem {
	label: string;
	url: string;
}

export interface StaticBreadcrumbProps {
	sectionProps: SectionProps;
	items?: StaticBreadcrumbItem[];
	hideHome?: boolean;
}

const StaticBreadcrumbItemSchema: SchemaObject<StaticBreadcrumbItem> = {
	type: 'object',
	title: 'Item',
	properties: {
		label: { type: 'string', title: 'Nome visível do item' },
		url: { type: 'string', title: 'URL do item' },
	},
	required: ['label', 'url'],
};

export const StaticBreadcrumb = (props: StaticBreadcrumbProps) => {
	const { sectionProps, items = [], hideHome } = props;

	if (items.length === 0) return null;

	const breadcrumbList: StoreBreadcrumbList = {
		itemListElement: items.map((item, index) => ({
			name: item.label,
			item: item.url,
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

export const StaticBreadcrumbSchema: SchemaObject<StaticBreadcrumbProps> = {
	type: 'object',
	title: 'Static Breadcrumb - Lojas Torra',
	properties: {
		sectionProps: SectionSchema,
		items: {
			type: 'array',
			title: 'Itens do breadcrumb',
			items: StaticBreadcrumbItemSchema,
		},
		hideHome: {
			type: 'boolean',
			title: 'Ocultar home',
			default: false,
			widget: { 'ui:widget': 'checkboxes' },
			description: 'Se marcado, a home não será exibida no breadcrumb',
		},
	},
};
