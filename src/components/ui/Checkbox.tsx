import { ComponentPropsWithoutRef, forwardRef } from 'react';

export interface CheckboxProps extends ComponentPropsWithoutRef<'input'> {}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(({ id, ...props }, ref) => {
	return (
		<div className="relative">
			<input type="checkbox" ref={ref} {...props} className="peer sr-only" />
			<label
				htmlFor={id}
				className="border-primary-700 peer-checked:bg-successs relative inline-block size-4 cursor-pointer rounded-sm border align-middle transition-colors peer-checked:border-transparent after:absolute after:top-px after:left-1.5 after:size-1 after:scale-0 after:rotate-45 after:border-r-2 after:border-b-2 after:border-white after:opacity-0 after:transition-all after:duration-300 after:content-[''] peer-checked:after:scale-100 peer-checked:after:opacity-100"
			/>
		</div>
	);
});
