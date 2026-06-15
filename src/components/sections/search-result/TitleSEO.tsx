import { useMemo, useState, useEffect } from 'react';

import { useMatching } from '../../../hooks/useMatching';
import { MatcherConfigSchema, type Matchable } from '../../../sdk/matcher';
import { Icon } from '../../ui/Icon';
import { RichText } from '../../ui/RichText';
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

export const TextSEOPLPEntrySchema: SchemaObject<TextSEO> = {
	type: 'object',
	title: 'Título SEO (PLP)',
	properties: {
		label: {
			type: 'string',
			title: 'Identificador',
			description:
				'Opcional. Se coincidir com o pathname atual (ex.: /nike), esta entrada é escolhida entre as que passaram nos matchers.',
		},
		matcherConfig: MatcherConfigSchema,
		title: {
			type: 'string',
			title: 'Título (H1)',
		},
		description: {
			type: 'string',
			title: 'Descrição',
			widget: { 'ui:widget': 'draftjs-rich-text' },
		},
		showMore: {
			type: 'boolean',
			title: 'Esconder botão ver mais?',
			description:
				'Campo herdado da Deco; o “Ver mais” no mobile continua automático quando o HTML tem mais de 200 caracteres.',
		},
	},
};

const EMPTY_ITEMS: TextSEO[] = [];

function useClientLocation(): { pathname: string; search: string } | null {
	const [loc, setLoc] = useState<{ pathname: string; search: string } | null>(() =>
		typeof window === 'undefined' ? null : { pathname: window.location.pathname, search: window.location.search },
	);

	useEffect(() => {
		const read = () => {
			setLoc({ pathname: window.location.pathname, search: window.location.search });
		};
		read();
		window.addEventListener('popstate', read);
		return () => window.removeEventListener('popstate', read);
	}, []);

	return loc;
}

export function TitleSEO({ items }: TitleSEOProps) {
	const list = items ?? EMPTY_ITEMS;
	const matched = useMatching(list);
	const location = useClientLocation();

	const currentItem = useMemo(() => {
		if (!location || matched.length === 0) return undefined;
		if (location.search.includes('filter.')) return undefined;
		return matched.find((item) => item.label === location.pathname) ?? matched[0];
	}, [location, matched]);

	if (!currentItem) return null;

	const { title, description } = currentItem;
	const showMoreToggle = Boolean(description && description.length > 200);

	return (
		<div className="container-center relative mb-1 flex flex-col gap-y-2 px-4 lg:mb-10 lg:flex-row lg:gap-x-[30px] lg:px-0">
			<div>
				<h1 className="text-primary-700 text-center text-xl font-bold whitespace-nowrap uppercase lg:text-left lg:text-3xl">
					{title}
				</h1>
			</div>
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
			{description ? (
				<RichText
					className={twMerge(
						'text-grey-700 text-justify text-xs leading-[18px] lg:text-start lg:text-sm',
						showMoreToggle ? 'h-[52px] overflow-hidden peer-open:h-auto' : 'h-auto',
						'lg:h-auto',
					)}
					content={description}
				/>
			) : null}
		</div>
	);
}
