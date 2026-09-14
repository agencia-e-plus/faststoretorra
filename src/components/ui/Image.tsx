import NextImage from 'next/image';
import type { ImageProps } from 'next/image';
import { forwardRef } from 'react';

export type Props = ImageProps & {
	fetchPriority?: 'high' | 'low' | 'auto';
};

export const Image = forwardRef<HTMLImageElement, Props>(
	({ alt = 'Imagem - Lojas Torra', fetchPriority, priority, loading, style, ...props }, ref) => {
		const eager = priority === true || fetchPriority === 'high';

		return (
			<NextImage
				ref={ref}
				{...props}
				alt={alt}
				priority={priority}
				fetchPriority={fetchPriority}
				loading={loading ?? (eager ? 'eager' : undefined)}
				style={{ height: 'auto', ...style }}
			/>
		);
	},
);
