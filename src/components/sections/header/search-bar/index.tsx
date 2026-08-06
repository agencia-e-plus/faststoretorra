import { useId, useState } from 'react';
import { SearchBarResult } from './result';
import { SearchBarForm } from './form';

export interface Suggestions {
	term: string;
}

export interface Props {
	placeholder?: string;
	formAction?: string;
	queryKey?: string;
	useAlgoliaAutocomplete?: boolean;
}

export const Searchbar = ({
	placeholder = 'O que você procura hoje?',
	formAction = '/s',
	queryKey: name = 'q',
	useAlgoliaAutocomplete = false,
}: Props) => {
	const [searchTerm, setSearchTerm] = useState('');

	const searchId = useId();

	return (
		<>
			<div className="group relative flex flex-1 flex-col" id={searchId} tabIndex={-1}>
				<SearchBarForm
					formAction={formAction}
					placeholder={placeholder}
					name={name}
					searchTerm={searchTerm}
					setSearchTerm={setSearchTerm}
				/>

				<SearchBarResult searchTerm={searchTerm} useAlgoliaAutocomplete={useAlgoliaAutocomplete} />
			</div>
		</>
	);
};
