import { icons, type AvailableIcons } from '../../../ui/IconTypes';
export { DesktopCustomLinks } from './desktop';
export { MobileCustomLink } from './mobile';

/** @title Item */
export interface CustomLinkProps {
	/** @title URL */
	url: string;
	/** @title Ícone */
	icon: AvailableIcons;
	/** @title Texto */
	text: string;
	/** @title Largura */
	width?: number;
	/** @title Altura */
	height?: number;
	/** @title Abrir em nova aba? */
	openInNewTab?: boolean;
	/**
	 * @title Mostrar no desktop?
	 * @default true
	 */
	showInDesktop?: boolean;
	/**
	 * @title Destacar no mobile?
	 * @description Se marcado, o link aparecerá acima do menu (mobile)
	 */
	highlightInMobile?: boolean;
}

export const filterDesktopLinks = (links: CustomLinkProps[] = []) =>
	links.filter((link) => link.showInDesktop !== false);

// Unused by the CMS generation pipeline — CustomLinkProps' own JSDoc drives
// the schema now. Kept for reference only.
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
