import { HTMLAttributes, forwardRef } from 'react';
import { twMerge } from 'tailwind-merge';

interface Props extends HTMLAttributes<HTMLSpanElement> {}

export const Loader = forwardRef<HTMLSpanElement, Props>(({ className, ...props }, ref) => {
	return <span className={twMerge('loading loading-bars loading-md', className)} {...props} ref={ref} />;
});
