import { MenuProps } from '../..';
import { useUI } from '../../../../../../hooks/useUI';
import { Drawer } from '../../../../../ui/Drawer';
import { Icon } from '../../../../../ui/Icon';
import { Logo, LogoProps } from '../../../../../ui/Logo';
import { CartButton } from '../../../cart/CartButton';
import { CustomLinkProps } from '../../../custom-link';
import { MobileCustomLinks } from '../../../custom-link/mobile';
import { User } from '../../../user';
import { WishlistLink } from '../../../wishlist';
import { MenuButton } from '../MenuButton';
import { NavItems } from './NavItems';

export interface Props {
	navItemsProps: MenuProps;
	links?: CustomLinkProps[];
}

export const MenuBody = ({ navItemsProps, links = [] }: Props) => {
	const { items, gaEvent } = navItemsProps;
	const { menuVisible, setMenuVisible } = useUI();

	const dismiss = () => {
		setMenuVisible(false);
	};

	return (
		<Drawer open={menuVisible} onClose={dismiss} sideClassName="!bg-white">
			<div className={`flex h-dvh min-h-full w-full flex-col overflow-auto bg-white`}>
				{/* Mobile menu header */}
				<div className="grid grid-cols-3 items-center py-[18px] pr-9 pl-4 md:hidden">
					{/* Menu */}
					<MenuButton />

					{/* Logo */}
					<Logo onClick={dismiss} />

					{/* Buttons */}
					<div className="flex items-center justify-end gap-4">
						<WishlistLink />
						<CartButton />
					</div>
				</div>

				<div className="bg-primary-700 flex w-full items-center gap-2 border-b border-white px-[17px] py-[15px]">
					<User isWhite />
				</div>

				<MobileCustomLinks links={links} highlighted />

				{/* Menu / navbar */}
				<NavItems items={items} gaEvent={gaEvent} />

				{/* Bottom links */}
				<MobileCustomLinks links={links} />
			</div>
		</Drawer>
	);
};
