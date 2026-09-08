import { useEffect, useId, useRef, useState } from 'react';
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
import type { LogoProps } from '../../ui/Logo';

export interface HeaderProps {
	sectionProps: SectionProps;
	alertCarousel: AlertCarouselProps;
	links: CustomLinkProps[];
	menu: MenuProps;
	skipLazyLoadingSection?: boolean;
	/** Autocomplete via Algolia (busca textual). Requer NEXT_PUBLIC_ALGOLIA_* em vtex.env. */
	useAlgoliaAutocomplete?: boolean;
	globalConfig?: Pick<LogoProps, 'image' | 'goToHome'>;
}

export const Header = (props: HeaderProps) => {
	const { sectionProps, alertCarousel, links, menu, useAlgoliaAutocomplete = false, globalConfig } = props;
	const { showMicroHeader } = useScroll();
	const menuToggleId = useId();
	const headerRef = useRef<HTMLElement>(null);
	/**
	 * O header é `fixed`, então não ocupa espaço no fluxo. O espaçador abaixo reserva
	 * a altura do header (medida no estado normal, sem micro header) para que a primeira
	 * section da página não fique escondida atrás dele.
	 */
	const [headerHeight, setHeaderHeight] = useState<number>();

	useEffect(() => {
		const element = headerRef.current;

		if (!element) return;

		const syncHeight = () => {
			/**
			 * Com o micro header ativo o header encolhe: a altura medida não serve para o
			 * espaçador. Mantemos a última altura medida no estado normal, para que o
			 * conteúdo da página não suba/desça ao rolar.
			 *
			 * O guard lê o `data-micro-header` do DOM (e não o state via closure) porque o
			 * callback do ResizeObserver dispara durante a transição de `max-height`, antes
			 * do React recriar o efeito — com o valor do closure ele escreveria a altura do
			 * micro header no espaçador (salto de layout / CLS na home).
			 */
			if (element.closest('[data-micro-header="true"]')) return;

			const height = element.getBoundingClientRect().height;
			setHeaderHeight((prev) => (prev === height ? prev : height));
		};

		syncHeight();

		const observer = new ResizeObserver(syncHeight);
		observer.observe(element);

		return () => observer.disconnect();
	}, [showMicroHeader]);

	return (
		<Section
			{...sectionProps}
			className="group/header border-primary-500 z-header"
			data-micro-header={showMicroHeader ? 'true' : undefined}
		>
			<header
				ref={headerRef}
				id="header"
				className="fixed top-0 w-full bg-white group-data-[micro-header=true]/header:shadow-lg"
			>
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
				<div className="bg-secondary-700 flex h-fit justify-center overflow-hidden px-4 transition-all group-data-[micro-header=true]/header:max-h-0 md:max-h-10">
					<div className="flex w-full max-w-7xl justify-between">
						<AlertCarousel {...alertCarousel} />
						<DesktopCustomLinks links={links} />
					</div>
				</div>

				{/* Mobile navbar */}
				<div className="desktop:hidden flex h-36 w-full flex-col gap-2 bg-white pr-9 pl-5 group-data-[micro-header=true]/header:h-20">
					<div className="flex flex-row items-center justify-between py-5">
						<MobileMenu links={links} menuProps={menu} />

						<div className="hidden w-full px-5 group-data-[micro-header=true]/header:flex">
							<Searchbar useAlgoliaAutocomplete={useAlgoliaAutocomplete} />
						</div>

						<div className="absolute left-1/2 -translate-x-1/2 group-data-[micro-header=true]/header:hidden">
							<Logo globalConfig={globalConfig} />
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
				<div className="desktop:flex relative hidden w-full items-center justify-center px-4 py-4">
					<div className="flex h-full w-full max-w-7xl items-center justify-between gap-5">
						<label
							htmlFor={menuToggleId}
							className="hidden shrink-0 cursor-pointer pr-5 group-data-[micro-header=true]/header:block"
							aria-label="Abrir menu"
						>
							<Icon id="Bars3" width={30} height={21} />
						</label>

						<Logo globalConfig={globalConfig} />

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

			{/* Espaçador: reserva a altura do header fixo */}
			<div
				aria-hidden="true"
				data-header-spacer=""
				className="md:max-desktop:h-60 desktop:h-44 h-44"
				style={headerHeight ? { height: headerHeight } : undefined}
			/>
		</Section>
	);
};
