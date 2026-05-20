import { useMemo } from 'react';

import { useMatching } from '../../../hooks/useMatching';
import { RichText } from '../../ui/RichText';
import { Section } from '../../ui/Section';
import type { DescriptionSEOPLPEntry, DescriptionSEOPLPProps } from './description-seo-plp.types';

const stripHtmlClassAttributes = (html: string): string => html.replace(/class=".*?"/g, '');

const EMPTY_ENTRIES: DescriptionSEOPLPEntry[] = [];

const DescriptionSEOBody = ({ content }: { content: string }) => {
	const sanitized = useMemo(() => stripHtmlClassAttributes(content), [content]);

	return (
		<div className="relative mx-8 mb-10 flex max-w-[1220px] gap-[30px] px-8 md:mx-auto md:px-4">
			<details className="peer group absolute bottom-0 translate-y-full">
				<summary className="text-neutral-1 font-lato border-neutral-1 cursor-pointer list-none border px-6 py-2 text-sm">
					<span className="group-open:hidden">Ver descrição completa</span>
					<span className="hidden group-open:block">Ver menos</span>
				</summary>
			</details>
			<RichText
				content={sanitized}
				className="description text-grey-500 h-[128px] overflow-hidden pb-5 peer-open:h-auto"
			/>
			<div className="absolute bottom-0 h-10 w-[calc(100%-40px)] bg-linear-to-b from-transparent to-white" />
		</div>
	);
};

export const DescriptionSEOPLP = (props: DescriptionSEOPLPProps) => {
	const { sectionProps, descriptionsSEOPLPs } = props;
	const list = descriptionsSEOPLPs ?? EMPTY_ENTRIES;
	const matched = useMatching(list);
	const first = matched[0];

	if (!first?.description) {
		return null;
	}

	return (
		<Section {...sectionProps}>
			<DescriptionSEOBody content={first.description} />
		</Section>
	);
};
