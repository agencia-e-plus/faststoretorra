import { HTMLAttributes, useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { twMerge } from 'tailwind-merge';

export interface DrawerProps extends HTMLAttributes<HTMLDivElement> {
	uniqueID?: string;
	open?: boolean;
	backdrop?: boolean;
	onClose?: () => void;
	openMode?: 'ltr' | 'rtl';
}

export function Drawer({
	uniqueID = useId(),
	open = false,
	backdrop = true,
	openMode = 'ltr',
	onClose,
	children,
	className,
	...props
}: DrawerProps) {
	const inputRef = useRef<HTMLInputElement>(null);

	useEffect(() => {
		const handler = (e: KeyboardEvent) => {
			if (e.key === 'Escape' || e.keyCode === 27) {
				onClose?.();
			}
		};

		addEventListener('keydown', handler);

		return () => {
			removeEventListener('keydown', handler);
		};
	}, [onClose]);

	// useEffect(() => {
	// 	if (!inputRef.current || !onClose) return;
	// 	if (inputRef.current.checked === false) {
	// 		onClose();
	// 	}
	// }, [inputRef, onClose]);
	return createPortal(
		<div
			data-drawer-open={open ? '' : undefined}
			className={twMerge('drawer z-drawer', openMode === 'rtl' ? 'drawer-end' : undefined, className)}
			{...props}
		>
			<input id={uniqueID} type="checkbox" className="drawer-toggle" checked={open} ref={inputRef} />
			<div className={twMerge('drawer-side')}>
				{backdrop && <label htmlFor={uniqueID} aria-label="close sidebar" className="drawer-overlay"></label>}
				{children}
			</div>
		</div>,
		document.body,
	);
}
