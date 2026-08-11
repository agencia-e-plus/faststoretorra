import { RichText } from '../../ui/RichText';
import { Section, SectionProps } from '../../ui/Section';

export interface ContainerProps {
	sectionProps: SectionProps;
	section: string;
}

export const Container = ({ sectionProps, section }: ContainerProps) => {
	return (
		<Section {...sectionProps}>
			<RichText content={section} className="w-full" />
		</Section>
	);
};
