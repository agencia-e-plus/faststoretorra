import { useEffect, useId, useState } from 'react';
import { twMerge } from 'tailwind-merge';
import { Banner, BannerProps } from '../../../ui/Banner';
import { Slider, PrevButton, NextButton, SliderItem } from '../../../ui/slider';
import { SliderJS } from '../../../ui/slider/SliderJS';

import { Icon } from '../../../ui/Icon';

interface BannersConfig {
	width: number;
	height: number;
	items?: BannerProps[];
}

export interface AlertCarouselProps {
	carouselInterval?: number;
	mobile: BannersConfig;
	desktop: BannersConfig;
	/** Desliga autoplay/observers (ex.: barra colapsada no micro-header). */
	enabled?: boolean;
}

const alertImageStyle = (height: number) => ({ height: `${height}px`, width: 'auto', maxHeight: '100%' }) as const;

/** Mesmo valor de `--breakpoint-desktop` em tailwind.css. */
const DESKTOP_MEDIA_QUERY = '(min-width: 1220px)';

/**
 * Qual das duas tracks está realmente visível. Começa em `null` para o primeiro render do cliente
 * bater com o do servidor; só depois do mount uma das tracks é habilitada.
 */
function useIsDesktopViewport() {
	const [isDesktop, setIsDesktop] = useState<boolean | null>(null);

	useEffect(() => {
		const mediaQuery = window.matchMedia(DESKTOP_MEDIA_QUERY);
		const sync = () => setIsDesktop(mediaQuery.matches);

		sync();
		mediaQuery.addEventListener('change', sync);
		return () => mediaQuery.removeEventListener('change', sync);
	}, []);

	return isDesktop;
}

interface AlertCarouselTrackProps {
	id: string;
	config: BannersConfig;
	intervalMs: number;
	className?: string;
	/** `false` na track escondida pelo CSS: o markup continua no SSR, só o autoplay não roda. */
	enabled: boolean;
}

const AlertCarouselTrack = ({ id, config, intervalMs, className, enabled }: AlertCarouselTrackProps) => {
	const { items = [], width, height } = config;
	const showArrows = items.length > 1;
	const imageStyle = alertImageStyle(height);

	return (
		<div id={id} className={twMerge('mx-auto flex h-full justify-center lg:justify-between', className)}>
			<div className="relative flex h-full w-full max-w-[737px] items-center gap-4">
				{showArrows && (
					<PrevButton className="data-disabled:opacity-50">
						<Icon id="ArrowLeft" width={8} height={17} className="text-white" />
					</PrevButton>
				)}

				<Slider className="carousel carousel-center h-full gap-6">
					{items.map(({ image, link }, index) => (
						<SliderItem
							key={link?.url ?? index}
							index={index}
							className="carousel-item h-full w-full items-center justify-center"
						>
							<Banner
								image={{ ...image, width, height, style: imageStyle }}
								link={link}
								className="flex h-full items-center"
							/>
						</SliderItem>
					))}
				</Slider>

				{showArrows && (
					<NextButton className="data-disabled:opacity-50">
						<Icon id="ArrowRight" width={8} height={17} className="text-white" />
					</NextButton>
				)}
			</div>

			<SliderJS rootId={id} interval={intervalMs} enabled={enabled} />
		</div>
	);
};

export const AlertCarousel = ({ carouselInterval = 5, mobile, desktop, enabled = true }: AlertCarouselProps) => {
	const id = useId().replace(/:/g, '');
	const intervalMs = carouselInterval * 1e3;
	const isDesktop = useIsDesktopViewport();

	return (
		<>
			<AlertCarouselTrack
				id={`${id}-mobile`}
				config={mobile}
				intervalMs={intervalMs}
				className="desktop:hidden"
				enabled={enabled && isDesktop === false}
			/>
			<AlertCarouselTrack
				id={`${id}-desktop`}
				config={desktop}
				intervalMs={intervalMs}
				className="desktop:flex hidden"
				enabled={enabled && isDesktop === true}
			/>
		</>
	);
};
