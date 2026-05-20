export interface FooterLink {
	label: string;
	url: string;
}

export const FooterLinkSchema: SchemaObject<FooterLink> = {
	type: 'object',
	title: 'Link',
	required: ['label', 'url'],
	properties: {
		label: { type: 'string', title: 'Texto' },
		url: { type: 'string', title: 'URL' },
	},
};
