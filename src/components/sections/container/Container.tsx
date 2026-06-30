import { RichText } from '../../ui/RichText';
import { Section, SectionProps, SectionSchema } from '../../ui/Section';

export interface ContainerProps {
	sectionProps: SectionProps;
	title?: string;
	section: string;
}

export const Container = ({ sectionProps, title, section }: ContainerProps) => {
	return (
		<Section {...sectionProps}>
			<RichText content={section} className="w-full" />
		</Section>
	);
};

export const ContainerSchema: SchemaObject<ContainerProps> = {
	type: 'object',
	title: 'Container - Lojas Torra',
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
