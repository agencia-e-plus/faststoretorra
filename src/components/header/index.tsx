import { Logo, Props as LogoProps } from '../ui/Logo';
import { Section, SectionProps } from '../ui/Section';
import { AlertCarousel, AlertCarouselProps } from './alert-carousel';
import { TopLinkProps, TopLinkSchema } from './top-links';
import { DesktopLinks } from './top-links/desktop';
import { MenuProps, MenuSchema } from './menu';
import { DesktopMenu } from './menu/desktop';
import { Searchbar } from './search-bar';
import { User } from './user';
import { useScroll } from '../../hooks/useScroll';
import { WishlistButton } from './wishlist';

import { MENU_MOCK } from './menu/menu.mock'; // TODO: Remover mock
import { Cart } from './cart';

export interface Props {
	sectionProps: SectionProps;
	logo: LogoProps;
	alertCarousel: AlertCarouselProps;
	links: TopLinkProps[];
	menu: MenuProps;
}

export const Header: SchemaDrivenComponent<Props> = ({ logo, sectionProps, alertCarousel, links, menu }) => {
	const { showMicroHeader } = useScroll();

	return (
		<Section
			{...sectionProps}
			className="border-primary-500 sticky top-0 z-header data-micro-header:border"
			data-micro-header={showMicroHeader ? '' : undefined}
		>
			<header id="header" className="w-full bg-white">
				{/* Top - Mobile & Desktop */}
				<div className="bg-secondary-700 flex h-10 justify-center px-4 py-1">
					<div className="container-center flex w-full justify-between">
						{/* Alerts */}
						<AlertCarousel {...alertCarousel} />

						<DesktopLinks links={links} />
					</div>
				</div>

				{/* Middle bar */}
				<div className="flex w-full items-center justify-center px-4 py-4">
					<div className="container-center h-full">
						{/* Mobile - Menu, Logo & buttons */}
						<div className="flex items-center justify-between md:hidden">
							<Logo {...logo} />
						</div>

						{/* Desktop - Logo, Search & buttons */}
						<div className="hidden items-center justify-between gap-5 md:flex">
							{/* Logo */}
							<Logo {...logo} />

							{/* Search */}
							<Searchbar />

							{/* Buttons */}
							<div className="flex flex-none items-center justify-end gap-6">
								<WishlistButton />
								<User />
								<Cart />
							</div>
						</div>
					</div>
				</div>

				{/* Search - Mobile */}

				{/* Menu - Desktop */}
				{/* TODO use prop 'menu' from CMS */}
				<DesktopMenu items={MENU_MOCK} />
			</header>
		</Section>
	);
};

Header.schema = {
	type: 'object',
	title: 'Header',
	properties: {
		sectionProps: Section.schema,
		logo: Logo.schema,
		alertCarousel: AlertCarousel.schema,
		links: {
			type: 'array',
			title: 'Links do header',
			items: TopLinkSchema,
		},
		menu: MenuSchema,
	},
};
