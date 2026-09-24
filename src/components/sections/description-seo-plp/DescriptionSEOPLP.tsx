import { useMemo } from 'react';

import { useMatcherContext } from '../../../hooks/useMatching';
import { filterMatching } from '../../../sdk/matcher';
import { normalizeUrlPattern } from '../../../sdk/matcher/url';
import { RichText } from '../../ui/RichText';
import { sanitizeCmsRichText } from '../../ui/sanitizeCmsRichText';
import { Section } from '../../ui/Section';
import type { DescriptionSEOPLPEntry, DescriptionSEOPLPProps } from './description-seo-plp.types';

const EMPTY_ENTRIES: DescriptionSEOPLPEntry[] = [];

const DescriptionSEOBody = ({ content }: { content: string }) => {
	const sanitized = useMemo(() => sanitizeCmsRichText(content), [content]);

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

/**
 * How much of the current pathname an entry's URL matchers cover.
 *
 * `urlMatcher` already anchors patterns to the full pathname, but prefix regexes
 * (`^/casa`) can still overlap a deeper entry (`/casa/infantil$`). Ranking by
 * the length of the matched slice makes the most specific entry win instead of
 * whichever one happens to come first in the list.
 */
const urlSpecificity = (entry: DescriptionSEOPLPEntry, currentUrl: string): number => {
	const matchers = entry.matcherConfig?.matchers ?? [];

	return matchers.reduce((score, matcher) => {
		if (matcher.matcherType !== 'url' || !matcher.urlRegex) return score;

		try {
			const matchedSlice = new RegExp(normalizeUrlPattern(matcher.urlRegex)).exec(currentUrl)?.[0];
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
