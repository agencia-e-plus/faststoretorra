import { ComponentPropsWithoutRef, forwardRef, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { twMerge } from 'tailwind-merge';

export interface ModalProps extends ComponentPropsWithoutRef<'dialog'> {
	open?: boolean;
	onClose?: () => void;
}

export const Modal = forwardRef<HTMLDialogElement, ModalProps>(
	({ children, onClose, open = false, className, ...htmlAttributes }, ref) => {
		const [mounted, setMounted] = useState(false);

		useEffect(() => {
			setMounted(true);
		}, []);

		if (!mounted) return null;

		return createPortal(
			<dialog
				ref={ref}
				open={open}
				className={twMerge('modal', open && 'modal-open', className)}
				{...htmlAttributes}
			>
				<div className="modal-backdrop cursor-pointer" onClick={onClose} />
				<div className="modal-box p-0">{children}</div>
			</dialog>,
			document.body,
		);
	},
);
