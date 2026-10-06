import { useMemo, type CSSProperties } from 'react';
import { useRouter } from 'next/router';
import { useSearchResultContext } from '../SearchResultContext';
import type { Facet, SelectedFacet } from '../../../../hooks/usePLPContext';
import { useClientPathname } from '../filterSetup';
import { useDevice } from '../../../../hooks/useDevice';
import { sendTopFilterClickEvent } from '../../../../sdk/analytics/events';
import { getSearchTermFromPath } from '../../../../sdk/analytics/useSearchEvent';
import { resolveActiveTopFiltersConfig } from './resolve';
import type { TopFiltersConfig, TopFiltersTheme } from './types';

type BooleanFacet = Extract<Facet, { __typename: 'StoreFacetBoolean' }>;

export interface TopFiltersProps {
	config?: TopFiltersConfig[];
}

const DEFAULT_THEME: Required<Pick<TopFiltersTheme, 'borderRadius' | 'itemGap' | 'paddingTop' | 'paddingBottom'>> = {
	borderRadius: '999px',
	itemGap: '8px',
	paddingTop: '16px',
	paddingBottom: '16px',
};

function themeToCssVars(theme: TopFiltersTheme | undefined): CSSProperties {
	return {
		'--tf-bg': theme?.backgroundColor ?? 'transparent',
		'--tf-text': theme?.textColor ?? 'var(--colors-neutral-0, #1a1a1a)',
		'--tf-item-bg': theme?.itemBackgroundColor ?? 'var(--colors-neutral-5, #f5f5f5)',
		'--tf-item-text': theme?.itemTextColor ?? 'var(--colors-neutral-0, #1a1a1a)',
		'--tf-hover-bg': theme?.hoverBackgroundColor ?? 'var(--colors-neutral-4, #e8e8e8)',
		'--tf-hover-text': theme?.hoverTextColor ?? theme?.itemTextColor ?? 'var(--colors-neutral-0, #1a1a1a)',
		'--tf-selected-bg': theme?.selectedBackgroundColor ?? 'var(--colors-primary-700, #c4006b)',
		'--tf-selected-text': theme?.selectedTextColor ?? '#fff',
		'--tf-border': theme?.borderColor ?? 'var(--colors-neutral-4, #e8e8e8)',
		'--tf-radius': theme?.borderRadius ?? DEFAULT_THEME.borderRadius,
		'--tf-gap': theme?.itemGap ?? DEFAULT_THEME.itemGap,
		'--tf-pt': theme?.paddingTop ?? DEFAULT_THEME.paddingTop,
		'--tf-pb': theme?.paddingBottom ?? DEFAULT_THEME.paddingBottom,
	} as CSSProperties;
}

function findFacetByLabel(facets: Facet[], label: string | undefined): BooleanFacet | undefined {
	if (!label) return undefined;
	const normalized = label.trim().toLowerCase();

	return facets.find(
		(facet): facet is BooleanFacet =>
			facet.__typename === 'StoreFacetBoolean' && facet.label.toLowerCase() === normalized,
	);
}

/** Mesma regra das facetas: não mostra opção sem produto, exceto a que já está selecionada. */
function visibleValues(facet: BooleanFacet, selectedFacets: SelectedFacet[]) {
	const selectedValues = new Set(selectedFacets.filter((sf) => sf.key === facet.key).map((sf) => sf.value));

	return facet.values.filter(
		(value) => (value.quantity ?? 1) > 0 || value.selected || selectedValues.has(value.value),
	);
}

function TopFiltersSkeleton({ count = 6 }: { count?: number }) {
	return (
		<ul
			className="flex scrollbar-none items-center overflow-x-auto"
			style={{ gap: 'var(--tf-gap)' }}
			aria-hidden
			aria-busy="true"
		>
			{Array.from({ length: count }, (_, index) => (
				<li key={`top-filters-skeleton-${index}`} className="shrink-0">
					<div className="a-skeleton h-9 w-16" style={{ borderRadius: 'var(--tf-radius)' }} />
				</li>
			))}
		</ul>
	);
}

export const TopFilters = ({ config }: TopFiltersProps) => {
	const { availableFacets, selectedFacets, toggleFacet, isLoading, totalCount } = useSearchResultContext();
	const currentPath = useClientPathname();
	const { asPath } = useRouter();
	const { isMobile } = useDevice();

	const activeConfig = useMemo(() => resolveActiveTopFiltersConfig(config, currentPath), [config, currentPath]);
	const facet = useMemo(
		() => findFacetByLabel(availableFacets, activeConfig?.facetLabel),
		[availableFacets, activeConfig?.facetLabel],
	);
	const values = useMemo(() => (facet ? visibleValues(facet, selectedFacets) : []), [facet, selectedFacets]);
	const selectedValues = useMemo(
		() => new Set(selectedFacets.filter((sf) => sf.key === facet?.key).map((sf) => sf.value)),
		[selectedFacets, facet?.key],
	);
	const imageByValue = useMemo(() => {
		const map = new Map<string, string>();
		for (const override of activeConfig?.valueOverrides ?? []) {
			if (override.value && override.image) map.set(override.value, override.image);
		}
		return map;
	}, [activeConfig?.valueOverrides]);

	// Regra 13: seção não existe (sem config), ou atributo configurado não existe/sem valores na
	// página atual → oculta automaticamente. Não altera o comportamento da PLP.
	if (!activeConfig) return null;

	const layout = activeConfig.layout ?? 'pills';
	const title = activeConfig.title;
	const theme = themeToCssVars(activeConfig.theme);
	const alignClass = activeConfig.desktopAlign === 'left' ? 'lg:justify-start' : 'lg:justify-center';

	const titleBlock =
		title?.enabled && title.text ? (
			<p
				className={`font-lato mb-3 ${title.size ?? 'text-lg'} font-bold`}
				style={{
					color: title.color ?? 'var(--tf-text)',
					textAlign: title.align ?? 'left',
				}}
			>
				{title.text}
			</p>
		) : null;

	const wrapperStyle: CSSProperties = {
		...theme,
		backgroundColor: 'var(--tf-bg)',
		color: 'var(--tf-text)',
		paddingTop: 'var(--tf-pt)',
		paddingBottom: 'var(--tf-pb)',
	};

	// Primeira carga sem dados ainda: mostra skeleton (evita CLS) no lugar da seção.
	if (!facet) {
		if (isLoading && availableFacets.length === 0) {
			return (
				<div className="w-full" style={wrapperStyle} data-top-filters-layout={layout} aria-busy="true">
					<div className="container-center w-full px-2 lg:px-0">
						{titleBlock}
						<TopFiltersSkeleton />
					</div>
				</div>
			);
		}
		return null;
	}

	if (values.length === 0) return null;

	const searchTerm = getSearchTermFromPath(asPath);
	const pageType = searchTerm !== null ? 'search_results' : 'category';

	const onToggle = (value: string, label: string) => {
		const selected = selectedValues.has(value);
		toggleFacet({ key: facet.key, value });
		sendTopFilterClickEvent({
			page_type: pageType,
			filter_name: facet.label,
			filter_value: label,
			layout_type: layout,
			device_type: isMobile ? 'mobile' : 'desktop',
			selected: !selected,
			result_count: totalCount,
		});
	};

	return (
		<div
			className="w-full"
			style={wrapperStyle}
			data-top-filters-layout={layout}
			aria-busy={isLoading || undefined}
		>
			<div className="container-center w-full px-2 lg:px-0">
				{titleBlock}

				<ul
					className={`flex snap-x scrollbar-none items-center overflow-x-auto pr-6 transition-opacity duration-150 lg:flex-wrap lg:overflow-visible lg:pr-0 ${alignClass} ${
						isLoading ? 'opacity-60' : 'opacity-100'
					}`}
					style={{ gap: 'var(--tf-gap)' }}
				>
					{values.map((value) => {
						const selected = selectedValues.has(value.value);
						const image = imageByValue.get(value.value);
						const isNav = layout === 'horizontal-nav';

						return (
							<li key={value.value} className="shrink-0 snap-start">
								<button
									type="button"
									onClick={() => onToggle(value.value, value.label)}
									aria-pressed={selected}
									data-selected={selected || undefined}
									data-insights-filter={`top-filter:${facet.key}:${value.value}`}
									className={topFilterButtonClassName(layout)}
									style={{
										backgroundColor: isNav
											? 'transparent'
											: selected
												? 'var(--tf-selected-bg)'
												: 'var(--tf-item-bg)',
										color: selected
											? isNav
												? 'var(--tf-selected-bg)'
												: 'var(--tf-selected-text)'
											: 'var(--tf-item-text)',
										borderColor: isNav ? 'transparent' : 'var(--tf-border)',
										borderRadius: isNav ? '0' : 'var(--tf-radius)',
									}}
								>
									{layout === 'cards' && image ? (
										// eslint-disable-next-line @next/next/no-img-element
										<img
											src={image}
											alt=""
											loading="lazy"
											width={40}
											height={40}
											className="mb-2 rounded object-cover"
										/>
									) : null}
									<span className="font-lato block text-sm whitespace-nowrap">{value.label}</span>
								</button>
							</li>
						);
					})}
				</ul>
			</div>
		</div>
	);
};

function topFilterButtonClassName(layout: TopFiltersConfig['layout']): string {
	const base =
		'group flex cursor-pointer items-center justify-center border transition-colors duration-150 hover:[background-color:var(--tf-hover-bg)] hover:[color:var(--tf-hover-text)] min-h-[44px]';

	if (layout === 'cards') {
		return `${base} flex-col px-6 py-4 min-w-[96px]`;
	}

	if (layout === 'horizontal-nav') {
		return `${base} border-0 border-b-2 border-transparent px-1 py-2 data-[selected]:border-b-2 data-[selected]:[border-color:var(--tf-selected-bg)]`;
	}

	// pills
	return `${base} px-4 py-2`;
}
