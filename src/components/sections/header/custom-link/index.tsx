import { icons, type AvailableIcons } from '../../../ui/IconTypes';
export { DesktopCustomLinks } from './desktop';
export { MobileCustomLink } from './mobile';

export interface CustomLinkProps {
	url: string;
	icon: AvailableIcons;
	text: string;
	width?: number;
	height?: number;
	/** Dimensões do ícone no menu mobile. Se omitidas, usa o tamanho do site atual. */
	mobileWidth?: number;
	mobileHeight?: number;
	openInNewTab?: boolean;
	showInDesktop?: boolean;
	highlightInMobile?: boolean;
}

export const filterDesktopLinks = (links: CustomLinkProps[] = []) =>
	links.filter((link) => link.showInDesktop !== false);
