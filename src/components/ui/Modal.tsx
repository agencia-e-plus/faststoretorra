'use client';

import { HTMLAttributes, forwardRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { twMerge } from 'tailwind-merge';

export interface ModalProps extends HTMLAttributes<HTMLDialogElement> {
	open?: boolean;
}

export const Modal = forwardRef<HTMLDialogElement, ModalProps>(
	({ children, open = false, className, ...props }, ref) => {
		return createPortal(
			<dialog className={twMerge('modal', open && 'modal-open', className)} ref={ref} {...props}>
				<div className="modal-box">{children}</div>
			</dialog>,
			document.body,
		);
	},
);
