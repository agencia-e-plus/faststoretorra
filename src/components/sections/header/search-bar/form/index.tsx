import { useId } from 'react';
import { Microphone } from './microphone';
import { Button } from '../../../../ui/Button';
import { Icon } from '../../../../ui/Icon';

export interface SearchBarFormProps {
	formAction: string;
	placeholder: string;
	name: string;
	searchTerm: string;
	setSearchTerm: (searchTerm: string) => void;
}

export const SearchBarForm = ({ formAction, placeholder, name, searchTerm, setSearchTerm }: SearchBarFormProps) => {
	const searchId = useId();
	const formId = `${searchId}-form`;
	const inputId = `${searchId}-input`;
	const closeId = `${searchId}-close`;

	return (
		<form
			id={formId}
			action={formAction}
			className="border-neutral-4 bg-neutral-5 relative z-30 flex h-full max-h-11 min-h-10 flex-1 grow items-center overflow-visible rounded-full border lg:min-h-9"
		>
			<Microphone setSearchTerm={setSearchTerm} />

			<input
				id={inputId}
				className="microphone placeholder:font-lato font-lato text-neutral-0 h-9 max-h-9 grow bg-transparent px-5 pb-0.5 text-base outline-none group-focus-within:px-0 placeholder:text-xs"
				name={name}
				value={searchTerm}
				onChange={(e) => setSearchTerm(e.target.value)}
				placeholder={placeholder}
				autoComplete="off"
				aria-label="Buscar por produto"
			/>
			<Button
				type="submit"
				className="absolute -right-2 grid h-full w-14 place-items-center group-focus-within:hidden focus:outline-none"
				aria-label="Buscar"
				title="Buscar"
				tabIndex={-1}
			>
				<Icon className="text-neutral-1" id="MagnifyingGlass" width={16} height={16} strokeWidth={0.01} />
			</Button>
			<Button
				id={closeId}
				type="button"
				className="absolute -right-2 hidden h-full w-14 place-items-center group-focus-within:grid"
				aria-label="Fechar busca"
				title="Fechar busca"
				onClick={() => setSearchTerm('')}
			>
				<Icon className="text-neutral-1" id="XMark" width={15} height={15} strokeWidth={0.01} />
			</Button>
		</form>
	);
};
