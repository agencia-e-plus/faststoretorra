import { useId, useState } from 'react';
import { SearchBarResult } from './result';
import { SearchBarForm } from './form';

/** @titleBy term */
export interface Suggestions {
	term: string;
}

const DEFAULT_SEARCH_SUGGESTIONS: Suggestions[] = [
	{ term: 'Moletom' },
	{ term: 'Calça Jeans' },
	{ term: 'Camiseta' },
	{ term: 'Regata' },
	{ term: 'Vestido' },
	{ term: 'Bermuda' },
	{ term: 'Esportivo' },
	{ term: 'Conjunto' },
	{ term: 'Calça Sarja' },
];

export interface Props {
	placeholder?: string;
	formAction?: string;
	queryKey?: string;
	useAlgoliaAutocomplete?: boolean;
	/** @title Sugestões da barra de pesquisa */
	searchSuggestions?: Suggestions[];
}

export const Searchbar = ({
	placeholder = 'O que você procura hoje?',
	formAction = '/s',
	queryKey: name = 'q',
	useAlgoliaAutocomplete = false,
	searchSuggestions = DEFAULT_SEARCH_SUGGESTIONS,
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

				<SearchBarResult
					searchTerm={searchTerm}
					useAlgoliaAutocomplete={useAlgoliaAutocomplete}
					searchSuggestions={searchSuggestions}
				/>
			</div>
		</>
	);
};
