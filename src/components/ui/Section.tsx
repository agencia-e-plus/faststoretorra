import React, { CSSProperties, HTMLAttributes } from 'react';
import { twMerge } from 'tailwind-merge';

export interface SectionProps extends HTMLAttributes<HTMLDivElement> {
	/**
	 * @title Margens mobile
	 * @default { marginTop: 0px, marginBottom: 0px }
	 */
	mobile?: Pick<CSSProperties, 'marginTop' | 'marginBottom'>;

	/**
	 * @title Margens desktop
	 * @default { marginTop: 0px, marginBottom: 0px }
	 */
	desktop?: Pick<CSSProperties, 'marginTop' | 'marginBottom'>;
}

const DEFAULT_MOBILE_MARGIN_TOP = '0px';
const DEFAULT_MOBILE_MARGIN_BOTTOM = '0px';

const DEFAULT_DESKTOP_MARGIN_TOP = '0px';
const DEFAULT_DESKTOP_MARGIN_BOTTOM = '0px';

const SPACING_STEPS: readonly number[] = [
	0, 2, 4, 6, 8, 10, 12, 14, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60, 64, 72, 80, 96,
] as const;

const MOBILE_MARGIN_TOP_CLASSES: readonly string[] = [
	'mt-0',
	'mt-0.5',
	'mt-1',
	'mt-1.5',
	'mt-2',
	'mt-2.5',
	'mt-3',
	'mt-3.5',
	'mt-4',
	'mt-5',
	'mt-6',
	'mt-7',
	'mt-8',
	'mt-9',
	'mt-10',
	'mt-11',
	'mt-12',
	'mt-13',
	'mt-14',
	'mt-15',
	'mt-16',
	'mt-18',
	'mt-20',
	'mt-24',
] as const;

const MOBILE_MARGIN_BOTTOM_CLASSES: readonly string[] = [
	'mb-0',
	'mb-0.5',
	'mb-1',
	'mb-1.5',
	'mb-2',
	'mb-2.5',
	'mb-3',
	'mb-3.5',
	'mb-4',
	'mb-5',
	'mb-6',
	'mb-7',
	'mb-8',
	'mb-9',
	'mb-10',
	'mb-11',
	'mb-12',
	'mb-13',
	'mb-14',
	'mb-15',
	'mb-16',
	'mb-18',
	'mb-20',
	'mb-24',
] as const;

const DESKTOP_MARGIN_TOP_CLASSES: readonly string[] = [
	'desktop:mt-0',
	'desktop:mt-0.5',
	'desktop:mt-1',
	'desktop:mt-1.5',
	'desktop:mt-2',
	'desktop:mt-2.5',
	'desktop:mt-3',
	'desktop:mt-3.5',
	'desktop:mt-4',
	'desktop:mt-5',
	'desktop:mt-6',
	'desktop:mt-7',
	'desktop:mt-8',
	'desktop:mt-9',
	'desktop:mt-10',
	'desktop:mt-11',
	'desktop:mt-12',
	'desktop:mt-13',
	'desktop:mt-14',
	'desktop:mt-15',
	'desktop:mt-16',
	'desktop:mt-18',
	'desktop:mt-20',
	'desktop:mt-24',
] as const;

const DESKTOP_MARGIN_BOTTOM_CLASSES: readonly string[] = [
	'desktop:mb-0',
	'desktop:mb-0.5',
	'desktop:mb-1',
	'desktop:mb-1.5',
	'desktop:mb-2',
	'desktop:mb-2.5',
	'desktop:mb-3',
	'desktop:mb-3.5',
	'desktop:mb-4',
	'desktop:mb-5',
	'desktop:mb-6',
	'desktop:mb-7',
	'desktop:mb-8',
	'desktop:mb-9',
	'desktop:mb-10',
	'desktop:mb-11',
	'desktop:mb-12',
	'desktop:mb-13',
	'desktop:mb-14',
	'desktop:mb-15',
	'desktop:mb-16',
	'desktop:mb-18',
	'desktop:mb-20',
	'desktop:mb-24',
] as const;

const toPixels = (value: CSSProperties['marginTop'] | CSSProperties['marginBottom'] | undefined): number => {
	if (typeof value === 'number') return value;
	if (typeof value !== 'string') return 0;

	const match = value.trim().match(/^(-?\d+(?:\.\d+)?)(px|rem)?$/);
	if (!match) return 0;

	const amount = Number(match[1]);
	return match[2] === 'rem' ? amount * 16 : amount;
};

const nearestSpacingIndex = (value: CSSProperties['marginTop'] | CSSProperties['marginBottom'] | undefined) => {
	const pixels = toPixels(value);
	return SPACING_STEPS.reduce(
		(nearestIndex, step, index) =>
			Math.abs(step - pixels) < Math.abs(SPACING_STEPS[nearestIndex] - pixels) ? index : nearestIndex,
		0,
	);
};

const responsiveMarginClasses = (
	mobile: Pick<CSSProperties, 'marginTop' | 'marginBottom'> | undefined,
	desktop: Pick<CSSProperties, 'marginTop' | 'marginBottom'> | undefined,
) => {
	const mobileTopIndex = nearestSpacingIndex(mobile?.marginTop ?? DEFAULT_MOBILE_MARGIN_TOP);
	const mobileBottomIndex = nearestSpacingIndex(mobile?.marginBottom ?? DEFAULT_MOBILE_MARGIN_BOTTOM);
	const desktopTopIndex = nearestSpacingIndex(desktop?.marginTop ?? DEFAULT_DESKTOP_MARGIN_TOP);
	const desktopBottomIndex = nearestSpacingIndex(desktop?.marginBottom ?? DEFAULT_DESKTOP_MARGIN_BOTTOM);

	return [
		MOBILE_MARGIN_TOP_CLASSES[mobileTopIndex],
		MOBILE_MARGIN_BOTTOM_CLASSES[mobileBottomIndex],
		DESKTOP_MARGIN_TOP_CLASSES[desktopTopIndex],
		DESKTOP_MARGIN_BOTTOM_CLASSES[desktopBottomIndex],
	];
};

export const Section = (props: SectionProps) => {
	const { mobile, desktop, className, ...htmlAttributes } = props;

	return (
		<section
			className={twMerge('z-base relative', responsiveMarginClasses(mobile, desktop), className)}
			{...htmlAttributes}
		/>
	);
};
