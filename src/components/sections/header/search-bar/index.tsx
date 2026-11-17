import dynamic from 'next/dynamic';
import { useId, useState } from 'react';
import { SearchBarForm } from './form';

/**
 * O dropdown de sugestões (hooks de busca, Algolia, lista de produtos) só é baixado e montado
 * quando o usuário interage com a busca. O Header renderiza o Searchbar três vezes (mobile,
 * micro-header e desktop); hidratar três dropdowns ocultos em toda página pesava no bootup de JS.
 */
const SearchBarResult = dynamic(
	() => import(/* webpackChunkName: "SearchBarResult" */ './result').then((m) => m.SearchBarResult),
	{ ssr: false },
);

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
	const [activated, setActivated] = useState(false);
	const activate = () => setActivated(true);

	const searchId = useId();

	return (
		<>
			<div className="group relative flex flex-1 flex-col" id={searchId} tabIndex={-1}
				onFocus={activate}
				onPointerEnter={activate}
				onTouchStart={activate}
			>
				<SearchBarForm
					formAction={formAction}
					placeholder={placeholder}
					name={name}
					searchTerm={searchTerm}
					setSearchTerm={setSearchTerm}
				/>

				{activated && (
					<SearchBarResult
						searchTerm={searchTerm}
						useAlgoliaAutocomplete={useAlgoliaAutocomplete}
						searchSuggestions={searchSuggestions}
					/>
				)}
			</div>
		</>
	);
};
