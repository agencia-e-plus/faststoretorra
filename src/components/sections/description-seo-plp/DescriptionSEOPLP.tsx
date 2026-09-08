import { useMemo } from 'react';

import { useMatcherContext } from '../../../hooks/useMatching';
import { filterMatching } from '../../../sdk/matcher';
import { RichText } from '../../ui/RichText';
import { Section } from '../../ui/Section';
import type { DescriptionSEOPLPEntry, DescriptionSEOPLPProps } from './description-seo-plp.types';

const stripHtmlClassAttributes = (html: string): string => html.replace(/class=".*?"/g, '');

const EMPTY_ENTRIES: DescriptionSEOPLPEntry[] = [];

const DescriptionSEOBody = ({ content }: { content: string }) => {
	const sanitized = useMemo(() => stripHtmlClassAttributes(content), [content]);

	return (
		<div className="relative mx-8 mb-10 flex max-w-7xl gap-8 px-8 md:mx-auto md:px-4">
			<details className="peer group absolute bottom-0 translate-y-full">
				<summary className="text-neutral-1 font-lato border-neutral-1 cursor-pointer list-none border px-6 py-2 text-sm">
					<span className="group-open:hidden">Ver descrição completa</span>
					<span className="hidden group-open:block">Ver menos</span>
				</summary>
			</details>
			<RichText
				content={sanitized}
				className="text-grey-500 [&_h2]:text-neutral-0 [&_h3]:text-neutral-0 [&_p]:text-neutral-1 h-32 overflow-hidden pb-5 peer-open:h-auto [&_a]:underline [&_h2]:mb-3 [&_h2]:text-2xl [&_h2]:leading-none [&_h2]:font-extrabold [&_h3]:mb-3 [&_h3]:text-lg [&_h3]:leading-none [&_h3]:font-bold [&_p]:mb-3.5"
			/>
			<div className="absolute right-0 bottom-0 left-0 h-10 bg-linear-to-b from-transparent to-white" />
		</div>
	);
};

/**
 * How much of the current pathname an entry's URL matchers cover.
 *
 * The CMS regexes are not anchored at the start (`/feminino$`), so a broad
 * category entry also matches a deeper URL (`/acessorios/feminino`). Ranking by
 * the length of the matched slice makes the most specific entry win instead of
 * whichever one happens to come first in the list.
 */
const urlSpecificity = (entry: DescriptionSEOPLPEntry, currentUrl: string): number => {
	const matchers = entry.matcherConfig?.matchers ?? [];

	return matchers.reduce((score, matcher) => {
		if (matcher.matcherType !== 'url' || !matcher.urlRegex) return score;

		try {
			const matchedSlice = new RegExp(matcher.urlRegex).exec(currentUrl)?.[0];
			return Math.max(score, matchedSlice?.length ?? 0);
		} catch {
			return score;
		}
	}, 0);
};

export const DescriptionSEOPLP = (props: DescriptionSEOPLPProps) => {
	const { sectionProps, descriptionsSEOPLPs } = props;
	const list = descriptionsSEOPLPs ?? EMPTY_ENTRIES;
	const context = useMatcherContext();
	const { currentUrl } = context;
	const first = useMemo(() => {
		const matched = filterMatching(list, context);

		return matched.reduce<DescriptionSEOPLPEntry | undefined>((best, entry) => {
			if (!best) return entry;
			return urlSpecificity(entry, currentUrl) > urlSpecificity(best, currentUrl) ? entry : best;
		}, undefined);
	}, [list, context, currentUrl]);

	if (!first?.description) {
		return null;
	}

	return (
		<Section {...sectionProps}>
			<DescriptionSEOBody content={first.description} />
		</Section>
	);
};
