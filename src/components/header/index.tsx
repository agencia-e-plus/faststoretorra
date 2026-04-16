import { Logo, Props as LogoProps } from '../ui/Logo';
import { Section, SectionProps } from '../ui/Section';
import { AlertCarousel, AlertCarouselProps } from './alert-carousel';
import { TopLinkProps, TopLinkSchema } from './top-links';
import { DesktopLinks } from './top-links/desktop';
import { MenuProps, MenuSchema } from './menu';
import { DesktopMenu } from './menu/desktop';
import { MENU_MOCK } from './menu/menu.mock';
import { Searchbar } from './search-bar';
import { Icon } from '../ui/Icon';
import { User } from './user';
import { useScroll } from '../../hooks/useScroll';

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
			className="border-primary-500 sticky top-0 z-50 data-micro-header:border"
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
				{/* TODO: Encapsular em um componente */}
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
								<div className="dropdown dropdown-center dropdown-hover group">
									<a className="flex px-0 font-normal" href="/wishlist">
										<span className="sr-only">ver produtos favoritos</span>
										<Icon
											id="Wishlist"
											width={18}
											height={18}
											className="text-neutral-0 transition-opacity group-hover:hidden"
										/>
										<Icon
											id="WishlistFill"
											width={18}
											height={18}
											className="text-primary-700 hidden transition-opacity group-hover:block"
										/>
									</a>
									<ul className="dropdown-content bg-primary-700 font-lato top-7 right-1/2 hidden translate-x-1/2 rounded-lg px-[11px] py-1 text-center text-xs text-white shadow-lg group-hover:block">
										<div
											style={{
												position: 'absolute',
												top: '-10px',
												right: '50%',
												transform: 'translateX(50%)',
												width: '0',
												height: '0',
												borderLeft: '10px solid transparent',
												borderRight: '10px solid transparent',
												borderBottom: '10px solid #FF5101',
											}}
										/>
										<li>
											<span>Favoritos</span>
										</li>
									</ul>
								</div>
								<User />
								{/* <CartButtonVTEX /> */}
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
