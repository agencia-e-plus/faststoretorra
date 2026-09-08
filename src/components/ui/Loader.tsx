import { HTMLAttributes, forwardRef } from 'react';
import { twMerge } from 'tailwind-merge';

export interface LoaderProps extends HTMLAttributes<HTMLSpanElement> {}

export const Loader = forwardRef<HTMLSpanElement, LoaderProps>(
	({ className, 'aria-label': ariaLabel = 'Carregando', ...props }, ref) => {
		return (
			<span
				role="status"
				aria-label={ariaLabel}
				className={twMerge(
					'inline-block size-4 animate-spin rounded-full border-2 border-current border-t-transparent',
					className,
				)}
				{...props}
				ref={ref}
			/>
		);
	},
);
