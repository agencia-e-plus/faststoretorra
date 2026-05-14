import { useEffect, useMemo, useState } from 'react';

export type UsePriceRangeArgs = {
	min: number;
	max: number;
	from?: number;
	to?: number;
};

/**
 * Dual-thumb range state (ported from Deco `usePriceRange`, without Preact signals).
 * `applied` mirrors whether the user has diverged from the full span or an explicit from/to was set.
 */
export function usePriceRange({ min, max, from, to }: UsePriceRangeArgs) {
	const MIN = Math.floor(min);
	const MAX = Math.ceil(max);
	const diff = MAX - MIN;

	const [valueA, setValueA] = useState(() => (diff === 0 ? MIN : (from ?? MIN)));
	const [valueB, setValueB] = useState(() => (diff === 0 ? MAX : (to ?? MAX)));
	const [applied, setApplied] = useState(() => typeof from === 'number' || typeof to === 'number');

	useEffect(() => {
		if (diff === 0) {
			setValueA(MIN);
			setValueB(MAX);
			setApplied(typeof from === 'number' || typeof to === 'number');
			return;
		}
		setValueA(from ?? MIN);
		setValueB(to ?? MAX);
		setApplied(typeof from === 'number' || typeof to === 'number');
	}, [MIN, MAX, diff, from, to]);

	useEffect(() => {
		if (!applied && (valueA !== MIN || valueB !== MAX)) {
			setApplied(true);
		}
	}, [applied, valueA, valueB, MIN, MAX]);

	const { valueMin, valueMax, leftPercent, rightPercent } = useMemo(() => {
		const valueMin = Math.min(valueA, valueB);
		const valueMax = Math.max(valueA, valueB);
		if (diff === 0) {
			return { valueMin, valueMax, leftPercent: 0, rightPercent: 0 };
		}
		return {
			valueMin,
			valueMax,
			leftPercent: ((valueMin - MIN) * 100) / diff,
			rightPercent: ((valueMax - MIN) * 100) / diff,
		};
	}, [valueA, valueB, MIN, diff]);

	return {
		MIN,
		MAX,
		valueA,
		valueB,
		setValueA,
		setValueB,
		valueMin,
		valueMax,
		leftPercent,
		rightPercent,
		applied,
	};
}
