import type { AvailableIcons } from '../../ui/Icon';
import { icons } from '../../ui/IconTypes';

export interface SocialLink {
	text?: string;
	icon: AvailableIcons;
	iconWidth?: number;
	iconHeight?: number;
	bgColor?: string;
	href?: string;
	external?: boolean;
}

export const SocialLinkSchema: SchemaObject<SocialLink> = {
	type: 'object',
	title: 'Rede social',
	properties: {
		text: { type: 'string', title: 'Nome / aria-label' },
		icon: { type: 'string', title: 'Ícone', enum: icons },
		iconWidth: { type: 'number', title: 'Largura do ícone' },
		iconHeight: { type: 'number', title: 'Altura do ícone' },
		bgColor: { type: 'string', title: 'Cor de fundo (hex, ex.: #206ae5)' },
		href: { type: 'string', title: 'URL' },
		external: { type: 'boolean', title: 'Abrir em nova aba' },
	},
};
