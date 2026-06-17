import { Icon, type AvailableIcons } from '../../ui/Icon';
import { icons } from '../../ui/IconTypes';
import { RichText } from '../../ui/RichText';
import { Section, SectionProps, SectionSchema } from '../../ui/Section';
import { INSTITUTIONAL_BENEFITS_MOCK } from './institutional-benefits.mock';

export interface InstitutionalBenefitItem {
	text: string;
	icon: AvailableIcons;
	iconWidth: number;
	iconHeight: number;
}

export interface InstitutionalBenefitsProps {
	sectionProps: SectionProps;
	upperText?: string;
	isPrimaryColor?: boolean;
	title?: string;
	benefits?: InstitutionalBenefitItem[];
}

const InstitutionalBenefitItemSchema: SchemaObject<InstitutionalBenefitItem> = {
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
			widget: { 'ui:widget': 'draftjs-rich-text' },
		},
	},
	required: ['icon', 'iconWidth', 'iconHeight', 'text'],
};

export const InstitutionalBenefits = ({
	sectionProps,
	benefits,
	title,
	upperText,
	isPrimaryColor,
}: InstitutionalBenefitsProps) => {
	return (
		<Section {...sectionProps}>
			<div className="bg-secondary-700 w-full py-7">
				<div className="mx-auto flex w-full max-w-[1134px] flex-col items-center px-5 xl:px-0">
					{upperText && (
						<span
							className={`font-lato cursor-default rounded-full px-7 py-1 font-bold ${
								isPrimaryColor ? 'bg-primary-700 text-white' : 'text-neutral-1 bg-white'
							}`}
						>
							{upperText}
						</span>
					)}
					{title && (
						<h2 className="font-lato mt-2 text-center text-2xl font-extrabold text-white lg:text-start lg:text-[32px]">
							{title}
						</h2>
					)}
					<div className="mt-7 flex flex-wrap justify-around gap-y-8 xl:gap-y-7">
						{benefits?.map((benefit, index) => (
							<div
								key={`${benefit.icon}-${index}`}
								className="flex flex-col items-center gap-4 lg:flex-row"
							>
								<span className="group bg-primary-700 transition-border flex h-[100px] w-[100px] items-center justify-center rounded-[50%] duration-700 ease-in-out hover:rounded-lg hover:bg-white lg:h-[112px] lg:w-[112px] xl:h-[150px] xl:w-[150px]">
									<Icon
										id={benefit.icon}
										width={benefit.iconWidth}
										height={benefit.iconHeight}
										className="group-hover:text-primary-700 text-white transition duration-700 ease-in-out"
									/>
								</span>
								<RichText
									content={benefit.text}
									className="font-lato max-w-[356px] text-center text-xs leading-tight text-white md:text-sm lg:text-start [&_strong]:text-base md:[&_strong]:text-xl"
								/>
							</div>
						))}
					</div>
				</div>
			</div>
		</Section>
	);
};

export const InstitutionalBenefitsSchema: SchemaObject<InstitutionalBenefitsProps> = {
	type: 'object',
	title: 'Institutional Benefits - Lojas Torra',
	default: INSTITUTIONAL_BENEFITS_MOCK,
	properties: {
		sectionProps: SectionSchema,
		upperText: {
			type: 'string',
			title: 'Texto superior',
		},
		isPrimaryColor: {
			type: 'boolean',
			title: 'Label superior em laranja?',
		},
		title: {
			type: 'string',
			title: 'Título principal',
		},
		benefits: {
			type: 'array',
			title: 'Benefícios',
			items: InstitutionalBenefitItemSchema,
		},
	},
};
