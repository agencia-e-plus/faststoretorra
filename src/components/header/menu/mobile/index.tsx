import { MenuProps } from '..';
import { LogoProps } from '../../../ui/Logo';
import { CustomLinkProps } from '../../custom-link';
import { MenuBody } from './body';
import { MenuButton } from './MenuButton';

export interface MobileMenuProps {
	logo: LogoProps;
	menuProps: MenuProps;
	links: CustomLinkProps[];
}

export const MobileMenu = ({ logo, menuProps, links }: MobileMenuProps) => {
	console.log('[MOBILE MENU]', menuProps);

	return (
		<div>
			<MenuButton />
			<MenuBody logo={logo} navItemsProps={menuProps} links={links} />
		</div>
	);
};
