import { useId } from 'react';
import { twMerge } from 'tailwind-merge';

import { useMatching } from '../../../hooks/useMatching';
import { usePlpQueryHasFilter } from '../../../hooks/usePlpQueryHasFilter';
import type { Matchable } from '../../../sdk/matcher';
import { Section, type SectionProps } from '../../ui/Section';
import { Icon } from '../../ui/Icon';
import { NextButton, PrevButton, Slider, SliderItem } from '../../ui/slider';
import { SliderJS } from '../../ui/slider/SliderJS';

export interface SizeLinksItem {
	text?: string;
	href?: string;
	newTab?: boolean;
}

export interface SizeLinksGroup extends Matchable {
	title?: string;
	items?: SizeLinksItem[];
	disabled?: boolean;
}

export interface SizeLinksProps {
	sectionProps?: SectionProps;
	groups?: SizeLinksGroup[];
}

const EMPTY_GROUPS: SizeLinksGroup[] = [];

/** Phone shows 2, from md 4, from the store desktop breakpoint (1220px) 8. */
function slideClass(count: number): string {
	return twMerge(
		'carousel-item flex shrink-0 justify-center',
		count > 2 ? 'w-1/2' : 'w-auto',
		count > 4 ? 'md:w-1/4' : 'md:w-auto',
		count > 8 ? 'desktop:w-1/8' : 'desktop:w-auto',
	);
}

function sliderClass(count: number): string {
	return twMerge(
		'carousel min-w-0 flex-1',
		count <= 2 && 'justify-center',
		count > 2 && count <= 4 && 'md:justify-center',
		count > 4 && count <= 8 && 'desktop:justify-center',
	);
}

function linkClass(count: number): string {
	return twMerge(
		'font-lato text-neutral-0 flex items-center justify-center rounded-[5px] text-xl font-bold duration-200 hover:bg-primary-700 hover:text-white',
		count > 2 ? 'w-full py-1' : 'p-2 leading-none',
		count > 4 ? 'md:w-full md:py-1' : 'md:w-auto md:p-2 md:leading-none',
		count > 8 ? 'desktop:w-full desktop:py-1' : 'desktop:w-auto desktop:p-2 desktop:leading-none',
	);
}

function arrowClass(count: number): string {
	const base =
		'flex h-10 w-10 shrink-0 items-center justify-center bg-transparent p-0 text-black disabled:opacity-25';
	if (count <= 2) return twMerge(base, 'hidden');
	if (count <= 4) return twMerge(base, 'md:hidden');
	if (count <= 8) return twMerge(base, 'desktop:hidden');
	return base;
}

export const SizeLinks = (props: SizeLinksProps) => {
	const { sectionProps, groups: groupsProp } = props;
	const hasPlpFilter = usePlpQueryHasFilter();
	const groupsStable = groupsProp ?? EMPTY_GROUPS;
	const enabledGroups = groupsStable.filter((group) => group.disabled !== true);
	const [group] = useMatching(enabledGroups);
	const rootId = `torra-size-links-${useId().replace(/:/g, '')}`;

	const items = group?.items ?? [];
	if (hasPlpFilter || !group || items.length === 0) {
		return null;
	}

	const count = items.length;
	const arrows = arrowClass(count);

	return (
		<Section {...sectionProps}>
			<div
				id={rootId}
				className="mx-auto mt-4 flex max-w-300 flex-col gap-y-1 px-5 md:flex-row md:items-center md:justify-center md:shadow-[0_0px_10px_3px_rgba(0,0,0,0.05)]"
			>
				{group.title ? (
					<h2 className="relative shrink-0 text-center">
						<span className="font-lato text-neutral-0 relative z-10 bg-white text-xl font-extrabold lg:px-5">
							{group.title}
						</span>
					</h2>
				) : null}

				<div className={twMerge('overflow-hidden px-4', count > 4 && 'md:grow', count > 8 && 'desktop:grow')}>
					<div className="flex h-17.5 items-center justify-center rounded-lg shadow-[0_0px_10px_3px_rgba(0,0,0,0.05)] md:shadow-none">
						<PrevButton type="button" aria-label="Anterior" className={arrows}>
							<Icon id="ArrowLeft" width={10} height={16} className="text-primary-700" />
						</PrevButton>

						<Slider className={sliderClass(count)}>
							{items.map((item, index) => (
								<SliderItem
									key={`${item.href ?? ''}-${item.text ?? ''}-${index}`}
									index={index}
									className={slideClass(count)}
								>
									<a
										href={item.href}
										target={item.newTab ? '_blank' : undefined}
										rel={item.newTab ? 'noopener noreferrer' : undefined}
										className={linkClass(count)}
									>
										{item.text}
									</a>
								</SliderItem>
							))}
						</Slider>

						<NextButton type="button" aria-label="Próximo" className={arrows}>
							<Icon id="ArrowRight" width={10} height={16} className="text-primary-700" />
						</NextButton>

						{count > 2 ? <SliderJS rootId={rootId} infinite={false} /> : null}
					</div>
				</div>
			</div>
		</Section>
	);
};
