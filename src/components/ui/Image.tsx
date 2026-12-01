import NextImage from 'next/image';
import type { ImageProps } from 'next/image';
import { forwardRef } from 'react';

import { optimizeDecoimsUrl } from '../../utils/decoimsImage';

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
	(
		{
			alt = 'Imagem - Lojas Torra',
			fetchPriority,
			priority,
			loading,
			style,
			src,
			unoptimized,
			quality = 90,
			...props
		},
		ref,
	) => {
		const eager = priority === true || fetchPriority === 'high';
		const decoims = isDecoimsSrc(src);

		return (
			<NextImage
				ref={ref}
				{...props}
				src={
					decoims && typeof src === 'string' && typeof props.width === 'number'
						? (optimizeDecoimsUrl(src, {
								width: props.width,
								height: typeof props.height === 'number' ? props.height : undefined,
								quality: 'original',
							}) ?? src)
						: src
				}
				alt={alt}
				priority={priority}
				fetchPriority={fetchPriority}
				loading={loading ?? (eager ? 'eager' : undefined)}
				// Proxy decoims já entrega o arquivo final — evita /_next/image no host errado.
				unoptimized={unoptimized || decoims}
				quality={quality}
				style={{ height: 'auto', ...style }}
			/>
		);
	},
);
