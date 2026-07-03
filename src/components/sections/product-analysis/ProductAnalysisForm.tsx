import { FormEvent } from 'react';
import { Icon } from '../../ui/Icon';
import { useProductAnalysisStore } from './product-analysis-state';
import { useProductAnalysisSearch } from './useProductAnalysisQueries';

export const ProductAnalysisForm = () => {
	const formValue = useProductAnalysisStore((state) => state.formValue);
	const isSearching = useProductAnalysisStore((state) => state.isSearching);
	const setFormValue = useProductAnalysisStore((state) => state.setFormValue);
	const setIsSearching = useProductAnalysisStore((state) => state.setIsSearching);
	const setSearchedProductId = useProductAnalysisStore((state) => state.setSearchedProductId);
	const applySearchResult = useProductAnalysisStore((state) => state.applySearchResult);
	const { searchProduct } = useProductAnalysisSearch();

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const trimmedValue = formValue.trim();
		if (!trimmedValue) return;

		setIsSearching(true);
		setSearchedProductId(trimmedValue);

		try {
			const result = await searchProduct(trimmedValue);
			if (result) {
				applySearchResult(result);
			}
		} finally {
			setIsSearching(false);
		}
	};

	return (
		<form
			onSubmit={handleSubmit}
			className="border-info-100 mx-auto flex h-[46px] max-w-[594px] overflow-hidden rounded-xl border"
		>
			<input
				className="text-info-100 font-inter placeholder:text-info-100 h-full w-full flex-1 border-none px-4 text-sm outline-none"
				type="text"
				placeholder="...digite o ID do produto da VTEX"
				value={formValue}
				onChange={(event) => setFormValue(event.currentTarget.value)}
			/>
			<button
				type="submit"
				disabled={isSearching}
				className="bg-primary-700 flex min-w-[129px] items-center justify-center gap-3 disabled:opacity-70"
			>
				<Icon className="text-white" id="MagnifyingGlassProductAnalysis" width={15} height={15} />
				<span className="font-inter font-bold text-white">Buscar</span>
			</button>
		</form>
	);
};
