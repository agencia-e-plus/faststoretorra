import { useId } from 'react';

import { Icon } from '../../ui/Icon';
import { Section, SectionProps, SectionSchema } from '../../ui/Section';
import { NextButton, PrevButton, Slider, SliderItem } from '../../ui/slider';
import { SliderJS } from '../../ui/slider/SliderJS';

const benefitIconIds = ['FreeShipping', 'Card', 'Discount', 'DownloadApp'] as const;

export type BenefitIconId = (typeof benefitIconIds)[number];

export interface BenefitItemProps {
	icon: BenefitIconId;
	title: string;
	label: string[];
	width?: string;
	height?: string;
	link?: string;
}

export interface BenefitsProps {
	sectionProps: SectionProps;
	benefits?: BenefitItemProps[];
	/** Intervalo do autoplay em segundos (0 desliga). */
	interval?: number;
	skipLazyLoadingSection?: boolean;
}

const BenefitItemSchema: SchemaObject<BenefitItemProps> = {
	type: 'object',
	title: 'Benefício',
	properties: {
		icon: {
			type: 'string',
			title: 'Ícone',
			enum: [...benefitIconIds],
		},
		title: {
			type: 'string',
			title: 'Título',
		},
		label: {
			type: 'array',
			title: 'Linhas de texto',
			items: { type: 'string', title: 'Linha' },
		},
		width: {
			type: 'string',
			title: 'Largura do ícone (px ou número como string)',
		},
		height: {
			type: 'string',
			title: 'Altura do ícone (px ou número como string)',
		},
		link: {
			type: 'string',
			title: 'URL (opcional; transforma o bloco em link)',
		},
	},
	required: ['icon', 'title', 'label'],
};

const BenefitsButtons = () => (
	<>
		<div className="absolute top-1/2 left-0 z-1 h-10 w-10 -translate-y-1/2 lg:hidden">
			<PrevButton className="text-neutral-1 flex h-10 w-10 items-center justify-center data-disabled:opacity-50">
				<Icon id="ArrowLeftVar" width={15} height={14} className="text-neutral-1" />
			</PrevButton>
		</div>
		<div className="absolute top-1/2 right-0 z-1 h-10 w-10 -translate-y-1/2 lg:hidden">
			<NextButton className="text-neutral-1 flex h-10 w-10 items-center justify-center data-disabled:opacity-50">
				<Icon id="ArrowRightVar" width={15} height={14} className="text-neutral-1" />
			</NextButton>
		</div>
	</>
);

export const Benefits = (props: BenefitsProps) => {
	const { sectionProps, benefits, interval = 5 } = props;
	const id = useId().replace(/:/g, '');
	const intervalMs = interval > 0 ? interval * 1000 : undefined;

	return (
		<Section {...sectionProps}>
			<div id={id} className="bg-neutral-5 relative py-3">
				<h1 className="text-primary-500 sr-only">Lojas Torra</h1>
				<div className="mx-2 my-0 lg:mx-auto lg:max-w-[1222px]">
					<Slider className="carousel carousel-center flex items-center justify-between overflow-x-auto">
						{benefits?.map(({ title, label, icon, width, height, link }, index) => {
							const inner = (
								<>
									<Icon
										id={icon}
										className="text-primary-700 flex items-center justify-center"
										width={width?.trim()}
										height={height?.trim()}
									/>
									<div className="flex flex-col">
										<strong className="font-lato text-neutral-1 leading-tight">{title}</strong>
										{label?.map((item, i) => (
											<span key={i} className="font-lato text-neutral-2 text-sm leading-tight">
												{item}
											</span>
										))}
									</div>
								</>
							);

							return (
								<SliderItem
									key={`${title}-${index}`}
									index={index}
									className="carousel-item lg:not-last:border-neutral-4 w-full justify-center lg:flex lg:w-fit lg:items-center lg:px-11 lg:not-last:border-r lg:not-last:border-solid lg:first:pl-0 lg:last:pr-0"
								>
									<div className="flex max-w-full items-center justify-center gap-x-2">
										{link ? (
											<a
												href={link}
												className="flex max-w-full items-center justify-center gap-x-2"
												rel="noopener noreferrer"
											>
												{inner}
											</a>
										) : (
											<div className="flex max-w-full items-center justify-center gap-x-2">
												{inner}
											</div>
										)}
									</div>
								</SliderItem>
							);
						})}
					</Slider>
					<BenefitsButtons />
					<SliderJS rootId={id} interval={intervalMs} infinite />
				</div>
			</div>
		</Section>
	);
};

export const BenefitsSchema: SchemaObject<BenefitsProps> = {
	type: 'object',
	title: 'Benefits - Lojas Torra',
	properties: {
		skipLazyLoadingSection: {
			type: 'boolean',
			title: 'Skip lazy loading',
			description:
				'Inclui o HTML da seção no documento inicial (SSR/SSG), sem ViewportObserver. Recomendado para seções above-the-fold / SEO.',
			default: true,
		},
		sectionProps: SectionSchema,
		interval: {
			type: 'number',
			title: 'Intervalo do carrossel (segundos)',
			default: 5,
			description: 'Use 0 para desativar o avanço automático.',
		},
		benefits: {
			type: 'array',
			title: 'Lista de benefícios',
			items: BenefitItemSchema,
		},
	},
};
