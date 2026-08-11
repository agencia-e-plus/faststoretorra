import Link from 'next/link';
import { Image } from './Image';

import type { Props as ImageProps } from './Image';
import { useGlobalConfig } from '../../hooks/useGlobalConfig';

export interface LogoProps {
	image?: ImageProps;
	goToHome?: boolean;
	onClick?: () => void;
}

export const Logo = (props: LogoProps) => {
	const { logo: globalLogo } = useGlobalConfig();

	const image = props.image ?? globalLogo?.image;
	const goToHome = props.goToHome ?? globalLogo?.goToHome;

	if (!image) return null;

	return (
		<Link
			href={goToHome ? '/' : '#'}
			title={image.alt}
			className="flex items-center justify-center"
			onClick={props.onClick}
		>
			<Image {...image} />
		</Link>
	);
};
