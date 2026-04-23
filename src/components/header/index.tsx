import { Logo, LogoProps as LogoProps, LogoSchema } from '../ui/Logo';
import { Section, SectionProps, SectionSchema } from '../ui/Section';
import { AlertCarousel, AlertCarouselProps, AlertCarouselSchema } from './alert-carousel';
import { CustomLinkProps, CustomLinkSchema, DesktopCustomLinks } from './custom-link';
import { MenuProps, MenuSchema } from './menu';
import { DesktopMenu } from './menu/desktop';
import { Searchbar } from './search-bar';
import { User } from './user';
import { useScroll } from '../../hooks/useScroll';
import { WishlistLink } from './wishlist';
import { Cart } from './cart';
import { MobileMenu } from './menu/mobile';

import { MENU_MOCK } from './menu/menu.mock'; // TODO: Remover mock

export interface Props {
	sectionProps: SectionProps;
	logo: LogoProps;
	alertCarousel: AlertCarouselProps;
	links: CustomLinkProps[];
	menu?: MenuProps;
}

export const Header = ({ logo, sectionProps, alertCarousel, links, menu }: Props) => {
	const { showMicroHeader } = useScroll();

	return (
		<Section
			{...sectionProps}
			className="group/header border-primary-500 z-header sticky top-0"
			data-micro-header={showMicroHeader ? '' : undefined}
		>
			<header id="header" className="w-full bg-white">
				{/* Top - Mobile & Desktop */}
				<div className="bg-secondary-700 flex h-10 justify-center px-4 py-1">
					<div className="container-center flex w-full justify-between">
						{/* Alerts */}
						<AlertCarousel {...alertCarousel} />

						<DesktopCustomLinks links={links} />
					</div>
				</div>

				{/* Middle bar */}
				<div className="flex w-full items-center justify-center px-4 py-4">
					<div className="container-center h-full">
						{/* Mobile - Menu, Logo & buttons */}
						<div className="grid grid-cols-3 items-center md:hidden">
							{/* Menu */}
							<MobileMenu links={links} menuProps={{ ...menu, items: MENU_MOCK }} />

							{/* Logo */}
							{/* TODO: Remover prop 'logo' */}
							<Logo {...logo} />

							{/* Buttons */}
							<div className="flex flex-none items-center justify-end gap-4">
								<WishlistLink />
								<Cart />
							</div>
						</div>

						{/* Desktop - Logo, Search & buttons */}
						<div className="hidden items-center justify-between gap-5 md:flex">
							{/* Logo */}
							<Logo {...logo} />

							{/* Search */}
							<Searchbar />

							{/* Buttons */}
							<div className="flex flex-none items-center justify-end gap-6">
								<WishlistLink />
								<User />
								<Cart />
							</div>
						</div>
					</div>
				</div>

				{/* Search - Mobile */}
				<div className="desktop:hidden w-full max-w-full px-4 py-2 group-data-micro-header/header:hidden">
					<Searchbar />
				</div>

				{/* Menu - Desktop */}
				{/* TODO use prop 'menu' from CMS */}
				<DesktopMenu {...menu} items={MENU_MOCK} />
			</header>
		</Section>
	);
};

export const HeaderSchema: SchemaObject<Props> = {
	type: 'object',
	title: 'Header',
	properties: {
		sectionProps: SectionSchema,
		logo: LogoSchema,
		alertCarousel: AlertCarouselSchema,
		links: {
			type: 'array',
			title: 'Links do header',
			items: CustomLinkSchema,
		},
		menu: MenuSchema,
	},
};
