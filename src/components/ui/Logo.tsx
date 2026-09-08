import Link from 'next/link';
import { Image } from './Image';

import type { Props as ImageProps } from './Image';
import { useGlobalConfig } from '../../hooks/useGlobalConfig';

export interface LogoConfig {
	image?: ImageProps;
	goToHome?: boolean;
}

export interface LogoProps extends LogoConfig {
	onClick?: () => void;
	globalConfig?: LogoConfig;
}

export const Logo = (props: LogoProps) => {
	const { logo: globalLogo } = useGlobalConfig();
	const configuredLogo = props.globalConfig ?? globalLogo;

	const image = props.image ?? configuredLogo?.image;
	const goToHome = props.goToHome ?? configuredLogo?.goToHome;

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
