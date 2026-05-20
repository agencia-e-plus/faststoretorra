import { twMerge } from 'tailwind-merge';
import { Icon } from '../../../ui/Icon';
import { Button } from '../../../ui/Button';

interface Props {
	quantity: number;
	disabled?: boolean;
	loading?: boolean;
	variant?: 'checkout' | 'checkout2';
	handleUpdateQuantity: (quantity: number) => void;
}

function QuantitySelector({ handleUpdateQuantity, quantity, disabled, loading, variant }: Props) {
	const decrement = () => handleUpdateQuantity(quantity - 1);
	const increment = () => handleUpdateQuantity(quantity + 1);

	return (
		<div className="border-neutral-4 flex h-8 w-[97px] border">
			{/* - */}
			<Button
				type="button"
				aria-label={`Diminuir quantidade do produto para ${Math.max(0, quantity - 1)}`}
				className={twMerge('text-neutral-1 px-[10px] text-sm')}
				onClick={decrement}
				disabled={disabled || quantity === 0}
				loading={loading}
			>
				<Icon
					id="CheckoutMinus"
					width={14}
					height={2}
					className={twMerge(
						'hidden duration-200 sm:block',
						quantity === 0 ? 'text-neutral-3' : 'text-neutral-1',
					)}
				/>
				<Icon id="CheckoutMobileMinus" width={26} height={26} className="sm:hidden" strokeWidth={1} />
			</Button>

			{/* input de quantidade */}
			<input
				className="w-7 grow text-center text-xs"
				type="number"
				inputMode="numeric"
				pattern="[0-9]*"
				min={1}
				value={quantity}
				disabled={disabled}
				onBlur={(e) => handleUpdateQuantity(e.currentTarget.valueAsNumber)}
				maxLength={3}
				size={3}
			/>

			{/* + */}
			<Button
				type="button"
				aria-label={`Aumentar quantidade do produto para ${quantity + 1} unidades`}
				className={twMerge(
					'text-neutral-1 px-[10px]',
					variant === 'checkout' && 'text-sm font-extrabold',
					variant === 'checkout2' && 'bg-[#F4F4F4]',
				)}
				onClick={increment}
				disabled={disabled}
				loading={loading}
			>
				<Icon
					id="CheckoutPlus"
					width={14}
					height={12.5}
					className={twMerge(
						'hidden duration-200 sm:block',
						quantity === 0 ? 'text-neutral-3' : 'text-neutral-1',
					)}
				/>
				<Icon id="CheckoutMobilePlus" width={26} height={26} strokeWidth={1} className="sm:hidden" />
			</Button>
		</div>
	);
}

export default QuantitySelector;
