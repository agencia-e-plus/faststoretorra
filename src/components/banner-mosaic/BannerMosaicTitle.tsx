import { twMerge } from 'tailwind-merge';

export interface BannerMosaicTitleStyles {
	center?: boolean;
	line?: boolean;
	uppercase?: boolean;
	size?: 'Pequeno' | 'Médio' | 'Grande';
}

export interface BannerMosaicTitleOptions {
	title?: string;
	mobile?: BannerMosaicTitleStyles;
	desktop?: BannerMosaicTitleStyles;
}

export const BannerMosaicTitleStylesSchema: SchemaObject<BannerMosaicTitleStyles> = {
	type: 'object',
	title: 'Estilo do título',
	properties: {
		center: { type: 'boolean', title: 'Centralizar' },
		line: { type: 'boolean', title: 'Linha nas laterais' },
		uppercase: { type: 'boolean', title: 'Maiúsculas' },
		size: {
			type: 'string',
			title: 'Tamanho',
			enum: ['Pequeno', 'Médio', 'Grande'],
		},
	},
};

export const BannerMosaicTitleOptionsSchema: SchemaObject<BannerMosaicTitleOptions> = {
	type: 'object',
	title: 'Título da seção',
	properties: {
		title: { type: 'string', title: 'Texto' },
		mobile: BannerMosaicTitleStylesSchema,
		desktop: BannerMosaicTitleStylesSchema,
	},
};

export interface BannerMosaicSectionTitleProps {
	title?: string;
	classNames?: string;
	line?: boolean;
}

export interface BannerMosaicItemTitleProps {
	title?: string;
	description?: string;
}

export const BannerMosaicSectionTitle = ({ title, classNames, line }: BannerMosaicSectionTitleProps) => {
	if (!title) return null;

	return (
		<h2 className="relative flex w-full">
			<span className={twMerge(classNames)}>{title}</span>
			{line ? (
				<div className="bg-grey-250 absolute top-1/2 z-0 h-px w-full -translate-y-1/2" aria-hidden />
			) : null}
		</h2>
	);
};

export const BannerMosaicItemTitle = ({ title, description }: BannerMosaicItemTitleProps) => {
	if (!title && !description) return null;

	return (
		<div className="flex flex-col gap-2 px-2 pb-2">
			{title ? (
				<h2 className="font-lato text-neutral-0 w-full text-center text-base font-bold lg:text-lg">{title}</h2>
			) : null}
			{description ? (
				<p className="font-lato text-grey-500 text-justify text-sm leading-5">{description}</p>
			) : null}
		</div>
	);
};
