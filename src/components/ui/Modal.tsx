import {
	ComponentPropsWithoutRef,
	MutableRefObject,
	SyntheticEvent,
	forwardRef,
	useEffect,
	useRef,
	useState,
} from 'react';
import { createPortal } from 'react-dom';
import { twMerge } from 'tailwind-merge';

export interface ModalProps extends ComponentPropsWithoutRef<'dialog'> {
	open?: boolean;
	onClose?: () => void;
}

export const Modal = forwardRef<HTMLDialogElement, ModalProps>(
	({ children, onCancel: onCancelProp, onClose, open = false, className, ...htmlAttributes }, ref) => {
		const [mounted, setMounted] = useState(false);
		const dialogRef = useRef<{ node: HTMLDialogElement | null }>({ node: null });
		const previousActiveElement = useRef<HTMLElement | null>(null);
		const suppressNativeClose = useRef(false);

		useEffect(() => {
			setMounted(true);
		}, []);

		useEffect(() => {
			const dialog = dialogRef.current.node;
			if (!dialog || !mounted) return;

			if (open && !dialog.open) {
				previousActiveElement.current =
					document.activeElement instanceof HTMLElement ? document.activeElement : null;
				dialog.showModal();
			}

			if (!open && dialog.open) {
				suppressNativeClose.current = true;
				dialog.close();
				previousActiveElement.current?.focus();
				previousActiveElement.current = null;
			}
		}, [mounted, open]);

		useEffect(() => {
			return () => {
				const dialog = dialogRef.current.node;
				if (dialog?.open) {
					suppressNativeClose.current = true;
					dialog.close();
				}
				previousActiveElement.current?.focus();
				previousActiveElement.current = null;
			};
		}, []);

		if (!mounted) return null;

		const setDialogRef = (node: HTMLDialogElement | null) => {
			dialogRef.current.node = node;
			if (typeof ref === 'function') ref(node);
			else if (ref) (ref as MutableRefObject<HTMLDialogElement | null>).current = node;
		};

		const handleCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
			event.preventDefault();
			onCancelProp?.(event);
			onClose?.();
		};

		const handleNativeClose = () => {
			if (suppressNativeClose.current) {
				suppressNativeClose.current = false;
				return;
			}
			onClose?.();
		};

		return createPortal(
			<dialog
				ref={setDialogRef}
				onCancel={handleCancel}
				onClose={handleNativeClose}
				className={twMerge(
					'z-modal fixed inset-0 m-0 h-screen max-h-none w-screen max-w-none items-center justify-center border-0 bg-transparent p-0',
					open && 'flex',
					className,
				)}
				{...htmlAttributes}
			>
				<div data-modal-backdrop className="absolute inset-0 cursor-pointer bg-black/50" onClick={onClose} />
				<div data-modal-box className="relative z-10 max-h-full max-w-full overflow-auto bg-white p-0">
					{children}
				</div>
			</dialog>,
			document.body,
		);
	},
);
