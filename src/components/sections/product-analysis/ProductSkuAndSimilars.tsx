import type { ReactNode } from 'react';
import Link from 'next/link';
import { useProductsQuery } from '../../../hooks/useProducts';
import { parseSearchProps } from '../../../sdk/vtex/search';
import { productLink } from '../../../sdk/productLink';
import { getProductPricing, type Product } from '../../../sdk/vtex/product';
import { Icon } from '../../ui/Icon';
import { useProductAnalysisStore } from './product-analysis-state';

interface DataTable {
	title: string;
	head: string[];
	body: (string | ReactNode | undefined)[][];
}

const TableHead = ({ head }: { head: string[] }) => (
	<thead className="bg-[#EDEBEB]">
		<tr>
			{head.map((column) => (
				<th
					key={column}
					className="text-info-100 relative py-2 pr-5 pl-5 text-left text-sm font-bold group-first:pl-3 lg:pr-10 lg:whitespace-nowrap"
				>
					{column}
					<div className="absolute top-1/2 right-0 h-5 w-px -translate-y-1/2 bg-[#BEBEBE] group-last:hidden" />
				</th>
			))}
		</tr>
	</thead>
);

const TableBody = ({ body }: { body: (string | ReactNode | undefined)[][] }) => (
	<tbody className="bg-neutral-5">
		{body.map((row, rowIndex) => (
			<tr key={rowIndex} className="group/tr relative">
				{row.map((cell, cellIndex) => (
					<td key={cellIndex} className="group">
						<span className="relative block w-full py-2 pr-5 pl-5 text-sm font-light text-[#767676] group-first:pl-3 lg:pr-10">
							{cell}
							<div className="absolute top-1/2 right-0 h-5 w-px -translate-y-1/2 bg-[#BEBEBE] group-last:hidden" />
						</span>
						<div className="absolute bottom-0 left-1/2 h-px w-full max-w-[calc(100%-32px)] -translate-x-1/2 bg-[#BEBEBE] group-last/tr:hidden" />
					</td>
				))}
			</tr>
		))}
	</tbody>
);

const formatDepartments = (categoryPath: string) => categoryPath.replace(/>/g, '/').toLowerCase();

const buildSkuRows = (product: Product | undefined, departments: string) => {
	const variants = product?.isVariantOf?.skuVariants?.allVariantProducts ?? [];
	if (!variants.length) return [];

	return variants.map((variant) => [variant.productID, variant.name, departments]);
};

const buildSimilarRows = (similars: Product[]) => {
	if (!similars.length) return [];

	return similars.map((similar) => {
		const { isAvailable } = getProductPricing(similar);
		const productGroupId = similar.isVariantOf?.productGroupID ?? similar.id;
		const productName = similar.isVariantOf?.name ?? similar.name;
		const productUrl = productLink(similar);

		return [
			productGroupId,
			productName,
			isAvailable ? 'Sim' : <span className="text-danger-700 font-bold">Não</span>,
			<Link
				key={productGroupId}
				href={productUrl}
				target="_blank"
				className="underline-none flex items-center gap-1 text-inherit"
			>
				<Icon width={14} height={12} id="LinkProductAnalysis" />
				{productUrl.replace(/-.+/gm, '...')}
			</Link>,
		];
	});
};

export const ProductSkuAndSimilars = () => {
	const productGroupId = useProductAnalysisStore((state) => state.productGroupId);
	const similarProductGroupIds = useProductAnalysisStore((state) => state.similarProductGroupIds);
	const categoryPath = useProductAnalysisStore((state) => state.categoryPath);

	const { data: productData } = useProductsQuery(
		parseSearchProps({ type: 'products', products: [productGroupId ?? ''], first: 1 }),
		{ doNotRun: !productGroupId },
	);

	const { data: similarsData } = useProductsQuery(
		parseSearchProps({ type: 'products', products: similarProductGroupIds, first: 50 }),
		{ doNotRun: similarProductGroupIds.length === 0 },
	);

	const product = productData?.search?.products?.edges?.[0]?.node as Product | undefined;
	const similars = (similarsData?.search?.products?.edges ?? []).map((edge) => edge.node) as Product[];

	const dataTables: DataTable[] = [
		{
			title: 'SKU',
			head: ['ID SKU’s', 'Nome SKU’s', 'Departamentos'],
			body: buildSkuRows(product, formatDepartments(categoryPath)),
		},
		{
			title: 'PRODUTOS SIMILARES',
			head: ['ID Produto', 'Nome do Produto', 'Disponivel ?', 'Link do produto'],
			body: buildSimilarRows(similars),
		},
	].filter((table) => table.body.length > 0);

	if (!dataTables.length) return null;

	return (
		<div className="mt-11 mb-[60px] flex w-full flex-col items-start gap-5 lg:flex-row lg:justify-center lg:gap-2">
			{dataTables.map((table) => (
				<div key={table.title} className="flex grow flex-col lg:max-w-[700px]">
					<h2 className="text-info-100 font-inter mb-2 font-bold">{table.title}</h2>
					<div className="w-full overflow-hidden rounded-md">
						<table className="w-full border-l-[5px] border-l-[#F27237]">
							<TableHead head={table.head} />
							<TableBody body={table.body} />
						</table>
					</div>
				</div>
			))}
		</div>
	);
};
