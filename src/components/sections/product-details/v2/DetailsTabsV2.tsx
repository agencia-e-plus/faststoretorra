import { useState } from 'react';
import { twMerge } from 'tailwind-merge';
import type { Product } from '../../../../sdk/vtex/product';
import { RichText } from '../../../ui/RichText';
import { Icon } from '../../../ui/Icon';

type TabId = 'description' | 'dimension' | 'about';

const DIMENSION_RE = /dimens|altura|largura|comprimento|profundidade|peso|medida/i;
const ABOUT_RE = /tudo sobre/i;

const TabIcon = ({ id }: { id: TabId }) => {
	const common = {
		width: 18,
		height: 18,
		viewBox: '0 0 24 24',
		fill: 'none',
		stroke: 'currentColor',
		strokeWidth: 1.8,
		'aria-hidden': true,
	};
	if (id === 'description')
		return (
			<svg {...common}>
				<path d="M4 6h16M4 10h16M4 14h16M4 18h10" strokeLinecap="round" />
			</svg>
		);
	if (id === 'dimension')
		return (
			<svg {...common}>
				<rect x="2" y="8" width="20" height="8" rx="1" />
				<path d="M6 8v3M10 8v4M14 8v3M18 8v4" strokeLinecap="round" />
			</svg>
		);
	return (
		<svg {...common}>
			<path d="M9.9 15.5a2 2 0 0 0-1.4-1.4l-6.1-1.6a.5.5 0 0 1 0-1l6.1-1.6a2 2 0 0 0 1.4-1.4l1.6-6.1a.5.5 0 0 1 1 0l1.6 6.1a2 2 0 0 0 1.4 1.4l6.1 1.6a.5.5 0 0 1 0 1l-6.1 1.6a2 2 0 0 0-1.4 1.4l-1.6 6.1a.5.5 0 0 1-1 0z" />
		</svg>
	);
};

/** Abas Descrição / Dimensão / Tudo sobre a Peça da PDP Versão 2. */
export const DetailsTabsV2 = ({ product }: { product: Product }) => {
	const [active, setActive] = useState<TabId>('description');
	const [isExpanded, setIsExpanded] = useState(false);
	const properties = product.additionalProperty ?? [];
	const dimensions = properties.filter(({ name }) => DIMENSION_RE.test(name ?? ''));
	const about = properties.find(({ name }) => ABOUT_RE.test(name ?? ''))?.value;

	const tabs: { id: TabId; label: string }[] = [
		{ id: 'description', label: 'Descrição' },
		{ id: 'dimension', label: 'Dimensão' },
		{ id: 'about', label: 'Tudo sobre a Peça' },
	];

	return (
		<div className="border-neutral-4 mt-6 rounded border">
			<div role="tablist" className="border-neutral-4 flex border-b">
				{tabs.map(({ id, label }) => (
					<button
						key={id}
						type="button"
						role="tab"
						aria-selected={active === id}
						onClick={() => setActive(id)}
						className={twMerge(
							'text-neutral-1 flex flex-1 items-center justify-center gap-1.5 px-2 py-2.5 text-xs whitespace-nowrap transition-colors',
							active === id && 'text-primary-700 border-primary-700 -mb-px border-b-2 font-semibold',
						)}
					>
						<TabIcon id={id} />
						{label}
					</button>
				))}
			</div>

			<div role="tabpanel" className="p-3">
				{active === 'description' && (
					<>
						<div
							data-expanded={isExpanded ? '' : undefined}
							className="relative max-h-24 overflow-hidden data-expanded:max-h-fit"
						>
							<RichText
								content={product.description}
								className="prose font-tt-norms text-neutral-1 text-xs leading-tight [&_p:empty]:h-[1lh]"
							/>
							{!isExpanded && (
								<div className="pointer-events-none absolute bottom-0 left-0 h-10 w-full bg-linear-to-t from-white to-transparent" />
							)}
						</div>
						<button
							type="button"
							aria-expanded={isExpanded}
							onClick={() => setIsExpanded(!isExpanded)}
							className="text-primary-700 mt-2 inline-flex items-center gap-1 text-xs font-semibold"
						>
							<span className="underline">{isExpanded ? 'Ver menos' : 'Ver mais'}</span>
							<Icon id={isExpanded ? 'DescChevronUp' : 'DescChevronDown'} width={13} height={7} />
						</button>
					</>
				)}

				{active === 'dimension' &&
					(dimensions.length > 0 ? (
						<ul className="text-neutral-1 flex flex-col gap-1 text-xs">
							{dimensions.map(({ name, value }) => (
								<li key={`${name}-${value}`}>
									<strong>{name}:</strong> {value}
								</li>
							))}
						</ul>
					) : (
						<p className="text-neutral-2 text-xs">
							Informações de dimensão indisponíveis para este produto.
						</p>
					))}

				{active === 'about' &&
					(about ? (
						<RichText content={about} className="prose text-neutral-1 text-xs leading-tight" />
					) : (
						<p className="text-neutral-2 text-xs">Em breve, mais informações sobre esta peça.</p>
					))}
			</div>
		</div>
	);
};
