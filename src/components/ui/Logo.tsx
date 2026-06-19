import Link from 'next/link';
import { Image, ImageSchema } from './Image';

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

export const LogoSchema: SchemaObject<LogoProps> = {
	type: 'object',
	title: 'Logo',
	properties: {
		image: ImageSchema,
		goToHome: {
			type: 'boolean',
			title: 'Ir para home ao clicar',
			description: 'Se marcado, o logo redireciona para a home ao ser clicado',
			widget: {
				'ui:widget': 'checkboxes',
			},
		},
	},
};
