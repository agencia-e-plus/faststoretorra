import { useId, type ComponentProps, type ReactNode } from 'react';

type SelectProps = Omit<ComponentProps<'label'>, 'title'> & {
	title: ReactNode;
	checked?: boolean;
};

const Select = ({ title, className = '', children, checked = false, ...rest }: SelectProps) => {
	const id = useId();

	return (
		<label htmlFor={id} className={`group relative cursor-pointer select-none ${className}`} {...rest}>
			<input id={id} type="checkbox" className="peer hidden" defaultChecked={checked} />
			{title}
			{children}
		</label>
	);
};

type OptionsProps = ComponentProps<'div'> & {
	activeId: string;
	subClass?: string;
};

const Options = ({ children, activeId, subClass = '', className = '', ...rest }: OptionsProps) => {
	return (
		<div
			role="listbox"
			aria-labelledby="label"
			aria-expanded="true"
			aria-activedescendant={activeId}
			tabIndex={0}
			className={`group z-30 grid max-h-0 w-full overflow-hidden transition-all duration-300 peer-checked:max-h-screen ${className}`}
			{...rest}
		>
			<div className={`flex w-full flex-col overflow-y-auto ${subClass}`}>{children}</div>
		</div>
	);
};

Select.Options = Options;

export { Select };
