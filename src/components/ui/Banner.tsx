import React, { HTMLAttributes } from 'react';
import Link from 'next/link';
import { Image, Props as ImageProps } from './Image';

export interface BannerProps {
	image: ImageProps;
	link: { url: string; openInNewTab?: boolean };
}

export const Banner = ({ image, link, ...props }: BannerProps & HTMLAttributes<HTMLAnchorElement>) => {
	return (
		<Link href={link.url} target={link.openInNewTab ? '_blank' : '_self'} {...props}>
			<Image {...image} />
		</Link>
	);
};
