import { twMerge } from 'tailwind-merge';
import { Product, getLowStockMessage, getProductSizes, isLowStock } from '../../../../sdk/vtex/product';
import { SIZE_ORDER } from '../../../../constants';
import { usePDPContext } from '../../../../hooks/usePDPContext';
import { Button } from '../../../ui/Button';
import { FloatingBalloon } from '../../../ui/FloatingBalloon';
import { useUI } from '../../../../hooks/useUI';
import { SizeAlert } from './SizeAlert';
import { useEffect, useRef, useState } from 'react';

const MAX_ITEMS_QUANTITY = 8;

type VariantSelectorProps = {
	product: Product;
	/** Versão 2 da PDP: tamanhos em círculo. */
	rounded?: boolean;
};

const SizeItem = ({
	size,
	inStock,
	isSelected,
	onSelect,
	rounded,
}: {
	rounded?: boolean;
	size: string;
	inStock: boolean;
	isSelected: boolean;
	onSelect: () => void;
}) => {
	return (
		<li>
			<Button
				onClick={onSelect}
				className={twMerge(
					'text-neutral-1 grid h-9 place-content-center border px-2 text-sm transition-all',
					inStock && !isSelected && 'border-neutral-4 hover:border-neutral-0',
					!inStock &&
						'text-neutral-3 border-neutral-3 after:bg-neutral-3 relative overflow-hidden border after:absolute after:top-0 after:right-0 after:h-px after:w-[150%] after:origin-right after:-rotate-45',
					inStock && isSelected && 'bg-primary-700 text-white',
					!inStock && isSelected && 'border-danger-500 border!',
					rounded && 'h-10 min-w-10 rounded-full px-1.5',
					rounded && inStock && isSelected && 'border-primary-700 text-primary-700 bg-white',
					rounded && !inStock && 'after:top-1/2 after:right-auto after:left-0 after:w-full after:origin-center',
				)}
			>
				{size}
			</Button>
		</li>
	);
};

export const VariantSelector = ({ product, rounded }: VariantSelectorProps) => {
	const { selectedSkuId, setSelectedSkuId, availableQuantity, isSkuCheckoutAvailable } = usePDPContext();
	const [lowStockTip, setLowStockTip] = useState<string>();
	const { showSizeAlert, setShowSizeAlert } = useUI();

	useEffect(() => {
		if (!selectedSkuId) {
			setLowStockTip(undefined);
			return;
		}

		if (typeof availableQuantity !== 'number') {
			setLowStockTip(undefined);
			return;
		}

		setLowStockTip(isLowStock(availableQuantity) ? getLowStockMessage(availableQuantity) : undefined);
	}, [availableQuantity, selectedSkuId]);
	const skuSelectorRef = useRef<HTMLDivElement>(null);
	const sizes = getProductSizes(product);

	useEffect(() => {
		if (showSizeAlert > 0) {
			skuSelectorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
		}
	}, [showSizeAlert]); // As a number, when set higher (Data.now) it will trigger the effect

	if (sizes.length === 0) return null;

	const sortedSizes = sizes.sort((t1, t2) => {
		const index1 = SIZE_ORDER.findIndex((size) => size === t1.size);
		const index2 = SIZE_ORDER.findIndex((size) => size === t2.size);
		return index1 - index2;
	});

	const overflow = sortedSizes.length > MAX_ITEMS_QUANTITY;

	return (
		<div ref={skuSelectorRef} className="flex flex-col gap-2">
			<div id="pdp-sku-selector" className="relative flex flex-col gap-y-2">
				<div className="text-xs [&>*:empty]:h-5">Escolha seu tamanho:</div>

				<div className="group flex flex-col gap-4">
					<FloatingBalloon text={lowStockTip ?? ''} open={Boolean(lowStockTip)} placement="bottom" inline>
						<ul
							data-overflow={overflow ? '' : undefined}
							className="flex w-fit max-w-full flex-wrap items-center gap-3 overflow-hidden group-has-[input:checked]:h-auto data-overflow:h-9"
						>
							{sortedSizes.map(({ size, inStock, skuId }) => {
								const isSelected = skuId === selectedSkuId;
								const checkoutAvailable = isSkuCheckoutAvailable(skuId);
								// Checkout wins both ways; catalog/IS only while the probe is loading.
								const sizeInStock = checkoutAvailable ?? inStock;
								const onSelect = () => {
									setSelectedSkuId(skuId);
									setShowSizeAlert(0);
								};

								return (
									<SizeItem
										key={`size-${size}`}
										size={size}
										inStock={sizeInStock}
										isSelected={isSelected}
										onSelect={onSelect}
										rounded={rounded}
									/>
								);
							})}
						</ul>
					</FloatingBalloon>

					{overflow && (
						<label className="text-neutral-1 cursor-pointer bg-white text-sm font-extrabold whitespace-nowrap underline select-none">
							<input type="checkbox" className="peer hidden" />
							<span className="peer-checked:hidden">Ver (+)</span>
							<span className="hidden peer-checked:inline">Ver (-)</span>
						</label>
					)}
				</div>
			</div>

			<SizeAlert />
		</div>
	);
};
