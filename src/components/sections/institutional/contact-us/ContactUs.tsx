import { Section, SectionProps, SectionSchema } from '../../../ui/Section';
import { ContactUsItem, ContactUsItemSchema, type ContactUsItemData } from './ContactUsItem';
import { CONTACT_US_MOCK } from './contact-us.mock';

export interface ContactUsCard {
	label: string;
	items: ContactUsItemData[];
}

export interface ContactUsProps {
	sectionProps: SectionProps;
	title?: string;
	cards: ContactUsCard[];
}

const ContactUsCardSchema: SchemaObject<ContactUsCard> = {
	type: 'object',
	title: 'Card',
	properties: {
		label: { type: 'string', title: 'Título' },
		items: {
			type: 'array',
			title: 'Itens',
			items: ContactUsItemSchema,
		},
	},
	required: ['label', 'items'],
};

export const ContactUs = ({ sectionProps, cards, title }: ContactUsProps) => {
	return (
		<Section {...sectionProps}>
			<div className="mx-auto w-full max-w-[903px] px-5 pb-[56px] lg:px-0">
				{title && (
					<h2 className="text-neutral-0 border-neutral-4 border-b pt-8 pb-4 text-center text-[32px] font-extrabold lg:text-start">
						{title}
					</h2>
				)}
				<div className="mt-[26px] flex flex-wrap justify-around gap-5 lg:justify-between">
					{cards?.map((card) => (
						<div key={card.label} className="bg-neutral-5 min-h-[336px] w-full max-w-[285px] pb-5">
							<h2 className="bg-secondary-700 mb-[29px] w-full rounded-[3px] py-[15px] text-center font-bold text-white">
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

export const ContactUsSchema: SchemaObject<ContactUsProps> = {
	type: 'object',
	title: 'Contact Us - Lojas Torra',
	default: CONTACT_US_MOCK,
	properties: {
		sectionProps: SectionSchema,
		title: { type: 'string', title: 'Título' },
		cards: {
			type: 'array',
			title: 'Cards',
			items: ContactUsCardSchema,
		},
	},
	required: ['cards'],
};
