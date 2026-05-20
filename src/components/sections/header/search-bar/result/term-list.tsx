import { ClientSearchSuggestionsQueryQuery } from '@faststore/core/@generated/graphql';
import { Loader } from '../../../../ui/Loader';

interface Props {
	searchTerm: string;
	terms: ClientSearchSuggestionsQueryQuery['search']['suggestions']['terms'];
	loading: boolean;
}

export const TermList = ({ searchTerm, terms, loading }: Props) => {
	return (
		<div className="flex h-full min-w-[200px] flex-col">
			<div className="desktop:justify-center flex h-full w-full items-center">
				{loading ? (
					<Loader className="text-primary-700" />
				) : (
					<div className="flex h-full flex-col gap-1">
						<span className="font-lato text-neutral-1 mb-1 hidden font-extrabold lg:mb-4 lg:block">
							{searchTerm ? 'Categorias' : 'Buscas Sugeridas'}
						</span>
						<ul className="flex flex-col gap-1">
							{terms?.map(({ value: term }) => (
								<li>
									<a
										href={`/s?q=${searchTerm ? `${searchTerm} ${term}` : term}`}
										className="block items-center transition-all hover:underline"
									>
										<strong className="text-neutral-1 text-sm">{searchTerm}</strong>
										{searchTerm && <span className="text-neutral-1 px-1 text-sm">em</span>}
										<span className="text-neutral-1 text-sm">{term}</span>
									</a>
								</li>
							))}
						</ul>
					</div>
				)}
			</div>
		</div>
	);
};
