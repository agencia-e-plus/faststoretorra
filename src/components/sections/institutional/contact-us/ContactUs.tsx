import { Section, SectionProps } from '../../../ui/Section';
import { ContactUsItem, type ContactUsItemData } from './ContactUsItem';

export interface ContactUsCard {
	label: string;
	items: ContactUsItemData[];
}

export interface ContactUsProps {
	sectionProps: SectionProps;
	title?: string;
	cards: ContactUsCard[];
}

export const ContactUs = ({ sectionProps, cards, title }: ContactUsProps) => {
	return (
		<Section {...sectionProps}>
			<div className="mx-auto w-full max-w-4xl px-5 pb-14 lg:px-0">
				{title && (
					<h2 className="text-neutral-0 border-neutral-4 border-b pt-8 pb-4 text-center text-3xl font-extrabold lg:text-start">
						{title}
					</h2>
				)}
				<div className="mt-6 flex flex-wrap justify-around gap-5 lg:justify-between">
					{cards?.map((card) => (
						<div key={card.label} className="bg-neutral-5 min-h-84 w-full max-w-xs pb-5">
							<h2 className="bg-secondary-700 mb-7 w-full rounded py-4 text-center font-bold text-white">
								{card.label}
							</h2>

							{card.items && <ContactUsItem infos={card.items} />}
						</div>
					))}
				</div>
			</div>
		</Section>
	);
};
