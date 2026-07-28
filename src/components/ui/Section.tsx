import React, { CSSProperties, HTMLAttributes } from 'react';
import { useDevice } from '../../hooks/useDevice';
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

// Shape actually configurable through the CMS — `SectionProps` above extends
// `HTMLAttributes`, which TS-schema inference would otherwise expand
// wholesale. Sections that want section-level config in their CMS schema
// should type that field as `SectionCmsProps`, not `SectionProps`.
/** @title Propriedades da seção */
export interface SectionCmsProps {
	/**
	 * @title Margens mobile
	 * @description Margens da seção para dispositivos móveis
	 */
	mobile?: {
		/**
		 * @title Margem superior
		 * @default 0px
		 */
		marginTop?: string;
		/**
		 * @title Margem inferior
		 * @default 0px
		 */
		marginBottom?: string;
	};
	/**
	 * @title Margens desktop
	 * @description Margens da seção para dispositivos desktop
	 */
	desktop?: {
		/**
		 * @title Margem superior
		 * @default 0px
		 */
		marginTop?: string;
		/**
		 * @title Margem inferior
		 * @default 0px
		 */
		marginBottom?: string;
	};
}

export const Section = (props: SectionProps) => {
	const { mobile, desktop, className, ...htmlAttributes } = props;
	const { isMobile } = useDevice();

	const marginTop = isMobile
		? (mobile?.marginTop ?? DEFAULT_MOBILE_MARGIN_TOP)
		: (desktop?.marginTop ?? DEFAULT_DESKTOP_MARGIN_TOP);

	const marginBottom = isMobile
		? (mobile?.marginBottom ?? DEFAULT_MOBILE_MARGIN_BOTTOM)
		: (desktop?.marginBottom ?? DEFAULT_DESKTOP_MARGIN_BOTTOM);

	return (
		<section
			style={{ marginTop, marginBottom }}
			className={twMerge('z-base relative', className)}
			{...htmlAttributes}
		/>
	);
};

export const SectionSchema: SchemaObject<SectionProps> = {
	type: 'object',
	title: 'Propriedades da seção',
	properties: {
		mobile: {
			type: 'object',
			title: 'Margens mobile',
			description: 'Margens da seção para dispositivos móveis',
			properties: {
				marginTop: {
					type: 'string',
					title: 'Margem superior',
					default: DEFAULT_MOBILE_MARGIN_TOP,
				},
				marginBottom: {
					type: 'string',
					title: 'Margem inferior',
					default: DEFAULT_MOBILE_MARGIN_BOTTOM,
				},
			},
		},
		desktop: {
			type: 'object',
			title: 'Margens desktop',
			description: 'Margens da seção para dispositivos desktop',
			properties: {
				marginTop: {
					type: 'string',
					title: 'Margem superior',
					default: DEFAULT_DESKTOP_MARGIN_TOP,
				},
				marginBottom: {
					type: 'string',
					title: 'Margem inferior',
					default: DEFAULT_DESKTOP_MARGIN_BOTTOM,
				},
			},
		},
	},
};
