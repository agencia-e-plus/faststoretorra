import { HTMLAttributes, useEffect, useRef, useState } from 'react';
import { Image, Props as ImageProps } from './Image';
import { twMerge } from 'tailwind-merge';

export interface ZoomableImageProps extends ImageProps {
	factor?: number;
	paddingThreshold?: number;
	containerAttributes?: HTMLAttributes<HTMLDivElement>;
}

export interface ContainerRect {
	x: number;
	y: number;
	width: number;
	height: number;
}

const HOVER_QUERY = '(hover: hover) and (pointer: fine)';

const clamp = (min: number, value: number, max: number) => Math.min(Math.max(value, min), max);

export const ZoomableImage = ({
	factor = 2,
	paddingThreshold = 20,
	containerAttributes,
	...props
}: ZoomableImageProps) => {
	const containerRef = useRef<HTMLDivElement>(null);
	const imageRef = useRef<HTMLImageElement>(null);
	const containerRectRef = useRef<ContainerRect>();
	const { className, ...rest } = containerAttributes ?? {};
	const [canHover, setCanHover] = useState(false);
	const [isPointerOver, setIsPointerOver] = useState(false);
	const [isZoomLoaded, setIsZoomLoaded] = useState(false);

	// O zoom precisa da mesma moldura da imagem visível, senão o enquadramento muda ao ampliar.
	const zoomSrc =
		typeof props.loader === 'function' && typeof props.src === 'string' && typeof props.width === 'number'
			? props.loader({ src: props.src, width: props.width * factor, quality: Number(props.quality) || undefined })
			: props.src;

	const isZoomVisible = canHover && isPointerOver && isZoomLoaded && typeof zoomSrc === 'string';

	useEffect(() => {
		const media = window.matchMedia(HOVER_QUERY);
		const sync = () => {
			setCanHover(media.matches);
			if (!media.matches) setIsPointerOver(false);
		};

		sync();
		media.addEventListener('change', sync);

		return () => media.removeEventListener('change', sync);
	}, []);

	/**
	 * O fundo ampliado só é baixado e pintado a partir do momento em que o ponteiro entra na
	 * imagem. No iPhone o toque dispara mouseenter; sem o guard de hover isso pinta o fundo a
	 * 200% no meio do swipe e some quando o dedo levanta — um flash de zoom.
	 */
	const handleMouseEnter = () => {
		if (!canHover) return;

		setIsPointerOver(true);

		if (isZoomLoaded || typeof zoomSrc !== 'string') return;

		const preloader = document.createElement('img');
		preloader.onload = () => setIsZoomLoaded(true);
		preloader.src = zoomSrc;
	};

	const getMousePositionFromEvent = (clientX: number, clientY: number) => {
		if (!containerRectRef.current) return { xRatio: 0, yRatio: 0 };

		const { x: containerX, y: containerY, width, height } = containerRectRef.current;

		const x = clientX - containerX;
		const y = clientY - containerY;

		const xRatio = clamp(0, x / width, 1);
		const yRatio = clamp(0, y / height, 1);

		return { xRatio, yRatio };
	};

	const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
		if (!canHover || !containerRef.current) return;

		// Slides fora da primeira posição do carrossel são medidos fora da tela no mount, e o
		// scroll horizontal do carrossel não dispara o scroll da janela — mede de novo a cada movimento.
		handleScroll();

		const { xRatio, yRatio } = getMousePositionFromEvent(event.clientX, event.clientY);

		containerRef.current.style.backgroundPosition = `${xRatio * 100}% ${yRatio * 100}%`;
	};

	const handleScroll = () => {
		if (!containerRef.current) return;
		const { x, y, width, height } = containerRef.current.getBoundingClientRect();

		containerRectRef.current = {
			x: Math.floor(x + paddingThreshold),
			y: Math.floor(y + paddingThreshold),
			width: width - paddingThreshold * 2,
			height: height - paddingThreshold * 2,
		};
	};

	useEffect(() => {
		window.addEventListener('scroll', handleScroll);

		handleScroll();

		return () => {
			window.removeEventListener('scroll', handleScroll);
		};
	}, []);

	return (
		<div
			{...rest}
			data-zoomable-image
			className={twMerge('h-full w-full overflow-hidden', className)}
			ref={containerRef}
			onMouseEnter={handleMouseEnter}
			onMouseLeave={() => setIsPointerOver(false)}
			onMouseMove={handleMouseMove}
			style={{
				backgroundImage: isZoomVisible ? `url(${zoomSrc})` : undefined,
				backgroundPosition: 'center',
				backgroundSize: `${factor * 100}% ${factor * 100}%`,
			}}
		>
			<Image
				{...props}
				ref={imageRef}
				className={twMerge('h-full w-full object-contain', props.className, isZoomVisible && 'invisible')}
				style={{ width: '100%', height: '100%', objectFit: 'contain', ...props.style }}
			/>
		</div>
	);
};
