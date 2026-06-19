import Link from 'next/link';
import { Breadcrumb } from '../../common/breadcrumb';
import { Button } from '../../ui/Button';
import { Section } from '../../ui/Section';
import { ProductDetailsGallery } from './gallery';
import { ProductDetailsInfo } from './ProductDetailsInfo';
import { usePDPContext } from '../../../hooks/usePDPContext';
import { SectionSchema } from '../../ui/Section';
import { useBreadcrumb } from '../../../hooks/useBreadcrumb';
import type { ProductDetailsProps } from './product-details.types';
import { PRODUCT_DETAILS_MOCK } from './product-details.mock';
import { DEFAULT_SHIPPING_TEXTS } from './shipping-simulator/types';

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
	const { sectionProps, pdpPriceBanners, shippingTexts, shippingVariant, renderOnlyShipping } = props;
	const { product, isLoading } = usePDPContext();
	const breadcrumbList = useBreadcrumb();
	// Terminou o carregamento e, mesmo assim, o produto não foi encontrado
	const wasNotFound = !isLoading && !product;

	return (
		<Section {...sectionProps} className="flex justify-center">
			{wasNotFound ? (
				<NotFound />
			) : (
				<div data-show-skeleton={isLoading} className="container-center px-4 pb-8">
					{product && (
						<>
							<div className="mt-2 mb-2 lg:mt-0 lg:mb-0">
								<Breadcrumb breadcrumbList={breadcrumbList} />
							</div>

							<div className="flex flex-col items-start justify-between gap-x-12 gap-y-6 lg:flex-row">
								<div className="flex w-full flex-col gap-x-12 lg:w-full lg:max-w-[716px] lg:flex-row lg:justify-between">
									<ProductDetailsGallery product={product} />
								</div>

								<div className="row-start-1 flex flex-col sm:col-span-1 sm:col-start-3">
									<ProductDetailsInfo
										pdpPriceBanners={pdpPriceBanners}
										shippingTexts={shippingTexts}
										shippingVariant={shippingVariant}
										renderOnlyShipping={renderOnlyShipping}
									/>
								</div>
							</div>
						</>
					)}
				</div>
			)}
		</Section>
	);
};

const ShippingTextsSchema: SchemaObject<NonNullable<ProductDetailsProps['shippingTexts']>> = {
	type: 'object',
	title: 'Textos do simulador de frete',
	properties: {
		label: { type: 'string', title: 'Label do calcular CEP', default: DEFAULT_SHIPPING_TEXTS.label },
		placeholder: { type: 'string', title: 'Placeholder do CEP', default: DEFAULT_SHIPPING_TEXTS.placeholder },
		button: { type: 'string', title: 'Texto do botão simular CEP', default: DEFAULT_SHIPPING_TEXTS.button },
		dontKnowCEP: { type: 'string', title: 'Texto do não sei meu CEP', default: DEFAULT_SHIPPING_TEXTS.dontKnowCEP },
	},
};

export const ProductDetailsSchema: SchemaObject<ProductDetailsProps> = {
	type: 'object',
	title: 'Product Details - Lojas Torra',
	default: PRODUCT_DETAILS_MOCK,
	properties: {
		sectionProps: SectionSchema,
		shippingTexts: ShippingTextsSchema,
		shippingVariant: {
			type: 'string',
			title: 'Variante do simulador de frete',
			enum: ['open', 'closed'],
			default: 'open',
		},
		renderOnlyShipping: {
			type: 'boolean',
			title: 'Exibir apenas opções de entrega',
			default: false,
		},
	},
};
