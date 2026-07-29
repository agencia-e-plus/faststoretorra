import React, { HTMLAttributes } from 'react';
import Link from 'next/link';
import { Image, ImageSchema, Props as ImageProps } from './Image';

export interface BannerProps {
	image: ImageProps;
	/** @title Link */
	link: {
		/**
		 * @title URL
		 * @description URL de redirecionamento do banner
		 */
		url: string;
		/**
		 * @title Abrir em nova aba?
		 * @description Se marcado, o banner redireciona para a URL em uma nova aba
		 * @widget checkboxes
		 */
		openInNewTab?: boolean;
	};
}

export const Banner = ({ image, link, ...props }: BannerProps & HTMLAttributes<HTMLAnchorElement>) => {
	return (
		<Link href={link.url} target={link.openInNewTab ? '_blank' : '_self'} {...props}>
			<Image {...image} />
		</Link>
	);
};

export const BannerSchema: SchemaObject<BannerProps> = {
	type: 'object',
	title: 'Banner',
	properties: {
		image: ImageSchema,
		link: {
			type: 'object',
			title: 'Link',
			properties: {
				url: {
					type: 'string',
					title: 'URL',
					description: 'URL de redirecionamento do banner',
				},
				openInNewTab: {
					type: 'boolean',
					title: 'Abrir em nova aba?',
					description: 'Se marcado, o banner redireciona para a URL em uma nova aba',
					widget: {
						'ui:widget': 'checkboxes',
					},
				},
			},
		},
	},
};
