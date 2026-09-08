import type { ReactNode } from 'react';
import type { SearchState } from '@faststore/sdk';
import { PageContext } from './PageContext';
import { cmsSections } from './sections';
import type { FastStoreSection, PageContent } from 'src/server/deco-cms-adapter';

type CmsRendererProps = {
	page: PageContent;
	globalSections?: PageContent | null;
	context?: Record<string, unknown>;
};

function renderSection(section: FastStoreSection, index: number, globalConfig?: Record<string, unknown>): ReactNode {
	const Component = cmsSections[section.$componentKey as keyof typeof cmsSections] as
		| ((props: Record<string, unknown>) => ReactNode)
		| undefined;
	if (!Component) {
		console.error(`[cms] Unknown section: ${section.$componentKey}`);
		return null;
	}
	const props =
		section.$componentKey === 'Header' || section.$componentKey === 'header'
			? { ...section.data, globalConfig: globalConfig?.logo }
			: section.data;
	return <Component key={`${section.$componentKey}-${index}`} {...props} />;
}

export function CmsRenderer({ page, globalSections, context }: CmsRendererProps) {
	const shell = globalSections?.sections ?? [];
	const childIndex = shell.findIndex((section) => section.$componentKey === 'Children');
	const before = childIndex === -1 ? shell : shell.slice(0, childIndex);
	const after = childIndex === -1 ? [] : shell.slice(childIndex + 1);
	const sections = [...before, ...page.sections, ...after].filter((section) => section.$componentKey !== 'Children');
	const globalConfig = shell.find((section) => section.$componentKey === 'GlobalConfig')?.data;
	const productGallery = page.settings.productGallery as
		| { itemsPerPage?: number; sortBySelection?: string }
		| undefined;
	return (
		<PageContext
			context={{ data: context ?? page.settings }}
			itemsPerPage={productGallery?.itemsPerPage}
			defaultSort={productGallery?.sortBySelection as SearchState['sort'] | undefined}
		>
			{sections.map((section, index) => renderSection(section, index, globalConfig))}
		</PageContext>
	);
}

export function renderCmsSection(section: FastStoreSection, index = 0): ReactNode {
	return renderSection(section, index);
}
