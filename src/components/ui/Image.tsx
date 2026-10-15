import NextImage from 'next/image';
import type { ImageProps } from 'next/image';
import { forwardRef } from 'react';

export type Props = ImageProps & {
	fetchPriority?: 'high' | 'low' | 'auto';
};

const DECOIMS_HOST = 'decoims.com';

/**
 * O loader global do FastStore manda qualquer URL fora de `vtexassets.com` para
 * `/_next/image`, e o otimizador só libera o host da conta. Imagens do Deco
 * precisam ir direto para a origem.
 */
function isDecoimsSrc(src: ImageProps['src']) {
	if (typeof src !== 'string') return false;

	try {
		const { hostname } = new URL(src);
		return hostname === DECOIMS_HOST || hostname.endsWith(`.${DECOIMS_HOST}`);
	} catch {
		return false;
	}
}

export const Image = forwardRef<HTMLImageElement, Props>(
	({ alt = 'Imagem - Lojas Torra', fetchPriority, priority, loading, style, src, unoptimized, ...props }, ref) => {
		const eager = priority === true || fetchPriority === 'high';

		return (
			<NextImage
				ref={ref}
				{...props}
				src={src}
				alt={alt}
				priority={priority}
				fetchPriority={fetchPriority}
				loading={loading ?? (eager ? 'eager' : undefined)}
				unoptimized={unoptimized || isDecoimsSrc(src)}
				style={{ height: 'auto', ...style }}
			/>
		);
	},
);
