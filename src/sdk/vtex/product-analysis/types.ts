import type { StoreBreadcrumbList } from '@faststore/api';

export interface AnalysisCategory {
	id: number;
	name: string;
	url: string;
	children?: AnalysisCategory[] | null;
}

export interface AnalysisPropertyValue {
	name: string;
	value?: string | null;
	propertyID?: string | null;
}

export interface AnalysisSearchResult {
	productGroupId: string;
	similarProductGroupIds: string[];
	listingProductGroupIds: string[];
	categoriesIds: string[][];
	categoryProperties: AnalysisPropertyValue[];
	categoryPath: string;
	breadcrumbList: StoreBreadcrumbList;
}

export interface SimilarCategory {
	value: string;
	propertyID: string;
}
