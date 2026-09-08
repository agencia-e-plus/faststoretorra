import type { ChangeEvent, CSSProperties, KeyboardEvent, PointerEvent } from 'react';
import { useCallback, useId } from 'react';
import { usePriceRange } from '../../../../hooks/usePriceRange';

export type RangePickerProps = {
	limits: { min: number; max: number };
	selected?: { from?: number; to?: number };
	formatValue: (n: number) => string;
	onValueCommit?: (min: number, max: number) => void;
};

const COMMIT_KEYS = new Set(['Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']);
const RANGE_INPUT_CLASS_NAME =
	'absolute z-1 h-0 w-full pointer-events-none appearance-none bg-transparent [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-neutral-0 [&::-webkit-slider-thumb]:cursor-pointer [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-neutral-0 [&::-moz-range-thumb]:cursor-pointer';

export default function RangePicker({ limits, selected, formatValue, onValueCommit }: RangePickerProps) {
	const { min, max } = limits;
	const from = selected?.from;
	const to = selected?.to;

	const id = useId();
	const fromId = `${id}-from`;
	const toId = `${id}-to`;

	const { MIN, MAX, valueA, valueB, setValueA, setValueB, valueMin, valueMax, leftPercent, rightPercent, applied } =
		usePriceRange({ min, max, from, to });

	const inputHandlerA = useCallback(
		(e: ChangeEvent<HTMLInputElement>) => {
			setValueA(Number(e.target.value));
		},
		[setValueA],
	);

	const inputHandlerB = useCallback(
		(e: ChangeEvent<HTMLInputElement>) => {
			setValueB(Number(e.target.value));
		},
		[setValueB],
	);

	const readMinMaxFromDom = useCallback(
		(doc: Document | null) => {
			const fromEl = doc?.getElementById(fromId) as HTMLInputElement | null;
			const toEl = doc?.getElementById(toId) as HTMLInputElement | null;
			const a = fromEl ? Number(fromEl.value) : valueA;
			const b = toEl ? Number(toEl.value) : valueB;
			return { nextMin: Math.min(a, b), nextMax: Math.max(a, b) };
		},
		[fromId, toId, valueA, valueB],
	);

	const handleKeyUp = useCallback(
		(e: KeyboardEvent<HTMLInputElement>) => {
			if (!COMMIT_KEYS.has(e.key)) return;
			const { nextMin, nextMax } = readMinMaxFromDom(e.currentTarget.ownerDocument);
			onValueCommit?.(nextMin, nextMax);
		},
		[onValueCommit, readMinMaxFromDom],
	);

	const handlePointerUp = useCallback(
		(e: PointerEvent<HTMLInputElement>) => {
			const { nextMin, nextMax } = readMinMaxFromDom(e.currentTarget.ownerDocument);
			onValueCommit?.(nextMin, nextMax);
		},
		[onValueCommit, readMinMaxFromDom],
	);

	const fillStyle: CSSProperties =
		rightPercent > leftPercent
			? {
					background: `linear-gradient(90deg, var(--color-neutral-4, #ebebeb) ${leftPercent}%, var(--color-neutral-0, #222) ${leftPercent}%, var(--color-neutral-0, #222) ${rightPercent}%, var(--color-neutral-4, #ebebeb) ${rightPercent}%, var(--color-neutral-4, #ebebeb) 100%)`,
				}
			: {};

	if (Math.ceil(max) <= Math.floor(min)) {
		return (
			<div data-range-picker className="flex flex-col gap-3">
				<p className="text-neutral-2 font-lato text-xs">{formatValue(MIN)}</p>
			</div>
		);
	}

	return (
		<div data-range-picker data-applied={applied ? '' : undefined} className="flex flex-col gap-3">
			<div data-range-picker-track className="relative flex h-1 items-center justify-center">
				<div data-range-picker-track-bg className="bg-neutral-3 absolute h-full w-full" />
				<div data-range-picker-track-fill className="absolute h-full w-full" style={fillStyle} />
				<div data-range-picker-sliders className="relative h-1 w-full">
					<input
						type="range"
						id={fromId}
						aria-label="Valor mínimo da faixa"
						min={MIN}
						max={MAX}
						step={0.1}
						value={valueA}
						className={RANGE_INPUT_CLASS_NAME}
						onChange={inputHandlerA}
						onPointerUp={handlePointerUp}
						onPointerCancel={handlePointerUp}
						onKeyUp={handleKeyUp}
					/>
					<input
						type="range"
						id={toId}
						aria-label="Valor máximo da faixa"
						min={MIN}
						max={MAX}
						step={0.1}
						value={valueB}
						className={RANGE_INPUT_CLASS_NAME}
						onChange={inputHandlerB}
						onPointerUp={handlePointerUp}
						onPointerCancel={handlePointerUp}
						onKeyUp={handleKeyUp}
					/>
				</div>
			</div>

			<div className="font-lato text-neutral-1 flex justify-end gap-1 text-sm leading-5">
				<span>{formatValue(valueMin)}</span>
				<span>-</span>
				<span>{formatValue(valueMax)}</span>
			</div>
		</div>
	);
}
