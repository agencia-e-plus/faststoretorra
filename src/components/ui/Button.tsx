import { ButtonHTMLAttributes, forwardRef } from 'react';
import { Loader } from './Loader';
import { twMerge } from 'tailwind-merge';

export interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
	loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, Props>(
	({ children, loading, disabled, className, ...props }, ref) => (
		<button disabled={disabled || loading} className={twMerge('cursor-pointer', className)} {...props} ref={ref}>
			{loading ? <Loader className="text-primary-700" /> : children}
		</button>
	),
);
