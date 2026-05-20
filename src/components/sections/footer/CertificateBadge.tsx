import type { AvailableIcons } from '../../ui/Icon';
import { icons } from '../../ui/IconTypes';

export interface CertificateBadge {
	icon: AvailableIcons;
	width?: string | number;
	height?: string | number;
}

export const CertificateBadgeSchema: SchemaObject<CertificateBadge> = {
	type: 'object',
	title: 'Certificado',
	properties: {
		icon: { type: 'string', title: 'Ícone', enum: icons },
		width: { type: 'string', title: 'Largura (px)' },
		height: { type: 'string', title: 'Altura (px)' },
	},
};
