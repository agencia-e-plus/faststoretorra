import NextImage from 'next/image';
import type { ImageProps } from 'next/image';
import { forwardRef } from 'react';

export type Props = ImageProps;

export const Image = forwardRef<HTMLImageElement, Props>(({ alt = 'Imagem - Lojas Torra', ...props }, ref) => {
	return <NextImage ref={ref} {...props} alt={alt} />;
});

export const ImageSchema: SchemaObject<Props> = {
	type: 'object',
	title: 'Imagem',
	required: ['src', 'alt'],
	properties: {
		src: {
			type: 'string',
			title: 'Imagem',
			widget: {
				'ui:widget': 'media-gallery',
			},
		},
		alt: {
			type: 'string',
			title: 'Texto alternativo',
			description: 'Texto alternativo da imagem',
		},
		width: {
			type: 'number',
			title: 'Largura (opcional)',
			description: 'Largura da imagem',
		},
		height: {
			type: 'number',
			title: 'Altura (opcional)',
			description: 'Altura da imagem',
		},
	},
};
