import { twMerge } from 'tailwind-merge';
import { formatPrice } from '../../sdk/format';
import { Icon } from './Icon';

type Props = {
	value: number;
	max: number;
	currency?: string;
	locale?: string;
	styles?: {
		container?: React.CSSProperties;
		bar?: React.CSSProperties;
		dot?: React.CSSProperties;
	};
	variant?: 'checkout' | 'isCheckoutLayout2';
};

export function ProgressBar({ value, max, currency, locale, styles, variant }: Props) {
	const proportion = value / max;
	const percent = Math.min(100, proportion * 100);
	const left = `${Math.floor(percent)}%`;
	const isCheckout = variant === 'checkout' || variant === 'isCheckoutLayout2';
	const isCheckoutLayout2 = variant === 'isCheckoutLayout2';

	const { container, bar, dot } = styles ?? {};

	return (
		<div
			className={twMerge(
				'relative flex w-full items-center',
				isCheckoutLayout2 && 'mt-9 justify-center gap-[14px] max-sm:px-4',
				value >= max && isCheckoutLayout2 && 'mt-3!',
			)}
		>
			<div
				className={twMerge(
					'relative flex h-[6px] w-full items-center bg-[#e2e2e2]',
					isCheckoutLayout2 && 'max-sm:max-w-[265px]!',
				)}
				style={container}
			>
				{/* Bar */}
				<div className="h-full bg-[#1e1f44]" style={{ ...bar, width: left }} />

				{/* Dot */}
				{variant === 'isCheckoutLayout2' ? (
					<div className="absolute left-0 flex w-8 -translate-x-1/2 flex-col items-center" style={{ left }}>
						{value < max && (
							<span className="text-secondary-700 absolute -top-3 text-xs font-bold">
								{formatPrice(value, currency, locale)}
							</span>
						)}

						<Icon className="left-0 h-8 w-8" id="TruckCheckout" />
					</div>
				) : (
					<span
						className="absolute left-0 -translate-x-1/2 rounded-full bg-[#1e1f44]"
						style={{ ...dot, left }}
					/>
				)}

				{/* Current value */}
				{value < max && variant !== 'isCheckoutLayout2' && (
					<span
						className='text-neutral-2 data-[checkout="true"]:text-secondary-700 absolute bottom-[calc(100%+8px)] -translate-x-1/2 text-xs data-[checkout="true"]:font-bold data-[position-left="true"]:-translate-x-full'
						data-checkout={isCheckout}
						data-position-left={value > max * 0.7}
						style={{ left }}
					>
						{formatPrice(value, currency, locale)}
					</span>
				)}

				{!isCheckoutLayout2 && (
					<span className={twMerge('text-neutral-2 font-lato absolute top-[calc(100%+8px)] right-0 text-xs')}>
						{value >= max ? (
							<span
								className='data-[checkout="true"]:text-primary-700 font-bold'
								data-checkout={isCheckout}
							>
								Frete grátis!
							</span>
						) : (
							<span
								className='data-[checkout="true"]:text-primary-700 data-[checkout="true"]:font-bold'
								data-checkout={isCheckout}
							>
								{formatPrice(max, currency, locale)}
							</span>
						)}
					</span>
				)}

				{isCheckoutLayout2 && value >= max && (
					<span
						className={twMerge(
							'text-neutral-2 font-lato absolute top-[calc(100%+3px)] right-0 translate-x-1/2 text-xs',
						)}
					>
						<span className='data-[checkout="true"]:text-primary-700 font-bold' data-checkout={isCheckout}>
							Frete grátis!
						</span>
					</span>
				)}
			</div>

			{/* Total value */}

			{isCheckoutLayout2 && value < max && (
				<span
					className={twMerge(
						'text-neutral-2 font-lato top-[calc(100%+8px)] right-0 text-xs',
						variant === 'isCheckoutLayout2' ? '' : 'absolute',
					)}
				>
					<span
						className='data-[checkout="true"]:text-primary-700 data-[checkout="true"]:font-bold'
						data-checkout={isCheckout}
					>
						{formatPrice(max, currency, locale)}
					</span>
				</span>
			)}
		</div>
	);
}
