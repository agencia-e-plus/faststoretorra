import { useId } from 'react';
import { Logo } from '../../ui/Logo';
import { Section, SectionProps } from '../../ui/Section';
import { Icon } from '../../ui/Icon';
import { AlertCarousel, AlertCarouselProps } from './alert-carousel';
import { CustomLinkProps, DesktopCustomLinks } from './custom-link';
import { MenuProps } from './menu';
import { DesktopMenu } from './menu/desktop';
import { Searchbar } from './search-bar';
import { User } from './user';
import { useScroll } from '../../../hooks/useScroll';
import { WishlistLink } from './wishlist';
import { Cart, CartDrawer } from './cart';
import { MobileMenu } from './menu/mobile';

export interface HeaderProps {
	sectionProps: SectionProps;
	alertCarousel: AlertCarouselProps;
	links: CustomLinkProps[];
	menu: MenuProps;
	skipLazyLoadingSection?: boolean;
	/** Autocomplete via Algolia (busca textual). Requer NEXT_PUBLIC_ALGOLIA_* em vtex.env. */
	useAlgoliaAutocomplete?: boolean;
}

export const Header = (props: HeaderProps) => {
	const { sectionProps, alertCarousel, links, menu, useAlgoliaAutocomplete = false } = props;
	const { showMicroHeader } = useScroll();
	const menuToggleId = useId();

	return (
		<Section
			{...sectionProps}
			className="group/header border-primary-500 z-header"
			data-micro-header={showMicroHeader ? 'true' : undefined}
		>
			{/* CSS no HTML do header: o bundle Tailwind chega tarde e o spacer/hero colapsavam no 1º frame. */}
			<style
				dangerouslySetInnerHTML={{
					__html: `
[data-header-spacer]{display:block;height:168px}
@media (min-width:768px){[data-header-spacer]{height:248px}}
@media (min-width:1220px){[data-header-spacer]{height:182px}}
[data-section]{margin-top:var(--section-mt-mobile,0px);margin-bottom:var(--section-mb-mobile,0px)}
@media (min-width:1220px){[data-section]{margin-top:var(--section-mt-desktop,0px);margin-bottom:var(--section-mb-desktop,0px)}}
`.trim(),
				}}
			/>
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
				<div className="bg-secondary-700 flex h-8 justify-center overflow-hidden px-4 transition-[max-height] group-data-[micro-header=true]/header:max-h-0 md:h-10">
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
							<Searchbar useAlgoliaAutocomplete={useAlgoliaAutocomplete} />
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
						<Searchbar useAlgoliaAutocomplete={useAlgoliaAutocomplete} />
					</div>
				</div>

				{/* Desktop - Logo, Search & buttons */}
				<div className="relative hidden h-[72px] w-full items-center justify-center px-4 md:flex">
					<div className="container-center flex h-full items-center justify-between gap-5">
						<label
							htmlFor={menuToggleId}
							className="hidden shrink-0 cursor-pointer pr-5 group-data-[micro-header=true]/header:block"
							aria-label="Abrir menu"
						>
							<Icon id="Bars3" width={30} height={21} />
						</label>

						<Logo />

						<Searchbar useAlgoliaAutocomplete={useAlgoliaAutocomplete} />

						<div className="flex flex-none items-center justify-end gap-6">
							<WishlistLink />
							<User />
							<Cart />
						</div>
					</div>
				</div>

				{/* Menu - Desktop */}
				<DesktopMenu {...menu} />

				{/* Uma única instância do drawer — Cart no mobile e no desktop só monta o botão */}
				<CartDrawer />
			</header>

			{/* Altura reservada no CSS (tailwind.css) para o primeiro paint — sem medição no cliente. */}
			<div aria-hidden="true" data-header-spacer="" />
		</Section>
	);
};
