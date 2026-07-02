import { FormEvent, useState } from 'react';
import { Icon } from '../../ui/Icon';

export interface SealSearchProps {
	onSearch: (searchTerm: string) => void;
}

export const SealSearch = ({ onSearch }: SealSearchProps) => {
	const [value, setValue] = useState('');

	const handleSearch = (searchTerm: string) => {
		onSearch(searchTerm.toLowerCase());
	};

	const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		handleSearch(value);
	};

	const handleInput = (searchTerm: string) => {
		setValue(searchTerm);
		handleSearch(searchTerm);
	};

	return (
		<form
			onSubmit={handleSubmit}
			className="border-info-100 mx-auto flex h-[46px] max-w-[594px] overflow-hidden rounded-xl border"
		>
			<input
				id="seal"
				name="seal"
				className="text-info-100 placeholder:text-info-100 h-full w-full flex-1 border-none px-4 font-[Inter] text-sm outline-none placeholder:text-[10px] md:placeholder:text-sm"
				type="text"
				placeholder="...digite o nome ou número da condição"
				value={value}
				onChange={(event) => handleInput(event.target.value)}
			/>
			<button type="submit" className="bg-primary-700 flex min-w-[129px] items-center justify-center gap-3">
				<Icon className="text-white" id="MagnifyingGlassProductAnalysis" width={15} height={15} />
				<span className="font-[Inter] font-bold text-white">Buscar</span>
			</button>
		</form>
	);
};
