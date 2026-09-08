import { HTMLAttributes, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { twMerge } from 'tailwind-merge';

type DrawerEntry = {
	id: string;
	pane: HTMLDivElement | null;
	close: () => void;
	previousActiveElement: HTMLElement | null;
};

const drawerStack: DrawerEntry[] = [];
const focusableSelector =
	'a[href], area[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const focusableElements = (pane: HTMLDivElement) =>
	Array.from(pane.querySelectorAll<HTMLElement>(focusableSelector)).filter(
		(element) => !element.hasAttribute('aria-hidden') && element.getClientRects().length > 0,
	);

const handleDrawerKeydown = (event: KeyboardEvent) => {
	const activeDrawer = drawerStack[drawerStack.length - 1];
	if (!activeDrawer?.pane) return;

	if (event.key === 'Escape' || event.keyCode === 27) {
		event.preventDefault();
		activeDrawer.close();
		return;
	}

	if (event.key !== 'Tab') return;

	const elements = focusableElements(activeDrawer.pane);
	if (elements.length === 0) {
		event.preventDefault();
		activeDrawer.pane.focus();
		return;
	}

	const first = elements[0];
	const last = elements[elements.length - 1];
	const activeElement = document.activeElement;

	if (event.shiftKey && (activeElement === first || !activeDrawer.pane.contains(activeElement))) {
		event.preventDefault();
		last.focus();
	} else if (!event.shiftKey && (activeElement === last || !activeDrawer.pane.contains(activeElement))) {
		event.preventDefault();
		first.focus();
	}
};

const registerDrawer = (entry: DrawerEntry) => {
	const existingIndex = drawerStack.findIndex((item) => item.id === entry.id);
	if (existingIndex >= 0) drawerStack.splice(existingIndex, 1);
	if (drawerStack.length === 0) document.addEventListener('keydown', handleDrawerKeydown);
	drawerStack.push(entry);
};

const unregisterDrawer = (id: string) => {
	const index = drawerStack.findIndex((item) => item.id === id);
	if (index >= 0) drawerStack.splice(index, 1);
	if (drawerStack.length === 0) document.removeEventListener('keydown', handleDrawerKeydown);
};

export interface DrawerProps extends HTMLAttributes<HTMLDivElement> {
	uniqueID?: string;
	open?: boolean;
	backdrop?: boolean;
	onClose?: () => void;
	openMode?: 'ltr' | 'rtl';
	asPortal?: boolean;
	portalZLevel?: 'z-drawer' | 'z-drawer-l1' | 'z-drawer-l2' | 'z-drawer-l3';
	/** Classes applied to the side panel. Useful for solid overscroll background on iOS. */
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
	'aria-label': ariaLabel,
	'aria-labelledby': ariaLabelledby,
	...props
}: DrawerProps) {
	const inputRef = useRef<HTMLInputElement>(null);
	const paneRef = useRef<HTMLDivElement>(null);
	const previousActiveElement = useRef<HTMLElement | null>(null);
	const closeRef = useRef(onClose);
	const [mounted, setMounted] = useState(false);
	const [hasBeenOpened, setHasBeenOpened] = useState(open);
	closeRef.current = onClose;

	useEffect(() => {
		if (open) setHasBeenOpened(true);
	}, [open]);

	useEffect(() => {
		if (open || hasBeenOpened) setMounted(true);
	}, [hasBeenOpened, open]);

	useEffect(() => {
		if (!open || (asPortal && !mounted)) return;

		const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
		previousActiveElement.current = previous;
		const entry: DrawerEntry = {
			id: uniqueID,
			pane: paneRef.current,
			close: () => closeRef.current?.(),
			previousActiveElement: previous,
		};
		registerDrawer(entry);
		const frame = window.requestAnimationFrame(() => {
			const elements = paneRef.current ? focusableElements(paneRef.current) : [];
			(elements[0] ?? paneRef.current)?.focus();
		});

		return () => {
			window.cancelAnimationFrame(frame);
			unregisterDrawer(uniqueID);
			const target = entry.previousActiveElement;
			const isInsideOpenDrawer = drawerStack.some((item) => item.pane?.contains(target));
			if (target?.isConnected && !target.closest('[inert]') && (drawerStack.length === 0 || isInsideOpenDrawer)) {
				target.focus();
			}
		};
	}, [asPortal, mounted, open, uniqueID]);

	if (!open && !hasBeenOpened) return null;
	if (asPortal && !mounted) return null;

	const component = (
		<div
			data-drawer-open={open ? '' : undefined}
			className={twMerge(
				'pointer-events-none fixed inset-0',
				portalZLevel,
				open && 'pointer-events-auto',
				className,
			)}
			{...props}
		>
			<input
				id={uniqueID}
				type="checkbox"
				className="sr-only"
				tabIndex={-1}
				aria-hidden="true"
				checked={open}
				onChange={(e) => {
					if (!e.currentTarget.checked) {
						onClose?.();
					}
				}}
				ref={inputRef}
			/>
			{backdrop && (
				<label
					data-drawer-overlay
					htmlFor={uniqueID}
					aria-label="close sidebar"
					className={twMerge(
						'fixed inset-0 z-10 bg-black/50 transition-opacity duration-300',
						open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0',
					)}
				/>
			)}
			<div
				data-drawer-side
				role="dialog"
				aria-modal="true"
				aria-label={ariaLabelledby ? undefined : (ariaLabel ?? 'Menu lateral')}
				aria-labelledby={ariaLabelledby}
				aria-hidden={!open}
				inert={!open || undefined}
				tabIndex={-1}
				className={twMerge(
					'fixed inset-y-0 z-20 flex w-auto max-w-full flex-col overflow-y-auto bg-white transition-transform duration-300',
					openMode === 'rtl' ? 'right-0 translate-x-full' : 'left-0 -translate-x-full',
					open && 'translate-x-0',
					sideClassName,
				)}
				ref={paneRef}
			>
				{children}
			</div>
		</div>
	);

	// SSR / primeiro paint: markup na árvore. Portal só no cliente (evita document no server).
	if (asPortal && mounted) {
		return createPortal(component, document.body);
	}

	return component;
}
