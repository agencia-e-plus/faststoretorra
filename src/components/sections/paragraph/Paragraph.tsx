import { RichText } from '../../ui/RichText';
import { Section, SectionProps, SectionSchema } from '../../ui/Section';

export interface ParagraphProps {
	sectionProps: SectionProps;
	title?: string;
	section: string;
}

export const Paragraph = ({ sectionProps, title, section }: ParagraphProps) => {
	return (
		<Section {...sectionProps}>
			<div id="content" className="font-lato mx-auto w-full max-w-[1220px] px-5 pb-12 lg:px-0">
				{title && <h1 className="text-neutral-0 pt-8 pb-4 text-center text-[32px] font-extrabold">{title}</h1>}
				<div className="border-neutral-4 mx-auto mb-8 w-full border-b lg:w-[861px]" />
				<RichText content={section} className="[&_p:empty]:mt-2 [&_p:empty]:mb-2" />
			</div>
		</Section>
	);
};

export const ParagraphSchema: SchemaObject<ParagraphProps> = {
	type: 'object',
	title: 'Paragraph - Lojas Torra',
	default: {
		sectionProps: {
			className: 'bg-neutral-0',
		},
		title: 'Lorem ipsum dolor sit amet',
		section:
			'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.',
	},
	properties: {
		sectionProps: SectionSchema,
		title: {
			type: 'string',
			title: 'Título',
		},
		section: {
			type: 'string',
			title: 'Texto',
			widget: { 'ui:widget': 'draftjs-rich-text' },
		},
	},
	required: ['section'],
};
