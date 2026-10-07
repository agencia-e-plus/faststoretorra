import { useEffect, useRef, useState } from 'react';
import { ItemProps, MenuProps } from '../..';
import { Drawer } from '../../../../../ui/Drawer';
import { Icon } from '../../../../../ui/Icon';
import { useUI } from '../../../../../../hooks/useUI';
import { Logo } from '../../../../../ui/Logo';
import { WishlistLink } from '../../../wishlist';
import { CartButton } from '../../../cart/CartButton';
import Collapsable from '../../../../../ui/Collapsable';
import { Button } from '../../../../../ui/Button';

export const NavItems = ({ items = [], gaEvent }: MenuProps) => {
	return (
		<div className="font-lato text-neutral-0 text-sm">
			{items.map((item, index) => {
				if (!item) return null;

				return <NavItem key={index} {...item} />;
			})}
		</div>
	);
};

export const NavItem = ({ label, children: rawChildren }: ItemProps) => {
	const children = rawChildren ?? [];
	const { text, url, highlightType } = label ?? {};

	const { menuVisible } = useUI();
	const [open, setOpen] = useState(false);

	useEffect(() => {
		if (!menuVisible) setOpen(false);
	}, [menuVisible]);

	return (
		<div>
			<a
				href={url}
				data-highlight-type={highlightType}
				className={`border-neutral-5 data-[highlight-type=outlet]:text-primary-700 flex w-full items-center justify-between border-b py-4 pr-6 pl-5 data-[highlight-type=new]:font-bold data-[highlight-type=outlet]:font-bold ${
					children.length === 0 ? 'text-sm font-bold' : ''
				}`}
				onClick={(event) => {
					event.preventDefault();
					if (children.length === 0) {
						globalThis.location.href = url ?? '';
						return;
					}
					setOpen(true);
				}}
			>
				<span className={children.length === 0 ? undefined : 'text-neutral-0 font-lato text-sm'}>{text}</span>
				{children.length > 0 && <Icon id="ArrowRight" width={8} height={17} className="text-primary-700" />}
			</a>

			<Drawer
				asPortal
				backdrop={false}
				portalZLevel="z-drawer-l1"
				open={open}
				onClose={() => setOpen(false)}
				sideClassName="!bg-white"
			>
				<div className="h-full min-h-dvh w-full bg-white">
					<div className="grid grid-cols-3 items-center bg-white py-[18px] pr-9 pl-4 md:hidden">
						{/* Menu */}
						<Button
							className="btn btn-circle btn-sm btn-ghost"
							aria-label="Abrir menu"
							onClick={() => {
								setOpen(false);
							}}
						>
							<Icon id={'XMark'} height={23} width={23} strokeWidth={0.01} />
						</Button>

						{/* Logo */}
						<Logo />

						{/* Buttons */}
						<div className="flex items-center justify-end gap-4">
							<WishlistLink />
							<CartButton />
						</div>
					</div>

					<div className="font-lato flex min-h-full w-full flex-col bg-white text-sm">
						<a
							href={url}
							className="text-neutral-0 border-neutral-5 w-full border-b bg-white px-5 py-4 text-lg font-bold"
						>
							{text}
						</a>

						{/* Primeira seção de itens / Filhos dos filhos sem label */}
						{children
							.flatMap((child) => {
								if (!child || child.label?.text) return [];

								return child.children ?? [];
							})
							.map((item, index) => {
								const { url, text } = item?.label ?? {};

								if (!url || !text) return null;

								return (
									<a
										key={url ?? `nav-flat-${index}`}
										href={url}
										className="border-neutral-5 w-full border-b bg-white px-5 py-4"
									>
										{text}
									</a>
								);
							})}

						{/* Segunda seção de itens / Itens com label */}
						{children
							.filter((child) => child?.label?.text)
							.map((child, index) => {
								const { children: nestedChildren, label } = child;
								const { text, url } = label ?? {};
								const nestedItems = (nestedChildren ?? []).filter(Boolean);

								return (
									<Collapsable
										key={url ?? text ?? `nav-collapsable-${index}`}
										className="font-lato w-full bg-white text-sm"
										titleNode={
											<div className="border-neutral-5 flex items-center justify-between border-b py-4 pr-6 pl-5 font-bold">
												{nestedItems.length > 0 ? (
													<>
														<span>{text}</span>
														<Icon
															id="Arrow"
															width={17}
															height={8}
															className="rotate-0 transition-all duration-400 ease-in-out group-open:rotate-180"
														/>
													</>
												) : (
													<>
														<a href={url} className="w-ful">
															{text}
														</a>
													</>
												)}
											</div>
										}
									>
										<div className="mt-5 flex flex-col">
											{nestedItems.map((navItem, childIndex) => (
												<a
													key={
														navItem.label?.url ??
														navItem.label?.text ??
														`nav-child-${childIndex}`
													}
													href={navItem.label?.url}
													className="menu-item"
												>
													{navItem.label?.text}
												</a>
											))}
										</div>
									</Collapsable>
								);
							})}
					</div>
				</div>
			</Drawer>
		</div>
	);
};
