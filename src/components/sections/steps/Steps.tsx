import { Icon, type AvailableIcons } from '../../ui/Icon';
import { icons } from '../../ui/IconTypes';
import { RichText } from '../../ui/RichText';
import { Section, SectionProps, SectionSchema } from '../../ui/Section';
import { STEPS_MOCK } from './steps.mock';

export interface StepItem {
	icon: AvailableIcons;
	iconWidth: number;
	iconHeight: number;
	title: string;
	description: string;
}

export interface StepsProps {
	sectionProps: SectionProps;
	upperText?: string;
	title?: string;
	description?: string;
	steps?: StepItem[];
}

const StepItemSchema: SchemaObject<StepItem> = {
	type: 'object',
	title: 'Passo',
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
		title: {
			type: 'string',
			title: 'Título',
		},
		description: {
			type: 'string',
			title: 'Descrição',
			widget: { 'ui:widget': 'draftjs-rich-text' },
		},
	},
	required: ['icon', 'iconWidth', 'iconHeight', 'title', 'description'],
};

export const Steps = ({ sectionProps, steps, title, upperText, description }: StepsProps) => {
	return (
		<Section {...sectionProps}>
			<div className="mx-auto flex w-full max-w-[1220px] flex-col items-center px-5 lg:items-start xl:px-0">
				{upperText && (
					<span className="bg-primary-700 font-lato rounded-full px-7 py-1 font-bold text-white">
						{upperText}
					</span>
				)}
				{title && (
					<h2 className="font-lato text-neutral-0 border-neutral-4 mt-2 border-b pb-4 text-center text-2xl leading-tight font-extrabold md:text-left lg:w-full lg:text-[32px]">
						{title}
					</h2>
				)}
				{description && <span className="font-lato text-neutral-1 mt-[22px]">{description}</span>}

				<div className="mx-auto mt-[41px] flex w-full max-w-[800px] flex-wrap justify-center gap-x-[45px] gap-y-4 lg:max-w-full lg:justify-between lg:gap-x-0">
					{steps?.map((step, index) => (
						<div key={`${step.title}-${index}`} className="group/list flex flex-col items-center">
							<span className="font-lato text-primary-700 text-lg font-bold">Passo {index + 1}</span>
							<div className="group bg-tertiary-700 hover:bg-primary-700 relative mt-[18px] flex h-[100px] w-[100px] items-center justify-center rounded-[50%] duration-700 ease-in-out lg:h-[136px] lg:w-[136px]">
								<Icon
									id={step.icon}
									width={step.iconWidth}
									height={step.iconHeight}
									className="text-primary-700 transition duration-700 ease-in-out group-hover:text-white"
								/>
								<Icon
									id="ArrowRight"
									width={8}
									height={17}
									className="text-primary-700 absolute top-[40px] hidden group-last/list:hidden md:-right-[72px] md:block lg:top-[70px] lg:-right-8 xl:-right-14"
								/>
							</div>
							<strong className="font-lato text-neutral-1 mt-[18px] max-w-[174px] text-center leading-tight">
								{step.title}
							</strong>
							<RichText
								content={step.description}
								className="font-lato text-neutral-1 mt-2 text-center text-sm leading-tight"
							/>
						</div>
					))}
				</div>
			</div>
		</Section>
	);
};

export const StepsSchema: SchemaObject<StepsProps> = {
	type: 'object',
	title: 'Steps - Lojas Torra',
	default: STEPS_MOCK,
	properties: {
		sectionProps: SectionSchema,
		upperText: {
			type: 'string',
			title: 'Texto superior',
		},
		title: {
			type: 'string',
			title: 'Título principal',
		},
		description: {
			type: 'string',
			title: 'Descrição',
		},
		steps: {
			type: 'array',
			title: 'Passos',
			items: StepItemSchema,
		},
	},
};
