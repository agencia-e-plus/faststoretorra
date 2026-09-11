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

export const Section = (props: SectionProps) => {
	const { mobile, desktop, className, style, ...htmlAttributes } = props;

	const marginStyle = {
		'--section-mt-mobile': mobile?.marginTop ?? DEFAULT_MOBILE_MARGIN_TOP,
		'--section-mb-mobile': mobile?.marginBottom ?? DEFAULT_MOBILE_MARGIN_BOTTOM,
		'--section-mt-desktop': desktop?.marginTop ?? DEFAULT_DESKTOP_MARGIN_TOP,
		'--section-mb-desktop': desktop?.marginBottom ?? DEFAULT_DESKTOP_MARGIN_BOTTOM,
	} as CSSProperties;

	return (
		<section
			data-section=""
			style={{ ...marginStyle, ...style }}
			className={twMerge('z-base relative', className)}
			{...htmlAttributes}
		/>
	);
};
