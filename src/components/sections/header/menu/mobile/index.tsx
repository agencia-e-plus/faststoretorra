import { MenuProps } from '..';
import { LogoProps } from '../../../../ui/Logo';
import { CustomLinkProps } from '../../custom-link';
import { MenuBody } from './body';
import { MenuButton } from './MenuButton';

export interface MobileMenuProps {
	menuProps: MenuProps;
	links: CustomLinkProps[];
}

export const MobileMenu = ({ menuProps, links }: MobileMenuProps) => {
	return (
		<div>
			<MenuButton />
			<MenuBody navItemsProps={menuProps} links={links} />
		</div>
	);
};
