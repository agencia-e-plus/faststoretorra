import { FormEvent, useEffect, useRef, useState } from 'react';

import { useSession_unstable as useSession } from '@faststore/core/experimental';

import { useCart } from '../../../../hooks/useCart';
import {
	useApplyOrderFormCoupon,
	useMasterdataCouponCheck,
	useOrderFormCoupon,
} from '../../../../hooks/useMasterdataCoupons';
import { useOrderFormTotalsStore } from '../../../../hooks/useOrderFormTotalsStore';
import { formatPrice } from '../../../../sdk/format';
import { Button } from '../../../ui/Button';
import { Icon } from '../../../ui/Icon';
import { Modal } from '../../../ui/Modal';
import { RichText } from '../../../ui/RichText';

const COUPONS_ERRORS = new Set(['couponExpired', 'couponNotFound']);

const DEFAULT_COUPON_MESSAGES =
	'<h3><span style="font-size: 25px">Valide este cupom</span></h3><p><span style="font-size: 12px">Você está tentando usar um cupom específico Por favor, realize seu login e tente novamente:</span></p><p><br><a href="/login"><span style="font-size: 14px">Login / Cadastrar</span></a></p>';

export interface CouponProps {
	couponMessages?: string;
	currency?: string;
	locale?: string;
}

export const Coupon = ({ couponMessages = DEFAULT_COUPON_MESSAGES, currency, locale }: CouponProps) => {
	const [loading, setLoading] = useState(false);
	const [display, setDisplay] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [appliedCoupon, setAppliedCoupon] = useState<string | undefined>();
	const [showLoginModal, setShowLoginModal] = useState(false);

	const inputRef = useRef<HTMLInputElement | null>(null);
	const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	const { id: cartId, syncCartWithPlatform } = useCart();
	const { checkCouponExists } = useMasterdataCouponCheck();
	const { getCoupon } = useOrderFormCoupon();
	const { applyCoupon } = useApplyOrderFormCoupon();
	const session = useSession();
	const isLoggedIn = Boolean(session?.person?.id);
	const orderFormDiscounts = useOrderFormTotalsStore((state) => state.discounts);

	useEffect(() => {
		if (display && inputRef.current) {
			inputRef.current.focus();
		}
	}, [display]);

	useEffect(() => {
		return () => {
			if (timeoutRef.current) {
				clearTimeout(timeoutRef.current);
			}
		};
	}, []);

	// Hydrate from orderForm (Deco parity: cart.marketingData.coupon). Local state alone resets on reload.
	useEffect(() => {
		if (!cartId) {
			setAppliedCoupon(undefined);
			return;
		}

		let cancelled = false;

		void (async () => {
			try {
				const coupon = await getCoupon(cartId);
				if (!cancelled) {
					setAppliedCoupon(coupon ?? undefined);
				}
			} catch {
				// Keep UI usable if hydrate fails; user can still apply/remove.
			}
		})();

		return () => {
			cancelled = true;
		};
		// getCoupon identity can change; cartId is the meaningful dependency.
		// eslint-disable-next-line react-hooks/exhaustive-deps -- hydrate once per cart
	}, [cartId]);

	const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();

		const form = e.currentTarget;
		const input = form.elements.namedItem('coupon') as HTMLInputElement | null;
		const text = input?.value.trim() ?? '';

		if (!text) {
			setError('invalid');
			setDisplay(true);
			return;
		}

		if (timeoutRef.current) {
			clearTimeout(timeoutRef.current);
			timeoutRef.current = null;
		}

		try {
			setLoading(true);

			const couponExists = await checkCouponExists(text);

			if (couponExists && !isLoggedIn) {
				setError('login_required');
				setDisplay(true);

				if (timeoutRef.current) {
					clearTimeout(timeoutRef.current);
				}

				timeoutRef.current = setTimeout(() => {
					setShowLoginModal(true);
				}, 3000);

				return;
			}

			const synced = await syncCartWithPlatform();
			const orderFormId = synced.id;

			if (!orderFormId) throw new Error('Cart ID is not available');

			const result = await applyCoupon(orderFormId, text);
			const messages = result.messages ?? [];
			const couponMessage = messages.find(({ code }) => COUPONS_ERRORS.has(code ?? ''));

			if (couponMessage && !result.coupon) {
				setError('invalid');
				setDisplay(true);
				setAppliedCoupon(undefined);
			} else if (result.coupon) {
				setAppliedCoupon(result.coupon);
				setError(null);
				setDisplay(false);
			} else if (!text) {
				setAppliedCoupon(undefined);
				setError(null);
				setDisplay(false);
			} else {
				setError('invalid');
				setDisplay(true);
				setAppliedCoupon(undefined);
			}
		} catch {
			setError('invalid');
			setDisplay(true);
		} finally {
			setLoading(false);
		}
	};

	const handleRemove = async () => {
		try {
			setLoading(true);
			if (cartId) {
				await applyCoupon(cartId, '');
			}
			setAppliedCoupon(undefined);
			setError(null);
			setDisplay(false);
		} finally {
			setLoading(false);
		}
	};

	const formattedDiscount =
		orderFormDiscounts && orderFormDiscounts > 0 ? formatPrice(orderFormDiscounts, currency, locale) : null;

	return (
		<div className="flex items-start gap-[7px] px-4">
			{!appliedCoupon && (
				<div className="flex h-[34px] items-center">
					<button
						type="button"
						className="btn-ghost font-lato flex h-[20px] w-[153px] items-center gap-[3px] text-left text-sm leading-5 font-bold text-black not-italic underline"
						onClick={() => {
							setDisplay(true);
							setError(null);
						}}
					>
						<Icon id="SolarSaleLinear" height={20} width={20} strokeWidth={1} />
						Cupom de desconto:
					</button>
				</div>
			)}

			{appliedCoupon ? (
				<div className="flex w-full items-center gap-3">
					<span className="text-sm font-bold text-[#565554]">Cupom:</span>
					<span className="font-lato ml-2 text-sm leading-5 font-bold text-[#37BC8C] not-italic">
						{appliedCoupon}
					</span>
					<button
						type="button"
						className="flex h-[22px] w-[67px] shrink-0 flex-col justify-center rounded-[4px] bg-[#FF5101] text-sm text-white"
						onClick={handleRemove}
						disabled={loading}
					>
						Remover
					</button>
					{formattedDiscount && <span className="ml-auto text-sm text-[#565554]">{formattedDiscount}</span>}
				</div>
			) : (
				display && (
					<div className="flex flex-col">
						<form className="join flex items-center gap-[7px]" onSubmit={handleSubmit}>
							<input
								ref={inputRef}
								name="coupon"
								className={`input h-[34px] w-[139px] rounded-[4px] focus:outline-none ${error ? 'border border-[#FF0000]' : ''}`}
								type="text"
								placeholder="Cupom"
							/>
							<Button
								className="font-lato h-[34px] w-[96px] rounded-[4px] bg-[#FF5101] text-center text-sm leading-5 font-bold text-white not-italic"
								type="submit"
								loading={loading}
							>
								Aplicar
							</Button>
						</form>
						<div className="min-h-[16px] text-[12px] text-[#FF0000]">
							{error === 'login_required' ? (
								'Faça seu login para validar este cupom'
							) : error ? (
								'Cupom inválido'
							) : (
								<span className="invisible">Cupom inválido</span>
							)}
						</div>
					</div>
				)
			)}

			<Modal open={showLoginModal} onClose={() => setShowLoginModal(false)}>
				<div className="relative flex w-full max-w-[350px] items-center justify-center bg-white py-[15px]">
					<button
						type="button"
						className="absolute top-[9px] right-[5px] z-40 flex h-[27px] cursor-pointer items-center justify-end px-[5px] pt-[9px] pb-[6.33px]"
						onClick={() => setShowLoginModal(false)}
					>
						<Icon id="XMark" height={16} width={16} className="text-[#333333]" />
					</button>
					<div className="relative flex w-full shrink-0 flex-col items-center justify-end gap-[10px]">
						<div className="relative flex w-full shrink-0 flex-col items-center justify-center gap-[28px]">
							<svg
								xmlns="http://www.w3.org/2000/svg"
								width="113"
								height="53"
								viewBox="0 0 113 53"
								fill="none"
							>
								<path d="M0 9.87679V47.2551L113 52.998V0L0 9.87679Z" fill="#FF5200" />
								<path
									d="M37.4037 34.6307C33.6067 34.6307 31.3629 31.6602 31.3629 28.2937C31.3629 24.9519 33.582 22.0062 37.4037 22.0062C41.1515 22.0062 43.3952 24.9767 43.3952 28.2937C43.4199 31.6602 41.1515 34.6307 37.4037 34.6307ZM37.4037 17.6248C30.6479 17.6248 26.6536 22.7241 26.6536 28.2937C26.6536 33.888 30.6479 38.9873 37.4037 38.9873C44.1103 38.9873 48.1046 33.888 48.1046 28.2937C48.1046 22.7241 44.1103 17.6248 37.4037 17.6248Z"
									fill="white"
								/>
								<path
									d="M27.048 18.1445H13.1912V22.3774H17.7772V38.4674H22.4619V22.3774H27.048V18.1445Z"
									fill="white"
								/>
								<path
									d="M57.1288 28.9372H54.2687V22.1547H57.1288C59.4219 22.1547 60.704 23.3676 60.704 25.5459C60.6793 27.749 59.3972 28.9372 57.1288 28.9372ZM65.3394 25.4717C65.3394 21.5358 62.4546 18.1445 57.622 18.1445H49.6086V38.4674H54.244V32.8483H56.4138L60.0383 38.4674H65.3394L61.0738 31.9819C63.5641 30.868 65.3394 28.6897 65.3394 25.4717Z"
									fill="white"
								/>
								<path
									d="M88.1956 31.9077L90.6366 23.3181L92.9543 31.9077H88.1956ZM74.2648 28.9372H71.4047V22.1547H74.2648C76.5579 22.1547 77.84 23.3676 77.84 25.5459C77.84 27.749 76.5579 28.9372 74.2648 28.9372ZM93.1516 18.1445H88.2696L81.785 37.4278L78.2098 31.9819C80.7001 30.8433 82.4754 28.6897 82.4754 25.4717C82.4754 21.5358 79.5906 18.1445 74.7579 18.1445H66.7446V38.4674H71.38V32.8483H73.5498L77.1743 38.4674H86.2231L87.0861 35.7198H94.1132L95.0008 38.4674H100.129L93.1516 18.1445Z"
									fill="white"
								/>
							</svg>
							<div className="coupon-message flex w-full shrink-0 flex-col items-center gap-[12px]">
								<RichText content={couponMessages} />
							</div>
						</div>
					</div>
				</div>
			</Modal>
		</div>
	);
};
