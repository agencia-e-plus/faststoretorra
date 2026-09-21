import { createContext, HTMLAttributes, useContext, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { twMerge } from 'tailwind-merge';

const DrawerPortalContext = createContext(false);

export interface DrawerProps extends HTMLAttributes<HTMLDivElement> {
	uniqueID?: string;
	open?: boolean;
	backdrop?: boolean;
	onClose?: () => void;
	openMode?: 'ltr' | 'rtl';
	asPortal?: boolean;
	portalZLevel?: 'z-drawer' | 'z-drawer-l1' | 'z-drawer-l2' | 'z-drawer-l3';
	/** Classes applied to `.drawer-side` (scroll container). Useful for solid overscroll background on iOS. */
	sideClassName?: string;
}

export function Drawer({
	uniqueID = useId(),
	open = false,
	backdrop = true,
	openMode = 'ltr',
	onClose,
	children,
	className,
	asPortal = true,
	portalZLevel = 'z-drawer',
	sideClassName,
	...props
}: DrawerProps) {
	const inputRef = useRef<HTMLInputElement>(null);
	const insideDrawerPortal = useContext(DrawerPortalContext);
	const [mounted, setMounted] = useState(false);

	useEffect(() => {
		setMounted(true);
	}, []);

	useEffect(() => {
		const handler = (e: KeyboardEvent) => {
			if (onClose && (e.key === 'Escape' || e.keyCode === 27)) {
				onClose();
			}
		};

		addEventListener('keydown', handler);

		return () => {
			removeEventListener('keydown', handler);
		};
	}, [onClose]);

	if (asPortal && insideDrawerPortal && !mounted && !open) {
		return null;
	}

	const component = (
		<div
			data-drawer-open={open ? '' : undefined}
			className={twMerge('drawer', portalZLevel, openMode === 'rtl' ? 'drawer-end' : undefined, className)}
			{...props}
		>
			{/* Estado do drawer via CSS (`.drawer-toggle`). Não é um controle para o usuário — quem
			    abre/fecha são o gatilho externo e o `.drawer-overlay`. Fica fora da árvore de
			    acessibilidade (`aria-hidden` + `tabIndex={-1}`) para não ser anunciado como um
			    checkbox sem rótulo. O `<label htmlFor>` do overlay continua funcionando normalmente. */}
			<input
				id={uniqueID}
				type="checkbox"
				className="drawer-toggle"
				checked={open}
				onChange={(e) => {
					if (!e.currentTarget.checked) {
						onClose?.();
					}
				}}
				ref={inputRef}
				aria-hidden="true"
				tabIndex={-1}
			/>
			<div className={twMerge('drawer-side', sideClassName)}>
				{backdrop && <label htmlFor={uniqueID} aria-label="close sidebar" className="drawer-overlay"></label>}
				{children}
			</div>
		</div>
	);

	// SSR / primeiro paint: markup na árvore. Portal só no cliente (evita document no server).
	if (asPortal && mounted) {
		return createPortal(
			<DrawerPortalContext.Provider value={true}>{component}</DrawerPortalContext.Provider>,
			document.body,
		);
	}

	return component;
}
