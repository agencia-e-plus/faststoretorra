import { FooterLinkSchema, type FooterLink } from './FooterLink';

export interface CardBlock {
	links: FooterLink[];
	benefits: string;
}

export const CardBlockSchema: SchemaObject<CardBlock> = {
	type: 'object',
	title: 'Cartão Torra',
	properties: {
		links: {
			type: 'array',
			title: 'Links',
			items: FooterLinkSchema,
		},
		benefits: {
			type: 'string',
			title: 'Benefícios (rich text)',
			widget: { 'ui:widget': 'draftjs-rich-text' },
		},
	},
};
