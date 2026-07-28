import { icons, type AvailableIcons } from '../../../ui/IconTypes';
export { DesktopCustomLinks } from './desktop';
export { MobileCustomLink } from './mobile';

export interface CustomLinkProps {
	url: string;
	icon: AvailableIcons;
	text: string;
	width?: number;
	height?: number;
	openInNewTab?: boolean;
	showInDesktop?: boolean;
	highlightInMobile?: boolean;
}

export const filterDesktopLinks = (links: CustomLinkProps[] = []) =>
	links.filter((link) => link.showInDesktop !== false);

export const CustomLinkSchema: SchemaObject<CustomLinkProps> = {
	type: 'object',
	title: 'Item',
	required: ['url', 'text', 'icon'],
	properties: {
		url: { type: 'string', title: 'URL' },
		text: { type: 'string', title: 'Texto' },
		icon: { type: 'string', title: 'Ícone', enum: icons },
		width: { type: 'number', title: 'Largura' },
		height: { type: 'number', title: 'Altura' },
		openInNewTab: { type: 'boolean', title: 'Abrir em nova aba?' },
		showInDesktop: { type: 'boolean', title: 'Mostrar no desktop?', default: true },
		highlightInMobile: {
			type: 'boolean',
			title: 'Destacar no mobile?',
			description: 'Se marcado, o link aparecerá acima do menu (mobile)',
		},
	},
};
