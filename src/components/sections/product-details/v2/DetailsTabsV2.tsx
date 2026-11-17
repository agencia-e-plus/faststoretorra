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
	const [openItem, setOpenItem] = useState<TabId | null>('description');
	const properties = product.additionalProperty ?? [];
	const dimensions = properties.filter(({ name }) => DIMENSION_RE.test(name ?? ''));
	const about = properties.find(({ name }) => ABOUT_RE.test(name ?? ''))?.value;

	const tabs: { id: TabId; label: string; mobileLabel: string }[] = [
		{ id: 'description', label: 'Descrição', mobileLabel: 'Descrição do Produto' },
		{ id: 'dimension', label: 'Dimensão', mobileLabel: 'Dimensão do Produto' },
		{ id: 'about', label: 'Tudo sobre a Peça', mobileLabel: 'Tudo sobre a Peça' },
	];

	const renderPanel = (id: TabId) => {
		if (id === 'description')
			return (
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
			);

		if (id === 'dimension')
			return dimensions.length > 0 ? (
				<ul className="text-neutral-1 flex flex-col gap-1 text-xs">
					{dimensions.map(({ name, value }) => (
						<li key={`${name}-${value}`}>
							<strong>{name}:</strong> {value}
						</li>
					))}
				</ul>
			) : (
				<p className="text-neutral-2 text-xs">Informações de dimensão indisponíveis para este produto.</p>
			);

		return about ? (
			<RichText content={about} className="prose text-neutral-1 text-xs leading-tight" />
		) : (
			<p className="text-neutral-2 text-xs">Em breve, mais informações sobre esta peça.</p>
		);
	};

	return (
		<>
			{/* Desktop: abas */}
			<div className="border-neutral-4 mt-6 hidden rounded border lg:block">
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
					{renderPanel(active)}
				</div>
			</div>

			{/* Mobile: acordeão (Figma 903-970) */}
			<div className="border-neutral-4 mt-6 divide-neutral-4 divide-y rounded-lg border px-4 lg:hidden">
				{tabs.map(({ id, mobileLabel }) => {
					const isOpen = openItem === id;
					return (
						<div key={id}>
							<button
								type="button"
								aria-expanded={isOpen}
								onClick={() => setOpenItem(isOpen ? null : id)}
								className={twMerge(
									'text-neutral-1 flex w-full items-center gap-2 py-4 text-sm',
									isOpen && 'text-primary-700 font-semibold',
								)}
							>
								<TabIcon id={id} />
								<span className="flex-1 text-left">{mobileLabel}</span>
								<svg
									width="16"
									height="16"
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									strokeWidth="2"
									aria-hidden
									className={twMerge('text-primary-700 transition-transform', isOpen && 'rotate-90')}
								>
									<path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
								</svg>
							</button>
							{isOpen && <div className="pb-4">{renderPanel(id)}</div>}
						</div>
					);
				})}
			</div>
		</>
	);
};
