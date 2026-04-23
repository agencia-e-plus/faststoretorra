import type { SVGProps } from 'react';
import { icons, type AvailableIcons } from './IconTypes';

export type { AvailableIcons } from './IconTypes';

export function isIcon(id?: string): id is AvailableIcons {
	return !!id && (icons as readonly string[]).includes(id);
}

export interface IconProps extends SVGProps<SVGSVGElement> {
	/**
	 * ID do símbolo no sprite. Consulte os ícones em /sprites.svg (gerado a partir de public/icons/*.svg).
	 *
	 * Exemplo: <Icon id="ChevronRight" />
	 */
	id: AvailableIcons;
	size?: number;
}

export const Icon = ({ id, strokeWidth = 16, size, width, height, ...otherProps }: IconProps) => {
	return (
		<svg {...otherProps} width={width ?? size} height={height ?? size} strokeWidth={strokeWidth}>
			<use href={`/sprites.svg#${id}`} />
		</svg>
	);
};

export const IconSchema: SchemaObject<IconProps> = {
	type: 'object',
	title: 'Ícone',
	properties: {
		id: {
			type: 'string',
			title: 'ID do ícone',
			enum: icons,
		},
	},
};
