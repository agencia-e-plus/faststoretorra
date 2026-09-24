import { useState } from 'react';
import { twMerge } from 'tailwind-merge';
import { Icon } from '../../../ui/Icon';
import { Button } from '../../../ui/Button';
import { FloatingBalloon } from '../../../ui/FloatingBalloon';

interface Props {
	quantity: number;
	max?: number;
	disabled?: boolean;
	loading?: boolean;
	variant?: 'checkout' | 'checkout2';
	handleUpdateQuantity: (quantity: number) => void;
}

const MAX_QUANTITY_TIP = 'Quantidade máxima disponível atingida';

function QuantitySelector({ handleUpdateQuantity, quantity, max, disabled, loading, variant }: Props) {
	const [showMaxTip, setShowMaxTip] = useState(false);
	const atMax = max != null && quantity >= max;
	const decrement = () => handleUpdateQuantity(quantity - 1);
	const increment = () => {
		if (atMax) return;
		handleUpdateQuantity(quantity + 1);
	};
	const commitInput = (value: number) => {
		if (!Number.isFinite(value)) return;
		const next = max != null ? Math.min(value, max) : value;
		handleUpdateQuantity(next);
	};

	return (
		<div className="border-neutral-4 flex h-8 w-[97px] overflow-visible border">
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
					className={twMerge('duration-200', quantity === 0 ? 'text-neutral-3' : 'text-neutral-1')}
				/>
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
				onChange={() => {
					/* quantity commits on blur; controlled value needs onChange for React */
				}}
				onBlur={(e) => commitInput(e.currentTarget.valueAsNumber)}
				max={max}
				maxLength={3}
				size={3}
			/>

			{/* + */}
			<FloatingBalloon
				text={MAX_QUANTITY_TIP}
				open={atMax && showMaxTip}
				showOnHover={atMax}
				placement="bottomLeft"
				onPointerDown={(event) => {
					if (!atMax || event.pointerType === 'mouse') return;
					setShowMaxTip((open) => !open);
				}}
			>
				<Button
					type="button"
					aria-label={
						atMax ? MAX_QUANTITY_TIP : `Aumentar quantidade do produto para ${quantity + 1} unidades`
					}
					className={twMerge(
						'text-neutral-1 px-[10px]',
						atMax && 'pointer-events-none',
						variant === 'checkout' && 'text-sm font-extrabold',
						variant === 'checkout2' && 'bg-[#F4F4F4]',
					)}
					onClick={increment}
					disabled={disabled || atMax}
					loading={loading}
				>
					<Icon
						id="CheckoutPlus"
						width={14}
						height={12.5}
						className={twMerge(
							'duration-200',
							quantity === 0 || atMax ? 'text-neutral-3' : 'text-neutral-1',
						)}
					/>
				</Button>
			</FloatingBalloon>
		</div>
	);
}

export default QuantitySelector;
