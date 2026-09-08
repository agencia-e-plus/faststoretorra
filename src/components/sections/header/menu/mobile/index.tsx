'use client';

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { MenuProps } from '..';
import { CustomLinkProps } from '../../custom-link';
import { MenuButton } from './MenuButton';
import { useUI } from '../../../../../hooks/useUI';

const MenuBody = dynamic(() => import('./body').then((module) => module.MenuBody), {
	ssr: false,
});

export interface MobileMenuProps {
	menuProps: MenuProps;
	links: CustomLinkProps[];
}

export const MobileMenu = ({ menuProps, links }: MobileMenuProps) => {
	const menuVisible = useUI((state) => state.menuVisible);
	const [menuHasOpened, setMenuHasOpened] = useState(false);

	useEffect(() => {
		if (menuVisible) setMenuHasOpened(true);
	}, [menuVisible]);

	return (
		<div>
			<MenuButton />
			{menuHasOpened && <MenuBody navItemsProps={menuProps} links={links} />}
		</div>
	);
};
