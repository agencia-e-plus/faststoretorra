import NextImage from 'next/image';
import type { ImageProps } from 'next/image';
import { forwardRef } from 'react';
import type { ImageWidget } from '../../typings/widgets';

export type Props = ImageProps & {
	fetchPriority?: 'high' | 'low' | 'auto';
};

// Shape actually configurable through the CMS — `Props` above pulls in
// `next/image`'s full (non-CMS) contract, which TS-schema inference would
// otherwise expand wholesale. Sections that want the image field in their CMS
// schema should type it as `ImageCmsProps`, not `Props`.
export interface ImageCmsProps {
	/** @title Imagem */
	src: ImageWidget;
	/**
	 * @title Texto alternativo
	 * @description Texto alternativo da imagem
	 */
	alt: string;
	/**
	 * @title Largura (opcional)
	 * @description Largura da imagem
	 */
	width?: number;
	/**
	 * @title Altura (opcional)
	 * @description Altura da imagem
	 */
	height?: number;
}

export const Image = forwardRef<HTMLImageElement, Props>(
	({ alt = 'Imagem - Lojas Torra', fetchPriority, priority, loading, style, ...props }, ref) => {
		const eager = priority === true || fetchPriority === 'high';

		return (
			<NextImage
				ref={ref}
				{...props}
				alt={alt}
				loading={loading ?? (eager ? 'eager' : undefined)}
				style={{ height: 'auto', ...style }}
			/>
		);
	},
);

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
