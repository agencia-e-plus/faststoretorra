import { ComponentPropsWithoutRef, forwardRef } from 'react';

export interface CheckboxProps extends ComponentPropsWithoutRef<'input'> {}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(({ id, ...props }, ref) => {
	return (
		<div className="_checkbox">
			<input type="checkbox" ref={ref} {...props} />
			<label htmlFor={id} />
		</div>
	);
});
