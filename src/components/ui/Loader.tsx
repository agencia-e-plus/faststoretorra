import { HTMLAttributes, forwardRef } from 'react';
import { twMerge } from 'tailwind-merge';

export interface LoaderProps extends HTMLAttributes<HTMLSpanElement> {}

export const Loader = forwardRef<HTMLSpanElement, LoaderProps>(({ className, ...props }, ref) => {
	return <span className={twMerge('loading loading-bars', className)} {...props} ref={ref} />;
});
