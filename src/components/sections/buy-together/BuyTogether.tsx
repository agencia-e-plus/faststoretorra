import { useEffect, useMemo, useRef, useState } from 'react';
import { twMerge } from 'tailwind-merge';
import { useCrossSellingProducts } from '../../../hooks/useCrossSellingProducts';
import { useCart } from '../../../hooks/useCart';
import { usePDPContext } from '../../../hooks/usePDPContext';
import { useUI } from '../../../hooks/useUI';
import { formatPrice } from '../../../sdk/format';
import { useViewItemList } from '../../../sdk/analytics/useViewItemList';
import { Product, getProductPricing, getProductSizes } from '../../../sdk/vtex/product';
import { Button } from '../../ui/Button';
import { Icon } from '../../ui/Icon';
import { Section, SectionProps } from '../../ui/Section';
import { BuyTogetherItem, BuyTogetherSlotState } from './BuyTogetherItem';

export interface BuyTogetherProps {
	sectionProps?: SectionProps;
}

const filterAvailableProducts = (products: Product[]) =>
	products.filter((item) => getProductSizes(item).some(({ inStock }) => inStock));

const excludeCurrentProduct = (products: Product[], currentProduct: Product) => {
	const currentProductGroupId = currentProduct.isVariantOf?.productGroupID;

	return products.filter((item) => item.isVariantOf?.productGroupID !== currentProductGroupId);
};

const getFirstAvailableSkuId = (product: Product) =>
	getProductSizes(product).find(({ inStock }) => inStock)?.skuId ?? null;

const getSlotPrice = (slot: BuyTogetherSlotState) => {
	const skuId = slot.selectedSkuId ?? getFirstAvailableSkuId(slot.activeProduct);
	if (!skuId) return 0;

	const { price } = getProductPricing(slot.activeProduct);
	return price;
};

const BUY_TOGETHER_LIST = { item_list_id: 'buy_together', item_list_name: 'Compre Junto' };

const getCrossSellingKey = (products: Product[]) =>
	products.map((item) => item.isVariantOf?.productGroupID ?? item.id).join(',');

export const BuyTogether = ({ sectionProps }: BuyTogetherProps) => {
	const { product, isLoading: isPdpLoading } = usePDPContext();
	const { products: showTogether = [], isLoading: isShowTogetherLoading } = useCrossSellingProducts(
		'showtogether',
		product,
	);
	const { products: suggestions = [], isLoading: isSuggestionsLoading } = useCrossSellingProducts(
		'suggestions',
		product,
	);

	const showTogetherKey = useMemo(() => getCrossSellingKey(showTogether), [showTogether]);
	const suggestionsKey = useMemo(() => getCrossSellingKey(suggestions), [suggestions]);
	const currentProductGroupId = product?.isVariantOf?.productGroupID;

	const { addItem, isSyncing } = useCart();
	const { setCartVisible } = useUI();
	const [slots, setSlots] = useState<BuyTogetherSlotState[]>([]);

	const isLoading = isPdpLoading || isShowTogetherLoading || isSuggestionsLoading;
	const sectionRef = useRef<HTMLDivElement>(null);
	// Slot 0 é o próprio produto da PDP — só as sugestões compõem a lista.
	const suggestedProducts = useMemo(() => slots.slice(1).map((slot) => slot.activeProduct), [slots]);

	useViewItemList(sectionRef, {
		products: suggestedProducts,
		listId: BUY_TOGETHER_LIST.item_list_id,
		listName: BUY_TOGETHER_LIST.item_list_name,
		listingKey: currentProductGroupId ?? '',
		isLoading,
	});

	useEffect(() => {
		if (!product) {
			setSlots([]);
			return;
		}

		let firstCrossSelling = filterAvailableProducts(excludeCurrentProduct(showTogether, product));
		let secondCrossSelling = filterAvailableProducts(excludeCurrentProduct(suggestions, product));

		if (firstCrossSelling.length === 0 && secondCrossSelling.length === 0) {
			setSlots([]);
			return;
		}

		if (firstCrossSelling.length === 0) {
			firstCrossSelling = secondCrossSelling;
			secondCrossSelling = [];
		}

		const nextSlots: BuyTogetherSlotState[] = [
			{
				productOptions: [product],
				activeProduct: product,
				selectedSkuId: null,
				productOptionIndex: 0,
			},
			{
				productOptions: firstCrossSelling,
				activeProduct: firstCrossSelling[0],
				selectedSkuId: null,
				productOptionIndex: 0,
			},
		];

		if (secondCrossSelling.length > 0) {
			nextSlots.push({
				productOptions: secondCrossSelling,
				activeProduct: secondCrossSelling[0],
				selectedSkuId: null,
				productOptionIndex: 0,
			});
		}

		setSlots(nextSlots);
	}, [currentProductGroupId, showTogetherKey, suggestionsKey]);

	const totalPrice = useMemo(() => slots.reduce((acc, slot) => acc + getSlotPrice(slot), 0), [slots]);

	const canBuy = slots.length > 0 && slots.every((slot) => slot.selectedSkuId);

	const updateSlot = (slotIndex: number, patch: Partial<BuyTogetherSlotState>) => {
		setSlots((current) => current.map((slot, index) => (index === slotIndex ? { ...slot, ...patch } : slot)));
	};

	const handleSelectSku = (slotIndex: number, nextProduct: Product, skuId: string) => {
		updateSlot(slotIndex, { activeProduct: nextProduct, selectedSkuId: skuId });
	};

	const handleCycleProduct = (slotIndex: number) => {
		setSlots((current) =>
			current.map((slot, index) => {
				if (index !== slotIndex || slot.productOptions.length <= 1) return slot;

				const nextIndex = (slot.productOptionIndex + 1) % slot.productOptions.length;
				const nextProduct = slot.productOptions[nextIndex];

				return {
					...slot,
					productOptionIndex: nextIndex,
					activeProduct: nextProduct,
					selectedSkuId: null,
				};
			}),
		);
	};

	const handleBuyAll = async () => {
		if (!canBuy || isSyncing) return;

		for (let slotIndex = 0; slotIndex < slots.length; slotIndex += 1) {
			const slot = slots[slotIndex];
			if (slot.selectedSkuId) {
				// Slot 0 (produto da PDP) herda a lista do `select_item` de origem.
				const analytics = slotIndex === 0 ? undefined : { ...BUY_TOGETHER_LIST, index: slotIndex - 1 };
				await addItem(slot.activeProduct, slot.selectedSkuId, undefined, analytics);
			}
		}

		setCartVisible(true);
	};

	if (isLoading || !product || slots.length === 0) {
		return null;
	}

	const hasThirdSlot = slots.length > 2;

	return (
		<Section {...sectionProps}>
			<div ref={sectionRef} className="mx-auto flex w-full max-w-[1220px] flex-col gap-6 px-4 md:px-0">
				<div className="flex flex-col items-center gap-y-1 max-sm:items-start lg:items-start">
					<h2 className="text-neutral-0 text-2xl font-bold">Aproveite e compre junto</h2>
					<span className="text-neutral-1">Para completar selecione o seu tamanho</span>
				</div>

				<div className="group/hover-buy-button flex h-fit flex-col items-center justify-between gap-4 lg:flex-row">
					<BuyTogetherItem
						slot={slots[0]}
						slotIndex={0}
						onSelectSku={handleSelectSku}
						onCycleProduct={handleCycleProduct}
					/>

					<div className="relative z-10 my-4 flex items-center justify-center">
						<Icon
							id="CheckoutBuyTogetherPlus"
							width={40}
							height={40}
							strokeWidth={1}
							className="md:absolute"
						/>
					</div>

					<BuyTogetherItem
						slot={slots[1]}
						slotIndex={1}
						onSelectSku={handleSelectSku}
						onCycleProduct={handleCycleProduct}
					/>

					{hasThirdSlot && slots[2] && (
						<>
							<div className="relative z-10 my-4 flex items-center justify-center">
								<Icon
									id="CheckoutBuyTogetherPlus"
									width={40}
									height={40}
									strokeWidth={1}
									className="md:absolute"
								/>
							</div>
							<BuyTogetherItem
								slot={slots[2]}
								slotIndex={2}
								onSelectSku={handleSelectSku}
								onCycleProduct={handleCycleProduct}
							/>
						</>
					)}

					<div className="relative z-10 my-4 flex items-center justify-center">
						<Icon
							id="CheckoutBuyTogetherEqual"
							width={40}
							height={40}
							strokeWidth={1}
							className="md:absolute"
						/>
					</div>

					<div className="bg-neutral-4/20 flex h-[375px] w-[300px] flex-col items-center justify-center p-10 max-lg:h-auto lg:self-start">
						<span className="text-neutral-0 text-lg">Compre tudo por</span>
						<strong className="text-primary-700 mt-1 text-2xl font-extrabold">
							{formatPrice(totalPrice)}
						</strong>

						<Button
							type="button"
							disabled={!canBuy || isSyncing}
							loading={isSyncing}
							data-has-two-items-selected={canBuy ? 'true' : 'false'}
							onClick={handleBuyAll}
							className={twMerge(
								'buy-together-buy-button text-neutral-1 outline-neutral-1 mt-6 h-12 w-full px-4 py-3 font-bold outline outline-1 transition-colors',
								'hover:bg-success-600 hover:text-white hover:outline-none',
								'hover:disabled:border-neutral-1 hover:disabled:text-neutral-1 hover:disabled:border hover:disabled:bg-[#DDD]',
							)}
						>
							Comprar tudo
						</Button>

						<span className="text-primary-700 mt-3 flex items-center gap-1 text-sm opacity-0 group-has-[.buy-together-buy-button[data-has-two-items-selected=false]:hover]/hover-buy-button:opacity-100">
							<Icon id="Alert" size={24} />
							<span className="whitespace-nowrap">Escolha uma opção antes de comprar</span>
						</span>
					</div>
				</div>
			</div>
		</Section>
	);
};
