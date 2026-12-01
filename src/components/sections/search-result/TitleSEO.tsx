import { useMemo, useState, useEffect } from 'react';

import { useMatching } from '../../../hooks/useMatching';
import { usePlpQueryHasFilter } from '../../../hooks/usePlpQueryHasFilter';
import { type Matchable } from '../../../sdk/matcher';
import { Icon } from '../../ui/Icon';
import { RichText } from '../../ui/RichText';
import { cmsRichTextPlainLength, sanitizeCmsRichText } from '../../ui/sanitizeCmsRichText';
import { twMerge } from 'tailwind-merge';

/** Entrada de título + texto SEO na PLP (paridade com `TextSEO` em `lojastorra-2/components/ui/TitleSEO.tsx`). */
export interface TextSEO extends Matchable {
	/** Identificador opcional; se coincidir com o pathname atual, esta entrada tem prioridade sobre as demais já filtradas por matcher. */
	label?: string;
	title: string;
	description: string;
	showMore?: boolean;
}

export interface TitleSEOProps {
	items?: TextSEO[];
}

const EMPTY_ITEMS: TextSEO[] = [];

function useClientPathname(): string | null {
	const [pathname, setPathname] = useState<string | null>(null);

	useEffect(() => {
		const read = () => setPathname(window.location.pathname);
		read();
		window.addEventListener('popstate', read);
		return () => window.removeEventListener('popstate', read);
	}, []);

	return pathname;
}

export function TitleSEO({ items }: TitleSEOProps) {
	const list = items ?? EMPTY_ITEMS;
	const matched = useMatching(list);
	const pathname = useClientPathname();
	const hasPlpFilter = usePlpQueryHasFilter();

	const currentItem = useMemo(() => {
		if (hasPlpFilter || !pathname || matched.length === 0) return undefined;
		return matched.find((item) => item.label === pathname) ?? matched[0];
	}, [hasPlpFilter, pathname, matched]);

	if (!currentItem) return null;

	const { title, description } = currentItem;
	const sanitizedDescription = description ? sanitizeCmsRichText(description) : '';
	const descriptionLength = cmsRichTextPlainLength(sanitizedDescription);
	const hasDescription = descriptionLength > 0;
	const showMoreToggle = descriptionLength > 200;

	return (
		<div className="container-center relative mt-[20px] mb-1 flex flex-col gap-y-2 px-4 lg:mb-10 lg:flex-row lg:gap-x-[30px] lg:px-0">
			<h1
				className={twMerge(
					'text-primary-700 text-xl font-bold uppercase lg:text-3xl',
					hasDescription ? 'lg:w-[30%] lg:shrink-0' : 'lg:w-full',
				)}
			>
				{title}
			</h1>

			<div className="block" />
			{showMoreToggle ? (
				<details className="group peer absolute right-4 bottom-0 open:-bottom-4">
					<summary className="text-primary-700 flex cursor-pointer items-center gap-x-1.5 bg-white pl-2 text-xs">
						<div className="absolute top-0 -left-2 h-3.5 w-2 bg-linear-to-r from-transparent to-white" />
						<span className="block group-open:hidden lg:hidden">Ver mais</span>
						<span className="hidden group-open:block lg:hidden">Ver menos</span>
						<Icon
							id="ChevronDown"
							className="text-primary-700 block translate-y-px group-open:rotate-180 lg:hidden"
							height={10}
							width={10}
							strokeWidth={3}
						/>
					</summary>
				</details>
			) : null}
			{hasDescription ? (
				<RichText
					className={twMerge(
						'text-grey-700 text-justify text-xs leading-[18px] lg:text-start lg:text-sm',
						showMoreToggle ? 'h-[52px] overflow-hidden peer-open:h-auto' : 'h-auto',
						'lg:h-auto',
					)}
					content={sanitizedDescription}
				/>
			) : null}
		</div>
	);
}
