import Link from 'next/link';
import { Image, ImageSchema } from './Image';

import type { Props as ImageProps } from './Image';
import { useGlobalConfig } from '../../hooks/useGlobalConfig';

export interface LogoProps {
	image?: ImageProps;
	goToHome?: boolean;
}

export const Logo = (logoProps: LogoProps) => {
	const { logo: globalLogo } = useGlobalConfig();

	const image = logoProps.image ?? globalLogo.image;
	const goToHome = logoProps.goToHome ?? globalLogo.goToHome;

	if (!image) return null;

	return (
		<Link href={goToHome ? '/' : '#'} title={image.alt} className="flex items-center justify-center">
			<Image {...image} />
		</Link>
	);
};

export const LogoSchema: SchemaObject<LogoProps> = {
	type: 'object',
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
