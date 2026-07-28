import { useId } from 'react';
import { Logo } from '../../ui/Logo';
import { Section, SectionCmsProps, SectionSchema } from '../../ui/Section';
import { Icon } from '../../ui/Icon';
import { AlertCarousel, AlertCarouselProps, AlertCarouselSchema } from './alert-carousel';
import { CustomLinkProps, CustomLinkSchema, DesktopCustomLinks } from './custom-link';
import { MenuProps, MenuSchema } from './menu';
import { DesktopMenu } from './menu/desktop';
import { Searchbar } from './search-bar';
import { User } from './user';
import { useScroll } from '../../../hooks/useScroll';
import { WishlistLink } from './wishlist';
import { Cart } from './cart';
import { MobileMenu } from './menu/mobile';

/** @title Header - Lojas Torra */
export interface HeaderProps {
	sectionProps: SectionCmsProps;
	alertCarousel: AlertCarouselProps;
	/** @title Links do header */
	links: CustomLinkProps[];
	menu: MenuProps;
}

export const Header = (props: HeaderProps) => {
	const { sectionProps, alertCarousel, links, menu } = props;
	const { showMicroHeader } = useScroll();
	const menuToggleId = useId();

	return (
		<Section
			{...sectionProps}
			className="group/header border-primary-500 z-header desktop:h-[190px] sticky top-0"
			data-micro-header={showMicroHeader ? 'true' : undefined}
		>
			<header id="header" className="fixed top-0 w-full bg-white group-data-[micro-header=true]/header:shadow-lg">
				<span className="sr-only" id={`${menuToggleId}-label`}>
					Abrir menu
				</span>
				<input
					type="checkbox"
					id={menuToggleId}
					className="peer hidden"
					aria-labelledby={`${menuToggleId}-label`}
				/>

				{/* Top - Mobile & Desktop */}
				<div className="bg-secondary-700 flex h-fit justify-center overflow-hidden px-4 transition-[max-height] group-data-[micro-header=true]/header:max-h-0 md:max-h-[40px]">
					<div className="container-center flex w-full justify-between">
						<AlertCarousel {...alertCarousel} />
						<DesktopCustomLinks links={links} />
					</div>
				</div>

				{/* Mobile navbar */}
				<div className="desktop:hidden flex h-[136px] w-full flex-col gap-2 bg-white pr-9 pl-5 group-data-[micro-header=true]/header:h-20">
					<div className="flex flex-row items-center justify-between py-[18px]">
						<MobileMenu links={links} menuProps={menu} />

						<div className="hidden w-full px-5 group-data-[micro-header=true]/header:flex">
							<Searchbar />
						</div>

						<div className="absolute left-1/2 -translate-x-1/2 group-data-[micro-header=true]/header:hidden">
							<Logo />
						</div>

						<div className="flex items-center gap-4">
							<div className="flex group-data-[micro-header=true]/header:hidden">
								<WishlistLink />
							</div>
							<Cart />
						</div>
					</div>

					<div className="w-full max-w-full px-5 group-data-[micro-header=true]/header:hidden">
						<Searchbar />
					</div>
				</div>

				{/* Desktop - Logo, Search & buttons */}
				<div className="relative hidden w-full items-center justify-center px-4 py-4 md:flex">
					<div className="container-center flex h-full items-center justify-between gap-5">
						<label
							htmlFor={menuToggleId}
							className="hidden shrink-0 cursor-pointer pr-5 group-data-[micro-header=true]/header:block"
							aria-label="Abrir menu"
						>
							<Icon id="Bars3" width={30} height={21} />
						</label>

						<Logo />

						<Searchbar />

						<div className="flex flex-none items-center justify-end gap-6">
							<WishlistLink />
							<User />
							<Cart />
						</div>
					</div>
				</div>

				{/* Menu - Desktop */}
				<DesktopMenu {...menu} />
			</header>
		</Section>
	);
};

// Unused by the CMS generation pipeline — Header's schema now comes straight
// from HeaderProps' own JSDoc (see src/sections/Header.tsx). Kept for
// reference only; not type-checked against the narrower CMS-facing prop
// types (SectionCmsProps) used above.
export const HeaderSchema: SchemaObject = {
	type: 'object',
	title: 'Header - Lojas Torra',
	properties: {
		sectionProps: SectionSchema,
		alertCarousel: AlertCarouselSchema,
		links: {
			type: 'array',
			title: 'Links do header',
			items: CustomLinkSchema,
		},
		menu: MenuSchema,
	},
};
