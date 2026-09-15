import type { SVGProps } from 'react';
import { extraIcons, icons, type AvailableIcons } from './IconTypes';

const extraIconNames = new Set<string>(extraIcons);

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
	// O sprite externo não expõe <title>, então um ícone sem rótulo próprio nunca contribui com
	// nome acessível — só polui a árvore de acessibilidade. Nesse caso marcamos como decorativo.
	// Quem passa role/aria-label/aria-labelledby mantém o comportamento explícito.
	const isDecorative =
		otherProps.role === undefined &&
		otherProps['aria-label'] === undefined &&
		otherProps['aria-labelledby'] === undefined &&
		otherProps['aria-hidden'] === undefined;

	// Catálogo dividido: só o sprite realmente usado pela página é baixado.
	const spritePath = extraIconNames.has(id) ? '/sprites-extra.svg' : '/sprites-ui.svg';

	return (
		<svg
			{...otherProps}
			width={width ?? size}
			height={height ?? size}
			strokeWidth={strokeWidth}
			{...(isDecorative ? { 'aria-hidden': true, focusable: false } : null)}
		>
			<use href={`${spritePath}#${id}`} />
		</svg>
	);
};
