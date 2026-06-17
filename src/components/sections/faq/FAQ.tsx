import Collapsable from '../../ui/Collapsable';
import { Icon, type AvailableIcons } from '../../ui/Icon';
import { icons } from '../../ui/IconTypes';
import { RichText } from '../../ui/RichText';
import { Section, SectionProps, SectionSchema } from '../../ui/Section';
import { FAQ_MOCK } from './faq.mock';

export interface FAQQuestion {
	question: string;
	answer: string;
}

export interface FAQProps {
	sectionProps: SectionProps;
	title: string;
	description: string;
	icon: AvailableIcons;
	questions: FAQQuestion[];
}

const FAQQuestionSchema: SchemaObject<FAQQuestion> = {
	type: 'object',
	title: 'Pergunta',
	properties: {
		question: {
			type: 'string',
			title: 'Pergunta',
		},
		answer: {
			type: 'string',
			title: 'Resposta',
			widget: { 'ui:widget': 'draftjs-rich-text' },
		},
	},
	required: ['question', 'answer'],
};

export const FAQ = ({ sectionProps, title, description, icon, questions = [] }: FAQProps) => {
	return (
		<Section {...sectionProps}>
			<div className="bg-secondary-700 w-full">
				<div className="mx-auto w-full max-w-[1222px] px-4 py-[37px] xl:px-0">
					<div className="flex flex-col">
						<div className="flex items-center gap-3">
							<Icon className="text-white" width={33} height={33} id={icon} />
							<h2 className="font-lato text-2xl font-extrabold text-white lg:text-[32px]">{title}</h2>
						</div>
						<span className="font-lato text-base text-white lg:text-lg">{description}</span>
					</div>
				</div>
			</div>

			<div className="mx-auto mb-[56px] w-full max-w-[1134px] px-4 xl:px-0">
				{questions.map(({ question, answer }, index) => (
					<Collapsable
						key={`${question}-${index}`}
						className="hover:peer-open border-neutral-4 mb-px border-b py-5"
						titleNode={
							<div className="flex items-center justify-between">
								<span className="text-neutral-0 font-lato font-bold">{question}</span>
								<Icon
									id="Arrow"
									width={17}
									height={8}
									className="text-neutral-0 rotate-0 transition-all duration-400 ease-in-out group-open:rotate-180"
								/>
							</div>
						}
					>
						<div className="mt-5 flex flex-col text-sm">
							<RichText
								content={answer}
								className="font-lato text-neutral-1 leading-7 [&_img]:max-w-full"
							/>
						</div>
					</Collapsable>
				))}
			</div>
		</Section>
	);
};

export const FAQSchema: SchemaObject<FAQProps> = {
	type: 'object',
	title: 'FAQ - Lojas Torra',
	default: FAQ_MOCK,
	properties: {
		sectionProps: SectionSchema,
		title: {
			type: 'string',
			title: 'Título',
		},
		description: {
			type: 'string',
			title: 'Descrição',
		},
		icon: {
			type: 'string',
			title: 'Ícone',
			enum: [...icons],
		},
		questions: {
			type: 'array',
			title: 'Perguntas',
			items: FAQQuestionSchema,
		},
	},
	required: ['title', 'description', 'icon', 'questions'],
};
