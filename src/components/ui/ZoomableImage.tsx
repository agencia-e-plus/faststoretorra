import { HTMLAttributes, forwardRef, useEffect, useRef, useState } from 'react';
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

	const getMousePositionFromEvent = (clientX: number, clientY: number) => {
		if (!containerRectRef.current) return { xRatio: 0, yRatio: 0 };

		const { x: containerX, y: containerY, width, height } = containerRectRef.current;

		const x = clientX - containerX;
		const y = clientY - containerY;

		const xRatio = clamp(0, x / width, 1);
		const yRatio = clamp(0, y / height, 1);

		return { xRatio, yRatio };
	};

	const handleMouseMove = (event: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
		if (!containerRef.current) return;

		const clientX = 'clientX' in event ? event.clientX : event.touches[0].clientX;
		const clientY = 'clientY' in event ? event.clientY : event.touches[0].clientY;

		const { xRatio, yRatio } = getMousePositionFromEvent(clientX, clientY);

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
			className={twMerge('h-full w-full', 'hover:[&>img]:invisible', className)}
			ref={containerRef}
			onMouseMove={handleMouseMove}
			onTouchMove={handleMouseMove}
			style={{
				backgroundImage: `url(${props.src})`,
				backgroundPosition: 'center',
				backgroundSize: `${factor * 100}% ${factor * 100}%`,
			}}
		>
			<Image {...props} ref={imageRef} />
		</div>
	);
};
