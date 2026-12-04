import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Breadcrumb } from '../../common/breadcrumb';
import { Button } from '../../ui/Button';
import { Section } from '../../ui/Section';
import { ProductDetailsGallery } from './gallery';
import { ProductDetailsGalleryV2 } from './v2/GalleryV2';
import { ProductDetailsInfo } from './ProductDetailsInfo';
import { usePDPContext } from '../../../hooks/usePDPContext';
import { useBreadcrumb } from '../../../hooks/useBreadcrumb';
import type { ProductDetailsProps } from './product-details.types';
import { DEFAULT_SHIPPING_TEXTS } from './shipping-simulator/types';
import { trackProductView } from '../../../sdk/navigation-history';
import { usePdpLayoutVersion } from './usePdpLayoutVersion';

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

/** Reseta o scroll ao entrar/voltar na PDP (mobile: Link+history podem restaurar posição). */
function useResetPdpScroll(productKey: string | undefined) {
	useEffect(() => {
		window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
		// Next/browser podem restaurar o scroll após o paint no popstate — reforça no próximo frame.
		const frame = window.requestAnimationFrame(() => {
			window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
		});
		return () => window.cancelAnimationFrame(frame);
	}, [productKey]);
}

/** Distância do topo da coluna fixa da v2 (cabeçalho compacto + respiro). */
const STICKY_TOP = 100;

/**
 * Coluna de informações da v2 fixa durante o scroll e parando no fim da galeria.
 * Quando ela é mais alta que a tela, o `top` fica negativo: rola até mostrar o fim e então fixa.
 */
function useStickyTop(enabled: boolean) {
	const ref = useRef<HTMLDivElement>(null);
	const [top, setTop] = useState(STICKY_TOP);

	useEffect(() => {
		const element = ref.current;
		if (!enabled || !element) return;
		const update = () => setTop(Math.min(STICKY_TOP, window.innerHeight - element.offsetHeight - 16));
		update();
		const observer = new ResizeObserver(update);
		observer.observe(element);
		window.addEventListener('resize', update);
		return () => {
			observer.disconnect();
			window.removeEventListener('resize', update);
		};
	}, [enabled]);

	return { ref, top };
}

export const ProductDetails = (props: ProductDetailsProps) => {
	const {
		sectionProps,
		pdpPriceBanners,
		shippingTexts,
		shippingVariant,
		renderOnlyShipping,
		freeShippingNotice,
		layoutVersion,
		abTestV2Traffic,
		showLowStockQuantity,
		lowStockThreshold,
	} = props;
	const layout = usePdpLayoutVersion(layoutVersion === 'v2' ? 'v2' : 'v1', abTestV2Traffic);
	const isV2 = layout.version === 'v2';
	const { product, isLoading } = usePDPContext();
	const breadcrumbList = useBreadcrumb();
	const productKey = product?.isVariantOf?.productGroupID ?? product?.id;
	useResetPdpScroll(productKey);
	const sticky = useStickyTop(isV2 && Boolean(product));
	// Alimenta a Vitrine Personalizada (produtos mais visitados pelo usuário).
	useEffect(() => trackProductView(product?.isVariantOf?.productGroupID), [product?.isVariantOf?.productGroupID]);
	// Terminou o carregamento e, mesmo assim, o produto não foi encontrado
	const wasNotFound = !isLoading && !product;

	return (
		<Section {...sectionProps} className="flex justify-center" data-pdp-layout={layout.version}>
			{wasNotFound ? (
				<NotFound />
			) : (
				<div
					data-show-skeleton={isLoading}
					className={isV2 ? 'w-full px-4 pb-8 lg:px-14' : 'container-center px-4 pb-8'}
				>
					{product && (
						<>
							<div className="mt-2 mb-2 lg:mt-0 lg:mb-0">
								<Breadcrumb breadcrumbList={breadcrumbList} />
							</div>

							{isV2 ? (
								<div className="mt-4 flex flex-col items-start gap-x-10 gap-y-6 lg:flex-row">
									<div className="w-full lg:min-w-0 lg:flex-1">
										<ProductDetailsGalleryV2 product={product} />
									</div>
									<div
										ref={sticky.ref}
										style={{ top: sticky.top }}
										className="flex w-full flex-col lg:sticky lg:w-[460px] lg:shrink-0"
									>
										<ProductDetailsInfo
											pdpPriceBanners={pdpPriceBanners}
											shippingTexts={shippingTexts}
											shippingVariant={shippingVariant}
											renderOnlyShipping={renderOnlyShipping}
											freeShippingNotice={freeShippingNotice}
											showLowStockQuantity={showLowStockQuantity}
											lowStockThreshold={lowStockThreshold}
											layoutVersion={layout.version}
											layoutReady={layout.ready}
											isV2
										/>
									</div>
								</div>
							) : (
								<div className="flex flex-col items-start justify-between gap-x-12 gap-y-6 lg:flex-row">
									<div className="desktop:sticky desktop:top-25 flex w-full flex-col gap-x-12 lg:w-full lg:max-w-[716px] lg:flex-row lg:justify-between">
										<ProductDetailsGallery product={product} />
									</div>

									<div className="row-start-1 flex flex-col sm:col-span-1 sm:col-start-3">
										<ProductDetailsInfo
											pdpPriceBanners={pdpPriceBanners}
											shippingTexts={shippingTexts}
											shippingVariant={shippingVariant}
											renderOnlyShipping={renderOnlyShipping}
											showLowStockQuantity={showLowStockQuantity}
											lowStockThreshold={lowStockThreshold}
											layoutVersion={layout.version}
											layoutReady={layout.ready}
										/>
									</div>
								</div>
							)}
						</>
					)}
				</div>
			)}
		</Section>
	);
};
