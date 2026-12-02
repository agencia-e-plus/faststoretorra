import { useState, type ReactNode } from 'react';
import { twMerge } from 'tailwind-merge';
import { getProductProperties, type Product } from '../../../../sdk/vtex/product';
import { RichText } from '../../../ui/RichText';
import { Icon } from '../../../ui/Icon';

type TabId = 'description' | 'dimension' | 'about';

const DIMENSION_RE = /dimens|altura|largura|comprimento|profundidade|peso|medida/i;
const ABOUT_RE = /tudo sobre/i;

const TabIcon = ({ id, size = 18 }: { id: TabId; size?: number }) => {
	const common = {
		width: size,
		height: size,
		viewBox: '0 0 24 24',
		fill: 'none',
		stroke: 'currentColor',
		strokeWidth: 1.8,
		'aria-hidden': true,
	};
	if (id === 'description')
		return (
			<svg {...common}>
				<path d="M3 6h18M3 10h18M3 14h18M3 18h12" strokeLinecap="round" />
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
		<svg {...common} fill="currentColor" stroke="none">
			<path d="M10 7l1.4 4.1L15.5 12.5l-4.1 1.4L10 18l-1.4-4.1L4.5 12.5l4.1-1.4z" />
			<path d="M17.5 2.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" />
			<path d="M18 15l.6 1.7 1.7.6-1.7.6-.6 1.7-.6-1.7-1.7-.6 1.7-.6z" />
		</svg>
	);
};

/** Texto recolhido com degradê e "Ver mais" / "Ver menos". */
const Expandable = ({ children }: { children: ReactNode }) => {
	const [isExpanded, setIsExpanded] = useState(false);

	return (
		<>
			<div
				data-expanded={isExpanded ? '' : undefined}
				className="relative max-h-36 overflow-hidden data-expanded:max-h-fit"
			>
				{children}
				{!isExpanded && (
					<div className="pointer-events-none absolute bottom-0 left-0 h-10 w-full bg-linear-to-t from-white to-transparent" />
				)}
			</div>
			<button
				type="button"
				aria-expanded={isExpanded}
				onClick={() => setIsExpanded(!isExpanded)}
				className="text-primary-700 mt-3 inline-flex items-center gap-2 text-sm font-semibold"
			>
				<span className="underline">{isExpanded ? 'Ver menos' : 'Ver mais'}</span>
				<Icon id={isExpanded ? 'DescChevronUp' : 'DescChevronDown'} width={13} height={7} />
			</button>
		</>
	);
};

/** Abas Descrição / Dimensão / Tudo sobre a Peça da PDP Versão 2. */
export const DetailsTabsV2 = ({ product }: { product: Product }) => {
	const [active, setActive] = useState<TabId>('description');
	const [openItem, setOpenItem] = useState<TabId | null>('description');
	const properties = product.additionalProperty ?? [];
	const dimensions = properties.filter(({ name }) => DIMENSION_RE.test(name ?? ''));
	// "Tudo sobre a Peça" vem da especificação "Descrição IA" do cadastro do produto na VTEX.
	const [aiDescription] = getProductProperties(product, { ai: 'Descrição IA' }).ai;
	const about = properties.find(({ name }) => ABOUT_RE.test(name ?? ''))?.value;

	const tabs: { id: TabId; label: string; mobileLabel: string }[] = [
		{ id: 'description', label: 'Descrição', mobileLabel: 'Descrição do Produto' },
		{ id: 'dimension', label: 'Dimensão', mobileLabel: 'Dimensão do Produto' },
		// Sem conteúdo, a aba "Tudo sobre a Peça" não aparece.
		...(aiDescription || about
			? [{ id: 'about' as const, label: 'Tudo sobre a Peça', mobileLabel: 'Tudo sobre a Peça' }]
			: []),
	];

	const renderPanel = (id: TabId) => {
		if (id === 'description')
			return (
				<Expandable>
					<RichText
						content={product.description}
						className="prose font-tt-norms text-neutral-1 text-sm leading-snug [&_p:empty]:h-[1lh]"
					/>
				</Expandable>
			);

		if (id === 'dimension')
			return dimensions.length > 0 ? (
				<ul className="text-neutral-1 flex flex-col gap-1 text-sm">
					{dimensions.map(({ name, value }) => (
						<li key={`${name}-${value}`}>
							<strong>{name}:</strong> {value}
						</li>
					))}
				</ul>
			) : (
				<button
					type="button"
					// Abre a tabela de medidas da Sizebay (botão injetado pelo script deles na PDP).
					onClick={() => document.getElementById('szb-measurements-button')?.click()}
					className="text-neutral-1 hover:text-primary-700 text-left text-sm underline underline-offset-2"
				>
					Informações de dimensão indisponíveis para esse produto, clique e veja a tabela de medidas.
				</button>
			);

		if (aiDescription)
			return (
				<Expandable>
					<div className="text-neutral-1 flex flex-col gap-3 text-sm leading-snug">
						{aiDescription
							.split(/\n\s*\n/)
							.map((paragraph) => paragraph.trim())
							.filter(Boolean)
							.map((paragraph, index) => (
								<p key={index}>{paragraph}</p>
							))}
					</div>
				</Expandable>
			);

		return <RichText content={about ?? ''} className="prose text-neutral-1 text-sm leading-tight" />;
	};

	return (
		<>
			{/* Desktop: abas */}
			<div className="border-neutral-4 mt-6 hidden overflow-hidden rounded-lg border lg:block">
				<div role="tablist" className="border-neutral-4 divide-neutral-4 flex divide-x border-b">
					{tabs.map(({ id, label }) => (
						<button
							key={id}
							type="button"
							role="tab"
							aria-selected={active === id}
							onClick={() => setActive(id)}
							className={twMerge(
								'text-neutral-0 flex flex-1 items-center justify-center gap-2 px-3 py-3 text-sm whitespace-nowrap transition-colors',
								active === id && 'text-primary-700 shadow-[inset_0_-2px_0_0_currentColor]',
							)}
						>
							<TabIcon id={id} size={22} />
							{label}
						</button>
					))}
				</div>

				<div role="tabpanel" className="px-5 py-4">
					{renderPanel(active)}
				</div>
			</div>

			{/* Mobile: acordeão (Figma 903-970) */}
			<div className="border-neutral-4 divide-neutral-4 mt-6 divide-y rounded-lg border px-4 lg:hidden">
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
