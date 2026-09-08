import { useEffect, useId, useState } from 'react';

import { useMatching } from '../../../hooks/useMatching';
import { Icon } from '../../ui/Icon';
import { Section } from '../../ui/Section';
import { NextButton, PrevButton, Slider } from '../../ui/slider';
import { SliderJS } from '../../ui/slider/SliderJS';
import { BannerRowSlideItem } from './BannerRowSlideItem';
import type { BannerRowItem, BannerRowProps } from './banner-row.types';

const EMPTY_ITEMS: BannerRowItem[] = [];

/**
 * Mostra `false` enquanto não há filtro na URL da PLP. Quando o usuário aplica
 * um filtro (`?filter.`), a linha "Conheça também" é ocultada — mesmo
 * comportamento do BannerRow original da Deco.
 */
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

const BannerRowControls = () => (
	<>
		<div className="absolute top-1/2 left-0 -translate-y-1/2">
			<PrevButton className="px-3 disabled:hidden">
				<Icon className="text-success-light" width={12} height={20} id="ChevronLeft" strokeWidth={3} />
			</PrevButton>
		</div>
		<div className="absolute top-1/2 right-0 -translate-y-1/2">
			<NextButton className="px-3 disabled:hidden">
				<Icon className="text-success-light" width={12} height={20} id="ChevronRight" strokeWidth={3} />
			</NextButton>
		</div>
	</>
);

export type { BannerRowItem, BannerRowProps } from './banner-row.types';

export const BannerRow = (props: BannerRowProps) => {
	const { sectionProps, title, images: imagesProp, interval = 0 } = props;
	const hasPlpFilter = usePlpQueryHasFilter();
	const images = useMatching(imagesProp ?? EMPTY_ITEMS);
	const sliderId = `torra-banner-row-${useId().replace(/:/g, '')}`;

	if (hasPlpFilter || images.length === 0) {
		return null;
	}

	// Até 4 tiles cabem numa linha no desktop (xl:w-1/4); a partir daí o
	// carrossel precisa dos controles.
	const shouldRenderControls = images.length > 4;
	const intervalMs = interval > 0 ? interval * 1000 : undefined;

	return (
		<Section {...sectionProps}>
			<div className="flex justify-center">
				<div className="mb-10 flex w-full max-w-7xl flex-col gap-4 px-0 sm:px-5">
					{title ? (
						<h2 className="font-lato text-neutral-0 text-center text-lg font-bold lg:text-xl">{title}</h2>
					) : null}
					<div id={sliderId} className="relative flex justify-center">
						<Slider className="flex w-full snap-x snap-mandatory overflow-x-auto lg:overflow-hidden">
							{images.map((item, idx) => (
								<BannerRowSlideItem
									key={`${item.desktop}-${item.mobile}-${idx}`}
									item={item}
									index={idx}
								/>
							))}
						</Slider>

						{shouldRenderControls ? <BannerRowControls /> : null}

						<SliderJS rootId={sliderId} interval={intervalMs} infinite />
					</div>
				</div>
			</div>
		</Section>
	);
};
