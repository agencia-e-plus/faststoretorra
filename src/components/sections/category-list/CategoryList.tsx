import { useEffect, useId, useState } from 'react';

import { useMatching } from '../../../hooks/useMatching';
import { gaDataAttributes } from '../banner-slider/ga-data-attributes';
import { Icon } from '../../ui/Icon';
import { Section } from '../../ui/Section';
import { NextButton, PrevButton, Slider, SliderItem } from '../../ui/slider';
import { SliderJS } from '../../ui/slider/SliderJS';
import type { CategoryListProps } from './category-list.types';

const EMPTY_GROUPS: CategoryListProps['groups'] = [];

const usePlpQueryHasFilter = (): boolean => {
	const [hasFilter, setHasFilter] = useState(false);

	useEffect(() => {
		const read = () => typeof window !== 'undefined' && window.location.search.includes('filter.');
		setHasFilter(read());
		const onPop = () => setHasFilter(read());
		window.addEventListener('popstate', onPop);
		return () => window.removeEventListener('popstate', onPop);
	}, []);

	return hasFilter;
};

export const CategoryList = (props: CategoryListProps) => {
	const { sectionProps, groups: groupsProp, interval = 0 } = props;
	const hasPlpFilter = usePlpQueryHasFilter();
	const matchedGroups = useMatching(groupsProp ?? EMPTY_GROUPS);
	const [group] = matchedGroups;
	const id = useId().replace(/:/g, '');

	if (hasPlpFilter || !group) {
		return null;
	}

	const { categories, title } = group;
	const categoryCount = categories?.length ?? 0;

	if (categoryCount === 0) {
		return null;
	}

	const showControls = categoryCount > 7;
	const intervalMs = interval > 0 ? interval * 1000 : undefined;

	return (
		<Section {...sectionProps}>
			<div id={id} className="relative mx-auto flex max-w-[1222px] flex-col py-8 lg:px-14">
				<h2 className="font-lato text-neutral-0 mb-6 text-center text-2xl font-extrabold lg:text-start">
					{title}
				</h2>

				<Slider className={`carousel gap-2 ${categoryCount < 8 ? 'lg:flex lg:justify-center' : ''}`}>
					{categories.map(({ href, src, alt, label, openInNewTab, gaEvent }, index) => {
						const sliderId = `${id}::${index}`;
						const gaAttrs = gaDataAttributes(gaEvent);

						return (
							<SliderItem
								key={`${href}-${index}`}
								index={index}
								className="carousel-item flex w-[calc((100%-2*8px)*2/5)] flex-col gap-2 md:w-[calc((100%-3*8px)/4)] lg:w-[calc((100%-6*8px)/7)]"
							>
								<a
									id={sliderId}
									href={href}
									target={openInNewTab ? '_blank' : undefined}
									rel={openInNewTab ? 'noopener noreferrer' : undefined}
									className="flex shrink-0 flex-col items-center gap-2 brightness-90 transition duration-300 ease-in-out hover:brightness-100"
									{...gaAttrs}
								>
									<img
										src={src}
										alt={alt ?? label ?? ''}
										width={140}
										height={189}
										className="h-auto w-full shrink-0"
										loading="lazy"
										decoding="async"
									/>

									{label ? (
										<h3 className="font-lato text-neutral-0 text-sm font-bold">{label}</h3>
									) : null}
								</a>
							</SliderItem>
						);
					})}
				</Slider>

				{showControls ? (
					<>
						<div className="absolute top-1/2 left-[10px] hidden lg:block">
							<PrevButton>
								<Icon
									className="text-neutral-1 cursor-pointer"
									width={34}
									height={34}
									id="ArrowLeftCircleBg"
									strokeWidth={3}
								/>
							</PrevButton>
						</div>
						<div className="absolute top-1/2 right-[10px] hidden lg:block">
							<NextButton>
								<Icon
									className="text-neutral-1 cursor-pointer"
									width={34}
									height={34}
									id="ArrowRightCircleBg"
									strokeWidth={3}
								/>
							</NextButton>
						</div>
					</>
				) : null}

				<SliderJS rootId={id} interval={intervalMs} />
			</div>
		</Section>
	);
};
