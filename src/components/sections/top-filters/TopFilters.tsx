import { isPLP, isSearchPage, usePage } from '@faststore/core';
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { twMerge } from 'tailwind-merge';

import { useMatcherContext } from '../../../hooks/useMatching';
import { MOBILE_THRESHOLD } from '../../../hooks/useDevice';
import { sendTopFilterClickEvent } from '../../../sdk/analytics';
import { useSearchResultBridge } from '../../../sdk/search/searchResultBridge';
import { Icon } from '../../ui/Icon';
import { Section, type SectionProps } from '../../ui/Section';
import {
	buildTopFilterOptions,
	findTopFilterFacet,
	resolveTopFiltersConfig,
	type ResolvedPageType,
	type TopFilterOption,
	type TopFiltersConfig,
	type TopFiltersLayout,
} from './resolveTopFilters';

export type { TopFiltersConfig } from './resolveTopFilters';

export interface TopFiltersProps {
	sectionProps?: SectionProps;
	configs?: TopFiltersConfig[];
}

type PageData = {
	collection?: {
		breadcrumbList?: { itemListElement?: { name: string }[] };
		meta?: { selectedFacets?: { key: string; value: string }[] };
	};
	searchTerm?: string;
};

function usePageInfo(): { pageType: ResolvedPageType; pageName: string; hasListing: boolean } {
	const context = usePage();
	const data = (context as { data?: PageData } | undefined)?.data;

	if (isSearchPage(context)) {
		return { pageType: 'search', pageName: data?.searchTerm ?? '', hasListing: true };
	}

	if (isPLP(context)) {
		const crumbs = data?.collection?.breadcrumbList?.itemListElement ?? [];
		const facets = data?.collection?.meta?.selectedFacets ?? [];
		const isCollection = facets.some((facet) => /^productcluster/i.test(facet.key));
		const pageType: ResolvedPageType = isCollection ? 'collection' : crumbs.length <= 1 ? 'department' : 'category';
		return { pageType, pageName: crumbs.at(-1)?.name ?? '', hasListing: true };
	}

	return { pageType: 'landing', pageName: '', hasListing: false };
}

const TITLE_SIZE: Record<string, string> = {
	small: 'text-base',
	medium: 'text-xl',
	large: 'text-2xl lg:text-[28px]',
};

/** Altura reservada por layout — evita CLS enquanto as facetas carregam. */
const ROW_HEIGHT: Record<TopFiltersLayout, string> = {
	pills: 'min-h-10',
	cards: 'min-h-14',
	navigation: 'min-h-10',
};

function itemClass(layout: TopFiltersLayout, hasImage: boolean): string {
	const base =
		'font-lato flex shrink-0 snap-start cursor-pointer items-center justify-center whitespace-nowrap text-sm font-bold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tf-selected)] disabled:cursor-wait';
	const states =
		'bg-[var(--tf-item)] text-[var(--tf-item-text)] hover:bg-[var(--tf-hover)] hover:text-[var(--tf-hover-text)] aria-pressed:bg-[var(--tf-selected)] aria-pressed:text-[var(--tf-selected-text)]';

	if (layout === 'navigation') {
		return twMerge(
			base,
			'min-h-10 border-b-2 border-transparent bg-transparent px-1 text-[var(--tf-item-text)] hover:border-[var(--tf-hover)] hover:text-[var(--tf-hover)] aria-pressed:border-[var(--tf-selected)] aria-pressed:text-[var(--tf-selected)]',
		);
	}

	if (layout === 'cards') {
		return twMerge(
			base,
			states,
			'min-h-14 min-w-32 flex-col gap-2 rounded-[var(--tf-radius)] border border-[var(--tf-border)] px-5 py-3 text-base shadow-[0_0px_10px_3px_rgba(0,0,0,0.05)]',
			hasImage && 'min-w-36 px-3',
		);
	}

	return twMerge(base, states, 'min-h-10 min-w-12 rounded-[var(--tf-radius)] border border-[var(--tf-border)] px-4');
}

export const TopFilters = ({ sectionProps, configs }: TopFiltersProps) => {
	const bridge = useSearchResultBridge();
	const matcherContext = useMatcherContext();
	const { pageType, pageName, hasListing } = usePageInfo();
	const config = useMemo(
		() => resolveTopFiltersConfig(configs, pageType, matcherContext),
		[configs, pageType, matcherContext],
	);
	const layout: TopFiltersLayout = config?.layout ?? 'pills';

	const facet = useMemo(
		() => (bridge && config?.filter ? findTopFilterFacet(bridge.availableFacets, config.filter) : undefined),
		[bridge, config?.filter],
	);
	const options = useMemo(
		() => (facet && config ? buildTopFilterOptions(facet, bridge?.selectedFacets ?? [], config) : []),
		[facet, config, bridge?.selectedFacets],
	);

	const scrollerRef = useRef<HTMLDivElement>(null);
	const [overflow, setOverflow] = useState({ start: false, end: false });
	const updateOverflow = useCallback(() => {
		const el = scrollerRef.current;
		if (!el) return;
		setOverflow({
			start: el.scrollLeft > 1,
			end: el.scrollLeft + el.clientWidth < el.scrollWidth - 1,
		});
	}, []);

	useEffect(() => {
		const el = scrollerRef.current;
		if (!el) return;
		updateOverflow();
		const observer = new ResizeObserver(updateOverflow);
		observer.observe(el);
		return () => observer.disconnect();
	}, [updateOverflow, options.length]);

	// `result_count` só é conhecido depois que a listagem atualiza com o novo filtro.
	const pendingEvent = useRef<Omit<Parameters<typeof sendTopFilterClickEvent>[0], 'result_count'> | null>(null);
	const isLoading = bridge?.isLoading ?? false;
	const totalCount = bridge?.totalCount;

	useEffect(() => {
		if (!pendingEvent.current || isLoading) return;
		sendTopFilterClickEvent({ ...pendingEvent.current, result_count: totalCount });
		pendingEvent.current = null;
	}, [isLoading, totalCount]);

	if (!config) return null;

	// Facetas ainda carregando (ou SearchResult ainda não montou): reserva a altura.
	const waitingFacets = hasListing && (!bridge || (bridge.isLoading && bridge.availableFacets.length === 0));
	if (!waitingFacets && options.length === 0) return null;

	const onToggle = (option: TopFilterOption) => {
		if (!bridge) return;
		pendingEvent.current = {
			page_type: pageType,
			page_name: pageName,
			filter_name: facet?.label ?? config.filter ?? '',
			filter_value: option.label,
			action: option.selected ? 'remove' : 'select',
			layout_type: layout,
			device_type: window.innerWidth < MOBILE_THRESHOLD ? 'mobile' : 'desktop',
		};
		// Mesmo caminho da sidebar (`toggleFacet` do SearchResult): estado do SDK, URL e página 0.
		bridge.toggleFacet({ key: option.key, value: option.value });
	};

	const scrollBy = (direction: 1 | -1) => {
		const el = scrollerRef.current;
		el?.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: 'smooth' });
	};

	const { colors = {}, title } = config;
	const style = {
		'--tf-bg': colors.background || 'transparent',
		'--tf-text': colors.text || 'var(--color-neutral-0)',
		'--tf-item': colors.item || '#ffffff',
		'--tf-item-text': colors.itemText || 'var(--color-neutral-0)',
		'--tf-hover': colors.hover || 'var(--color-primary-700)',
		'--tf-hover-text': colors.hoverText || '#ffffff',
		'--tf-selected': colors.selected || 'var(--color-primary-700)',
		'--tf-selected-text': colors.selectedText || '#ffffff',
		'--tf-border': colors.border || 'var(--color-neutral-4)',
		'--tf-radius': config.borderRadius || (layout === 'cards' ? '8px' : '9999px'),
		'--tf-gap': config.gap || (layout === 'navigation' ? '24px' : '8px'),
		paddingTop: config.paddingTop || '16px',
		paddingBottom: config.paddingBottom || '16px',
	} as CSSProperties;
	const centered = config.align === 'center';
	const showTitle = title?.show !== false && Boolean(title?.text);
	const arrowClass =
		'absolute top-1/2 z-10 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-[0_0px_10px_3px_rgba(0,0,0,0.1)] lg:flex';

	return (
		<Section {...sectionProps}>
			<div
				data-top-filters={layout}
				style={style}
				className="w-full bg-[var(--tf-bg)] text-[var(--tf-text)]"
				aria-busy={waitingFacets || isLoading || undefined}
			>
				<div className="container-center mx-auto flex w-full flex-col gap-3">
					{showTitle ? (
						<h2
							className={twMerge(
								'font-lato px-5 font-extrabold lg:px-0',
								TITLE_SIZE[title?.size ?? 'medium'],
								title?.align === 'center' ? 'text-center' : 'text-left',
							)}
							style={title?.color ? { color: title.color } : undefined}
						>
							{title?.text}
						</h2>
					) : null}

					<div className={twMerge('relative', ROW_HEIGHT[layout])}>
						{waitingFacets ? (
							<div
								className="flex gap-[var(--tf-gap)] overflow-hidden px-5 lg:px-0"
								aria-label="Carregando filtros"
							>
								{Array.from({ length: 6 }, (_, index) => (
									<div
										key={index}
										className={twMerge(
											'a-skeleton shrink-0 rounded-[var(--tf-radius)]',
											layout === 'cards' ? 'h-14 w-32' : 'h-10 w-16',
										)}
									/>
								))}
							</div>
						) : (
							<>
								{overflow.start ? (
									<button
										type="button"
										aria-label="Anterior"
										className={twMerge(arrowClass, 'left-0')}
										onClick={() => scrollBy(-1)}
									>
										<Icon id="ArrowLeft" width={8} height={12} className="text-primary-700" />
									</button>
								) : null}
								<div
									ref={scrollerRef}
									onScroll={updateOverflow}
									role="group"
									aria-label={facet?.label ?? config.filter}
									className={twMerge(
										'flex snap-x snap-proximity scroll-px-5 [scrollbar-width:none] gap-[var(--tf-gap)] overflow-x-auto overscroll-x-contain px-5 py-1 lg:scroll-px-0 lg:px-0 [&::-webkit-scrollbar]:hidden',
										centered && '[justify-content:safe_center]',
										isLoading && 'opacity-60 transition-opacity',
									)}
								>
									{options.map((option) => (
										<button
											key={`${option.key}-${option.value}`}
											type="button"
											aria-pressed={option.selected}
											disabled={isLoading}
											onClick={() => onToggle(option)}
											className={itemClass(layout, Boolean(option.image?.image))}
										>
											{layout === 'cards' && option.image?.image ? (
												<img
													src={option.image.image}
													alt={option.image.alt ?? ''}
													width={64}
													height={64}
													loading="lazy"
													decoding="async"
													className="h-16 w-16 rounded-[calc(var(--tf-radius)/2)] object-cover"
												/>
											) : null}
											<span>{option.label}</span>
										</button>
									))}
								</div>
								{overflow.end ? (
									<button
										type="button"
										aria-label="Próximo"
										className={twMerge(arrowClass, 'right-0')}
										onClick={() => scrollBy(1)}
									>
										<Icon id="ArrowRight" width={8} height={12} className="text-primary-700" />
									</button>
								) : null}
							</>
						)}
					</div>
				</div>
			</div>
		</Section>
	);
};
