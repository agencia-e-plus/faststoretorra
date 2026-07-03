import { create } from 'zustand';
import type { StoreBreadcrumbList } from '@faststore/api';
import type { AnalysisCategory, AnalysisPropertyValue, AnalysisSearchResult } from './types';

interface ProductAnalysisState {
	formValue: string;
	searchedProductId: string | null;
	productGroupId: string | null;
	similarProductGroupIds: string[];
	categoriesIds: string[][];
	categoryProperties: AnalysisPropertyValue[];
	categoryPath: string;
	breadcrumbList: StoreBreadcrumbList | null;
	allCategories: AnalysisCategory[];
	lineActive: number;
	isSearching: boolean;

	setFormValue: (value: string) => void;
	setSearchedProductId: (value: string | null) => void;
	setLineActive: (value: number) => void;
	setAllCategories: (categories: AnalysisCategory[]) => void;
	setIsSearching: (value: boolean) => void;
	applySearchResult: (result: AnalysisSearchResult) => void;
}

export const useProductAnalysisStore = create<ProductAnalysisState>((set) => ({
	formValue: '',
	searchedProductId: null,
	productGroupId: null,
	similarProductGroupIds: [],
	categoriesIds: [],
	categoryProperties: [],
	categoryPath: '',
	breadcrumbList: null,
	allCategories: [],
	lineActive: 0,
	isSearching: false,

	setFormValue: (value) => set({ formValue: value }),
	setSearchedProductId: (value) => set({ searchedProductId: value }),
	setLineActive: (value) => set({ lineActive: value }),
	setAllCategories: (categories) => set({ allCategories: categories }),
	setIsSearching: (value) => set({ isSearching: value }),

	applySearchResult: (result) =>
		set({
			productGroupId: result.productGroupId,
			similarProductGroupIds: result.similarProductGroupIds,
			categoriesIds: result.categoriesIds,
			categoryProperties: result.categoryProperties,
			categoryPath: result.categoryPath,
			breadcrumbList: result.breadcrumbList,
		}),
}));
