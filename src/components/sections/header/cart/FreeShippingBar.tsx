import { twMerge } from 'tailwind-merge';
import { Icon } from '../../../ui/Icon';
import { formatPrice } from '../../../../sdk/format';
import { ProgressBar } from '../../../ui/ProgressBar';
import { useGlobalConfig } from '../../../../hooks/useGlobalConfig';

interface Props {
	total: number;
	locale?: string;
	currency?: string;
	variant?: 'checkout' | 'isCheckoutLayout2';
}

export const FreeShippingBar = ({ total, currency, locale, variant }: Props) => {
	const { freeShippingTarget } = useGlobalConfig();

	if (!freeShippingTarget || !Number.isFinite(freeShippingTarget) || !Number.isFinite(total)) {
		return null;
	}

	const remaining = freeShippingTarget - total;

	const isCheckout = variant === 'checkout' || variant === 'isCheckoutLayout2';
	const isCheckoutLayout2 = variant === 'isCheckoutLayout2';

	return (
		<div
			className={twMerge(
				'flex w-full flex-col items-center gap-2',
				isCheckoutLayout2 && 'bg-opacity-50 bg-neutral-4 border-neutral-4 border pt-4 pb-10',
			)}
		>
			<div
				className={twMerge(
					'text-primary flex items-center justify-center gap-2',
					isCheckoutLayout2 && 'gap-0',
					isCheckoutLayout2 && remaining <= 0 && 'w-full max-sm:items-start',
				)}
			>
				{remaining > 0 ? (
					<div className="text-info-200 flex flex-col items-center gap-2">
						<div
							className={twMerge(
								'flex items-center gap-x-3',
								isCheckout && 'text-sm lg:text-base',
								isCheckoutLayout2 && 'px-5 text-center lg:px-0',
							)}
						>
							{isCheckout && <Icon id="CheckoutBag" width={16} height={16} />}
							<strong className={twMerge('font-lato', isCheckoutLayout2 && 'max-sm:text-xs')}>
								Faltam{' '}
								<span className={isCheckout ? 'text-primary-700' : undefined}>
									{formatPrice(remaining, currency, locale)}
								</span>{' '}
								para {isCheckoutLayout2 && 'você'} ganhar{' '}
								<span className={isCheckout ? 'text-primary-700' : undefined}>frete grátis!</span>
							</strong>
						</div>
						<span className={twMerge('font-lato text-xs', isCheckoutLayout2 && 'hidden')}>
							*Apenas para fretes nas regiões Sul e Sudeste
						</span>
					</div>
				) : (
					<div
						className={twMerge(
							'flex flex-col items-center gap-y-4',
							isCheckoutLayout2 && 'relative flex-row! max-sm:items-start max-sm:justify-center',
						)}
					>
						{isCheckout && (
							<img
								src={'/checkout-gift.gif'}
								alt="freeShipping"
								width={75}
								height={70}
								className={twMerge(
									'translate-y-6',
									isCheckoutLayout2 && 'absolute top-2/4 left-0 -translate-y-2/4!',
								)}
							/>
						)}

						{isCheckout ? (
							<strong
								className={twMerge(
									'text-primary-700 text-xl font-bold',
									isCheckoutLayout2 && 'ml-14 max-sm:text-base sm:ml-[75px]',
								)}
							>
								Parabéns<span className="text-info-200">, você ganhou</span> frete grátis!
							</strong>
						) : (
							<span className="font-lato">Você ganhou frete grátis!</span>
						)}
					</div>
				)}
			</div>
			<div
				className={twMerge(
					'relative flex w-full flex-col items-end',
					variant === 'checkout'
						? 'max-w-[420px]'
						: isCheckoutLayout2
							? 'max-w-none pt-0'
							: 'max-w-[282px] pt-3',
					((remaining > 0 && !isCheckoutLayout2) || variant === 'checkout') &&
						'before:bg-neutral-3 before:absolute before:top-0 before:left-1/2 before:h-px before:w-[290px] before:-translate-x-1/2',
				)}
			>
				<ProgressBar
					value={total}
					max={freeShippingTarget}
					currency={currency}
					locale={locale}
					variant={variant}
					styles={{
						container: {
							height: '6px',
							backgroundColor: '#e2e2e2',
							borderRadius: '4px',
							marginTop: isCheckoutLayout2 ? '0px' : '12px',
							marginBottom: isCheckoutLayout2 ? '0px' : '32px',
							maxWidth: isCheckoutLayout2 ? '519px' : '',
						},
						bar: {
							backgroundColor: '#1e1f44',
							borderRadius: '4px',
							transitionDuration: '1000ms',
						},
						dot: {
							width: '12px',
							height: '12px',
							backgroundColor: '#1f1f46',
							transitionDuration: '1000ms',
						},
					}}
				/>
			</div>
		</div>
	);
};
