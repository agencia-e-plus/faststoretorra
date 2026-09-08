'use client';

import type { PropsWithChildren } from 'react';
import { SearchProvider, type SearchState } from '@faststore/sdk';
import PageProvider, { type PageProviderContextValue } from 'src/faststore/core/page-provider';
import { isPLP, isSearchPage } from 'src/faststore/core/page-provider';
import { useApplySearchState } from 'src/sdk/search/applySearchState';
import { useSearchParamsFromPath } from 'src/hooks/useSearchParamsFromPath';
import { SearchStateSync } from 'src/components/sections/search-result/SearchStateSync';

type PageContextProps = PropsWithChildren<PageProviderContextValue> & {
	itemsPerPage?: number;
	defaultSort?: SearchState['sort'];
};

function SearchBoundary({ children, itemsPerPage, defaultSort }: PageContextProps) {
	const applySearchState = useApplySearchState();
	const searchParams = useSearchParamsFromPath(defaultSort);
	return (
		<SearchProvider
			onChange={applySearchState}
			itemsPerPage={itemsPerPage ?? 24}
			shouldResetInfiniteScroll
			{...searchParams}
		>
			<SearchStateSync />
			{children}
		</SearchProvider>
	);
}

export function PageContext({ context, children, itemsPerPage, defaultSort }: PageContextProps) {
	const hasSearchContext = isPLP(context) || isSearchPage(context);
	const content = hasSearchContext ? (
		<SearchBoundary itemsPerPage={itemsPerPage} defaultSort={defaultSort}>
			{children}
		</SearchBoundary>
	) : (
		children
	);
	return <PageProvider context={context}>{content}</PageProvider>;
}
