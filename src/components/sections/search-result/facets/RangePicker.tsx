import type { ChangeEvent, CSSProperties, KeyboardEvent, PointerEvent } from 'react';
import { useCallback, useId } from 'react';
import { usePriceRange } from '../../../../hooks/usePriceRange';
import styles from './RangePicker.module.css';

export type RangePickerProps = {
	limits: { min: number; max: number };
	selected?: { from?: number; to?: number };
	formatValue: (n: number) => string;
	onValueCommit?: (min: number, max: number) => void;
};

const COMMIT_KEYS = new Set(['Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']);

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
			<div className={styles.root}>
				<p className="text-neutral-2 font-lato text-xs">{formatValue(MIN)}</p>
			</div>
		);
	}

	return (
		<div className={styles.root} data-applied={applied ? '' : undefined}>
			<div className={styles.track}>
				<div className={styles.trackBg} />
				<div className={styles.trackFill} style={fillStyle} />
				<div className={styles.sliders}>
					<input
						type="range"
						id={fromId}
						aria-label="Valor mínimo da faixa"
						min={MIN}
						max={MAX}
						step={0.1}
						value={valueA}
						className={styles.fromSlider}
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
						onChange={inputHandlerB}
						onPointerUp={handlePointerUp}
						onPointerCancel={handlePointerUp}
						onKeyUp={handleKeyUp}
					/>
				</div>
			</div>

			<div className={styles.labels}>
				<span>{formatValue(valueMin)}</span>
				<span>-</span>
				<span>{formatValue(valueMax)}</span>
			</div>
		</div>
	);
}
