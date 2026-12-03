import { HTMLAttributes, useEffect, useState } from 'react';
import { Button } from '../../../ui/Button';
import { useUI } from '../../../../hooks/useUI';
import { twMerge } from 'tailwind-merge';
import { Icon } from '../../../ui/Icon';
import { usePDPContext } from '../../../../hooks/usePDPContext';
import { useCart } from '../../../../hooks/useCart';
import { useBreadcrumb } from '../../../../hooks/useBreadcrumb';
import { getCategoriesFromBreadcrumb } from '../../../../sdk/analytics';
import { getProductPricing, getProductSizes } from '../../../../sdk/vtex/product';
import { SizeOptions } from '../variant-selector';

export interface PDPAddToCartButtonProps extends HTMLAttributes<HTMLButtonElement> {
	/** Versão 2 da PDP: sem tamanho escolhido, abre o modal "Escolha seu tamanho" abaixo do botão. */
	sizePopover?: boolean;
}

export const PDPAddToCartButton = ({ className, sizePopover, ...props }: PDPAddToCartButtonProps) => {
	const { setShowSizeAlert, setCartVisible } = useUI();
	const { selectedSkuId, product, availableQuantity } = usePDPContext();
	const breadcrumbList = useBreadcrumb();
	const { addItem, isSyncing, items } = useCart();
	const [isSizePopoverOpen, setIsSizePopoverOpen] = useState(false);
	const hasSizes = product ? getProductSizes(product).length > 0 : false;

	useEffect(() => {
		if (!isSizePopoverOpen) return;
		const onKeyDown = (event: KeyboardEvent) => event.key === 'Escape' && setIsSizePopoverOpen(false);
		window.addEventListener('keydown', onKeyDown);
		return () => window.removeEventListener('keydown', onKeyDown);
	}, [isSizePopoverOpen]);

	const handleAddToCart = async () => {
		if (!product || isSyncing) return;

		if (!selectedSkuId) {
			if (sizePopover && hasSizes) {
				setIsSizePopoverOpen(true);
				return;
			}
			setShowSizeAlert(Date.now());
			return;
		}

		if (availableQuantity === 0) return;

		const sellerId = getProductPricing(product).defaultOffer?.seller?.identifier ?? '1';
		const quantityBefore =
			items.find(
				(item) => item.itemOffered.sku === selectedSkuId && item.seller.identifier === sellerId,
			)?.quantity ?? 0;

		const next = await addItem(product, selectedSkuId, availableQuantity, {
			categories: getCategoriesFromBreadcrumb({ breadcrumbList, cutLastLevel: true }),
		});

		const quantityAfter =
			next.items.find(
				(item) => item.itemOffered.sku === selectedSkuId && item.seller.identifier === sellerId,
			)?.quantity ?? 0;

		if (quantityAfter > quantityBefore) {
			setCartVisible(true);
		}
	};

	const button = (
		<Button
			className={twMerge(
				'bg-success-700 hover:bg-success-600 flex h-12 w-full items-center justify-center gap-2 font-bold text-white transition-colors lg:max-w-[392px]',
				className,
			)}
			{...props}
			loading={isSyncing}
			onClick={handleAddToCart}
		>
			<Icon id="Bag" size={22} />
			Comprar
		</Button>
	);

	if (!sizePopover) return button;

	return (
		<div className="relative">
			{button}

			{isSizePopoverOpen && product && (
				<>
					<div
						aria-hidden
						className="fixed inset-0 z-40 bg-black/20"
						onClick={() => setIsSizePopoverOpen(false)}
					/>
					<div
						role="dialog"
						aria-label="Escolha seu tamanho"
						className="absolute top-full right-0 left-0 z-50 mt-3 rounded-2xl bg-white px-6 py-5 shadow-[0_4px_24px_rgba(0,0,0,0.16)] sm:right-6 sm:left-3"
					>
						<div className="mb-3 flex items-start justify-between gap-4">
							<p className="text-neutral-0 text-base font-bold">Escolha seu tamanho:</p>
							<button
								type="button"
								aria-label="Fechar"
								onClick={() => setIsSizePopoverOpen(false)}
								className="text-neutral-0 -m-1 grid h-8 w-8 shrink-0 place-content-center"
							>
								<Icon id="XMark" width={22} height={22} />
							</button>
						</div>
						<SizeOptions product={product} rounded onSelected={() => setIsSizePopoverOpen(false)} />
					</div>
				</>
			)}
		</div>
	);
};
