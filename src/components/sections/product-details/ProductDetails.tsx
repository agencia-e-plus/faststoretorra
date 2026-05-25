import Link from 'next/link';
import { Breadcrumb } from '../../common/breadcrumb';
import { Button } from '../../ui/Button';
import { Section } from '../../ui/Section';
import { ProductDetailsGallery } from './ProductDetailsGallery';
import { ProductDetailsInfo } from './ProductDetailsInfo';
import { useProductDetailsContext } from './ProductDetailsContext';
import { SectionSchema } from '../../ui/Section';
import { useBreadcrumb } from '../../../hooks/useBreadcrumb';
import type { ProductDetailsProps } from './product-details.types';
import { PRODUCT_DETAILS_MOCK } from './product-details.mock';

export type { ProductDetailsProps } from './product-details.types';

const NotFound = () => (
	<div className="flex w-full items-center justify-center py-28">
		<div className="flex flex-col items-center justify-center gap-6">
			<h2 className="text-2xl font-bold">Página não encontrada</h2>
			<Link href="/">
				<Button>Voltar à página inicial</Button>
			</Link>
		</div>
	</div>
);

export const ProductDetails = (props: ProductDetailsProps) => {
	const { sectionProps, pdpPriceBanners } = props;
	const { product, isLoading } = useProductDetailsContext();
	const breadcrumbList = useBreadcrumb();
	// Terminou o carregamento e, mesmo assim, o produto não foi encontrado
	const wasNotFound = !isLoading && !product;

	return (
		<Section {...sectionProps} className="flex justify-center">
			{wasNotFound ? (
				<NotFound />
			) : (
				<div data-show-skeleton={isLoading} className="container-center border px-4 pb-8">
					{product && (
						<>
							<div className="mt-2 mb-2 lg:mt-0 lg:mb-0">
								<Breadcrumb breadcrumbList={breadcrumbList} />
							</div>

							<div className="flex flex-col items-start justify-between gap-x-12 gap-y-6 lg:flex-row">
								<div className="flex w-full flex-col gap-x-12 lg:w-full lg:max-w-[716px] lg:flex-row lg:justify-between">
									<ProductDetailsGallery
										product={product}
										imagesOneToFour={props.imagesOneToFour}
										imagesFiveToEightRender={props.imagesFiveToEightRender}
									/>
								</div>

								<div className="row-start-1 flex flex-col sm:col-span-1 sm:col-start-3">
									<ProductDetailsInfo pdpPriceBanners={pdpPriceBanners} />
								</div>
							</div>
						</>
					)}
				</div>
			)}
		</Section>
	);
};

export const ProductDetailsSchema: SchemaObject<ProductDetailsProps> = {
	type: 'object',
	title: 'Product Details - Lojas Torra',
	default: PRODUCT_DETAILS_MOCK,
	properties: {
		sectionProps: SectionSchema,
		imagesOneToFour: { type: 'boolean', title: 'Renderizar imagens 1 a 4' },
		imagesFiveToEightRender: { type: 'boolean', title: 'Renderizar imagens 5 a 8' },
	},
};
