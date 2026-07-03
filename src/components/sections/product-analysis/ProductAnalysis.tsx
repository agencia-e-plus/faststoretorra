import { useEffect } from 'react';
import { Breadcrumb } from '../../common/breadcrumb';
import { Section, SectionProps, SectionSchema } from '../../ui/Section';
import { ProductAnalysisForm } from './ProductAnalysisForm';
import { ProductAnalysisDepartamentCategories } from './ProductAnalysisDepartamentCategories';
import { ProductAnalysisListing } from './ProductAnalysisListing';
import { ProductSkuAndSimilars } from './ProductSkuAndSimilars';
import { useProductAnalysisStore } from './product-analysis-state';
import { useProductAnalysisCategoryTree } from './useProductAnalysisQueries';
import { PRODUCT_ANALYSIS_MOCK } from './product-analysis.mock';

export interface ProductAnalysisProps {
	sectionProps: SectionProps;
}

export const ProductAnalysis = ({ sectionProps }: ProductAnalysisProps) => {
	const breadcrumbList = useProductAnalysisStore((state) => state.breadcrumbList);
	const setAllCategories = useProductAnalysisStore((state) => state.setAllCategories);
	const { data, error } = useProductAnalysisCategoryTree();

	useEffect(() => {
		const categories = data?.productAnalysisCategoryTree;
		if (!categories?.length) return;

		setAllCategories(categories);
	}, [data, setAllCategories]);

	useEffect(() => {
		if (error) {
			console.error('[ProductAnalysis] Failed to load category tree', error);
		}
	}, [error]);

	return (
		<Section {...sectionProps}>
			<div className="flex min-h-screen w-full flex-col">
				<div className="mx-auto mb-6 block w-full max-w-[1309px] flex-1 px-5">
					<ProductAnalysisForm />
					<ProductSkuAndSimilars />
					<ProductAnalysisDepartamentCategories />

					<div className="my-6">
						{breadcrumbList ? <Breadcrumb breadcrumbList={breadcrumbList} /> : null}
						<ProductAnalysisListing />
					</div>
				</div>
			</div>
		</Section>
	);
};

export const ProductAnalysisSchema: SchemaObject<ProductAnalysisProps> = {
	type: 'object',
	title: 'Product Analysis - Lojas Torra',
	default: PRODUCT_ANALYSIS_MOCK,
	properties: {
		sectionProps: SectionSchema,
	},
};
