import { Fragment } from 'react';

import { Icon, type AvailableIcons } from '../../ui/Icon';
import { icons } from '../../ui/IconTypes';
import { Section, SectionProps, SectionSchema } from '../../ui/Section';
import { APP_BENEFITS_MOCK } from './app-benefits.mock';

export interface AppBenefitItem {
	text: string;
	icon: AvailableIcons;
	iconWidth: number;
	iconHeight: number;
}

export interface AppBenefitsProps {
	sectionProps: SectionProps;
	benefits: AppBenefitItem[];
}

const AppBenefitItemSchema: SchemaObject<AppBenefitItem> = {
	type: 'object',
	title: 'Benefício',
	properties: {
		icon: {
			type: 'string',
			title: 'Ícone',
			enum: [...icons],
		},
		iconWidth: {
			type: 'number',
			title: 'Largura do ícone (px)',
		},
		iconHeight: {
			type: 'number',
			title: 'Altura do ícone (px)',
		},
		text: {
			type: 'string',
			title: 'Texto',
		},
	},
	required: ['icon', 'iconWidth', 'iconHeight', 'text'],
};

export const AppBenefits = ({ sectionProps, benefits }: AppBenefitsProps) => {
	return (
		<Section {...sectionProps}>
			<div className="mx-auto flex w-full max-w-[1000px] flex-col items-center px-5 xl:px-0">
				<div className="flex flex-col flex-wrap items-start justify-around gap-y-5 sm:w-full sm:flex-row lg:items-center lg:justify-between">
					{benefits.map((benefit, index) => (
						<Fragment key={`${benefit.icon}-${index}`}>
							<div className="grid w-max grid-cols-[80px_1fr] items-center gap-[10px] first:pl-0 last:pr-0">
								<span className="bg-primary-700 transition-border group flex h-[80px] w-[80px] items-center justify-center rounded-[50%] duration-700 ease-in-out hover:rounded-lg hover:bg-white">
									<Icon
										id={benefit.icon}
										width={benefit.iconWidth}
										height={benefit.iconHeight}
										className="group-hover:text-primary-700 text-white transition duration-700 ease-in-out"
									/>
								</span>
								<span className="font-lato text-neutral-0 text-xl font-bold">{benefit.text}</span>
							</div>
							<div className="border-neutral-1 m-0 hidden h-16 w-[1.5px] border-l last:hidden lg:block" />
						</Fragment>
					))}
				</div>
			</div>
		</Section>
	);
};

export const AppBenefitsSchema: SchemaObject<AppBenefitsProps> = {
	type: 'object',
	title: 'App Benefits - Lojas Torra',
	default: APP_BENEFITS_MOCK,
	properties: {
		sectionProps: SectionSchema,
		benefits: {
			type: 'array',
			title: 'Benefícios',
			items: AppBenefitItemSchema,
		},
	},
	required: ['benefits'],
};
