import { useCart } from '../../../../hooks/useCart';
import { useOrderFormTotalsStore } from '../../../../hooks/useOrderFormTotalsStore';
import { useSyncOrderFormTotals } from '../../../../hooks/useMasterdataCoupons';
import { useUI } from '../../../../hooks/useUI';
import { useShippingStore } from '../../../../hooks/useShippingStore';
import { formatPrice } from '../../../../sdk/format';
import { Button } from '../../../ui/Button';
import { Drawer } from '../../../ui/Drawer';
import { Icon } from '../../../ui/Icon';
import { CartButton } from './CartButton';
import CartItem from './CartItem';
import { Coupon } from './Coupon';
import { FreeShippingBar } from './FreeShippingBar';
import { ShippingSimulationMinicart } from './ShippingSimulationMinicart';
import { Loader } from '../../../ui/Loader';
import { twMerge } from 'tailwind-merge';

export interface CartBodyProps {
	loading?: boolean;
	locale?: string;
	currency?: string;
	freeShippingTarget?: number;
	checkoutHref?: string;
	couponMessages?: string;
}

export const CartBody = ({
	loading,
	freeShippingTarget,
	checkoutHref = '/checkout',
	couponMessages,
	locale,
	currency,
}: CartBodyProps) => {
	const { cartVisible, setCartVisible } = useUI();
	const {
		items,
		total,
		discounts,
		subtotal,
		updateItemQuantityConfirmed,
		removeItemConfirmed,
		id: cartId,
	} = useCart();
	const shippingPrice = useShippingStore((state) => state.shippingPrice);
	const orderFormDiscounts = useOrderFormTotalsStore((state) => state.discounts);
	const orderFormItemsTotal = useOrderFormTotalsStore((state) => state.itemsTotal);
	const isSyncingTotals = useOrderFormTotalsStore((state) => state.isSyncing);

	useSyncOrderFormTotals(
		cartId,
		items.length > 0 ? items.map((item) => `${item.id}:${item.quantity}`).join('|') : '',
	);

	const localDiscounts = discounts !== 0 ? Math.abs(discounts) : 0;
	const couponDiscount = orderFormDiscounts != null && orderFormDiscounts > 0 ? orderFormDiscounts : 0;
	const hasOrderFormTotals = orderFormItemsTotal != null && orderFormItemsTotal > 0 && !isSyncingTotals;
	const displayDiscounts = hasOrderFormTotals
		? couponDiscount
		: couponDiscount > 0
			? couponDiscount
			: localDiscounts > 0
				? localDiscounts
				: 0;
	const netItemsTotal = hasOrderFormTotals
		? Math.max(0, orderFormItemsTotal - couponDiscount)
		: Math.max(0, subtotal - couponDiscount);

	const isEmpty = items.length === 0;
	// Shipping simulation expects the SKU id — cart `item.id` is a composite
	// (`sku::seller::…`) from ValidateCart and returns empty logisticsInfo.
	const shippingItems = items.map((item) => ({
		id: item.itemOffered.sku,
		seller: item.seller.identifier,
		quantity: item.quantity,
	}));
	const footerHeightClass = shippingPrice != null ? 'h-[280px]' : 'h-[270px]';

	const dismiss = () => {
		setCartVisible(false);
	};

	return (
		<Drawer open={cartVisible} onClose={dismiss} openMode="rtl" sideClassName="!bg-white desktop:!bg-transparent">
			<div className="desktop-max-h-[799px] flex h-dvh w-full max-w-[433px] flex-col items-center overflow-hidden bg-white">
				<div className="flex w-full shrink-0 items-center justify-between py-5 pr-[14px] pl-[19px]">
					<div className="flex items-center gap-2">
						<span className="font-lato text-neutral-0 text-sm">Minha Sacola</span>
						<CartButton />
					</div>
					<Button className="btn btn-ghost h-[48px] w-[70px]" onClick={dismiss}>
						<Icon id="ArrowLeftCircleCart" width={38} height={38} />
						<span className="sr-only">Fechar carrinho</span>
					</Button>
				</div>
				<div className="border-neutral-4 mx-auto w-full max-w-[375px] border-b md:max-w-[850px]" />
				{isEmpty ? (
					<div className="mt-[147px] flex max-w-[273px] flex-col items-center text-center">
						<Icon id="Bag" height={90} width={90} className="text-primary-700" />
						<span className="font-lato mt-[27px] text-2xl font-extrabold">Sua sacola está vazia!</span>
						<span className="font-lato mt-[14px] text-sm">
							Que tal aproveitar e conferir algumas ofertas e produtos da Torra?
						</span>
						<Button
							className="font-lato bg-success-700 hover:bg-success-600 mt-[38px] h-[48px] w-[250px] text-white"
							onClick={dismiss}
						>
							Continuar comprando
						</Button>
					</div>
				) : (
					<>
						{/* Free Shipping Bar */}
						<div className="w-full shrink-0 px-2 py-2">
							<FreeShippingBar total={subtotal} locale={locale} currency={currency} />
						</div>

						{/* Cart Items */}
						<ul className="divide-neutral-4 scrollbar divide-y-px flex min-h-0 w-full flex-1 flex-col gap-3 overflow-y-auto px-2 pb-4">
							{items.map((item) => (
								<li key={item.id}>
									<CartItem
										item={item}
										locale={locale}
										currency={currency}
										onUpdateQuantity={updateItemQuantityConfirmed}
										removeItem={removeItemConfirmed}
									/>
								</li>
							))}
						</ul>

						{/* Shipping simulation (minicart) placed above footer */}
						<div className="w-full shrink-0 bg-[#37375B] px-4 pt-[10px] pb-[10px]">
							<ShippingSimulationMinicart
								items={shippingItems}
								texts={{
									label: '',
									placeholder: 'Insira o seu CEP',
									button: 'Calcular',
									dontKnowCEP: 'Não sei meu CEP',
								}}
							/>
						</div>

						{/* Cart Footer */}
						<footer className={twMerge('bottom-0 z-50 w-full shrink-0 bg-[#f6f6f6]', footerHeightClass)}>
							{/* Compra */}
							<div
								className={twMerge(
									'flex flex-col gap-3 pt-4 pb-3 transition-opacity duration-200',
									isSyncingTotals && 'opacity-70',
								)}
							>
								<Coupon couponMessages={couponMessages} currency={currency} locale={locale} />

								<div className="text-neutral-1 flex w-full justify-between px-4 text-sm">
									<span>Valor da compra:</span>
									<span>{formatPrice(total, currency, locale)}</span>
								</div>

								{!!displayDiscounts && (
									<div className="flex items-center justify-between px-4">
										<span className="text-success-700 text-sm">Descontos:</span>
										<span className="text-success-700 text-sm">
											{formatPrice(displayDiscounts, currency, locale)}
										</span>
									</div>
								)}

								{shippingPrice != null && (
									<div className="text-neutral-1 flex w-full justify-between px-4 text-sm">
										<span>Entrega:</span>
										<span>{formatPrice(shippingPrice, currency, locale)}</span>
									</div>
								)}
							</div>

							{/* Subtotal */}
							<div
								className={twMerge(
									'mx-4 flex flex-col items-end justify-end gap-2 transition-opacity duration-200',
									isSyncingTotals && 'opacity-70',
								)}
							>
								<div className="text-neutral-0 flex w-full items-center justify-between font-bold">
									<span className="flex items-center gap-2">
										Subtotal
										{isSyncingTotals && (
											<Loader className="loading-xs text-neutral-2" aria-hidden />
										)}
									</span>
									<span>{formatPrice(netItemsTotal + (shippingPrice ?? 0), currency, locale)}</span>
								</div>
								{isSyncingTotals && (
									<span className="text-neutral-2 w-full text-right text-xs">
										Atualizando valores…
									</span>
								)}
							</div>

							<div className="mt-[9px] flex flex-col items-center gap-4 px-4 pb-[26px]">
								<a className="inline-block w-full" href={checkoutHref}>
									<Button
										data-deco="buy-button"
										className="btn-block bg-success-700 hover:bg-success-600 h-[48px] text-white"
										disabled={loading || isEmpty}
										onClick={() => {
											// sendEvent({
											// 	name: 'begin_checkout',
											// 	params: {
											// 		currency,
											// 		value: total - discounts,
											// 		items: items
											// 			.map((_, index) => itemToAnalyticsItem(index))
											// 			.filter((x): x is AnalyticsItem => Boolean(x)),
											// 	},
											// });
										}}
									>
										Fechar pedido
									</Button>
								</a>
								<Button
									type="button"
									className="text-neutral-2 h-full text-center underline"
									onClick={dismiss}
								>
									Continuar comprando
								</Button>
							</div>
						</footer>
					</>
				)}
			</div>
		</Drawer>
	);
};
