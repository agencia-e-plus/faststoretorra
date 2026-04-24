export interface PaymentMethod {
	image: string;
	alt: string;
}

export const PaymentMethodSchema: SchemaObject<PaymentMethod> = {
	type: 'object',
	title: 'Bandeira',
	required: ['image', 'alt'],
	properties: {
		image: {
			type: 'string',
			title: 'Imagem',
			widget: { 'ui:widget': 'media-gallery' },
		},
		alt: { type: 'string', title: 'Texto alternativo' },
	},
};
