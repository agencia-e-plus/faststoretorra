import { RichText } from '../../ui/RichText';
import { Section, SectionProps } from '../../ui/Section';

export interface ParagraphProps {
	sectionProps: SectionProps;
	title?: string;
	section: string;
}

/** Placeholder legado Deco/hCMS (`.` / `<p>.</p>`) — não deve aparecer na página. */
function isPlaceholderContent(content: string | undefined): boolean {
	if (!content) return true;
	const text = content
		.replace(/<[^>]*>/g, '')
		.replace(/&nbsp;/gi, ' ')
		.trim();
	return text === '' || text === '.';
}

export const Paragraph = ({ sectionProps, title, section }: ParagraphProps) => {
	if (!title && isPlaceholderContent(section)) return null;

	return (
		<Section {...sectionProps}>
			<div id="content" className="font-lato mx-auto w-full max-w-[1220px] px-5 pb-12 lg:px-0">
				{title && <h1 className="text-neutral-0 pt-8 pb-4 text-center text-[32px] font-extrabold">{title}</h1>}
				{title && <div className="border-neutral-4 mx-auto mb-8 w-full border-b lg:w-[861px]" />}
				{!isPlaceholderContent(section) ? (
					<RichText
						content={section}
						className="[&_.btn]:min-w-0 [&_.btn]:shrink [&_img]:h-auto [&_img]:max-w-full [&_p:empty]:h-6"
					/>
				) : null}
			</div>
		</Section>
	);
};
