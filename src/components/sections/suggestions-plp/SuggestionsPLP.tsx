import { useMatching } from '../../../hooks/useMatching';
import { usePlpQueryHasFilter } from '../../../hooks/usePlpQueryHasFilter';
import { Section } from '../../ui/Section';
import type { SuggestionsPLPGroup, SuggestionsPLPProps } from './suggestions-plp.types';

const EMPTY_GROUPS: SuggestionsPLPGroup[] = [];

export const SuggestionsPLP = (props: SuggestionsPLPProps) => {
	const { sectionProps, groups: groupsProp } = props;
	const hasPlpFilter = usePlpQueryHasFilter();
	const groupsStable = groupsProp ?? EMPTY_GROUPS;
	const matchedGroups = useMatching(groupsStable);
	const [group] = matchedGroups;

	if (hasPlpFilter || !group?.suggestions?.length) {
		return null;
	}

	return (
		<Section {...sectionProps}>
			<section className="bg-neutral-5 mt-[35px] w-full">
				<div className="flex flex-col items-center justify-center gap-x-6 gap-y-2 py-[38px] lg:flex-row">
					<span className="font-lato text-neutral-0 text-lg font-extrabold">
						Outras pessoas também buscaram:
					</span>
					{group.suggestions.map((item, index) => (
						<a
							key={`${item.href ?? item.title}-${index}`}
							href={item.href}
							className="font-lato text-neutral-2 cursor-pointer underline"
						>
							{item.title}
						</a>
					))}
				</div>
			</section>
		</Section>
	);
};
