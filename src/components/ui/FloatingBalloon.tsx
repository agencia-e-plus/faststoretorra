import {
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
	type CSSProperties,
	type PointerEventHandler,
	type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { twMerge } from 'tailwind-merge';

import styles from './FloatingBalloon.module.scss';

export type FloatingBalloonPlacement = 'top' | 'bottom' | 'bottomLeft' | 'left';

interface Props {
	text: string;
	open: boolean;
	placement?: FloatingBalloonPlacement;
	showOnHover?: boolean;
	fitContent?: boolean;
	/** Renders in document flow (PDP). Floating + portal stay the default for overlays. */
	inline?: boolean;
	className?: string;
	children: ReactNode;
	onPointerDown?: PointerEventHandler<HTMLDivElement>;
}

const GAP = 10;

const getBalloonStyle = (rect: DOMRect, placement: FloatingBalloonPlacement): CSSProperties => {
	switch (placement) {
		case 'bottomLeft':
			return {
				top: rect.bottom + GAP,
				left: rect.left + rect.width / 2,
				transform: 'translate(-70%, 0)',
			};
		case 'bottom':
			return {
				top: rect.bottom + GAP,
				left: rect.left + rect.width / 2,
				transform: 'translate(-50%, 0)',
			};
		case 'left':
			return {
				top: rect.top + rect.height / 2,
				left: rect.left - GAP,
				transform: 'translate(-100%, -50%)',
			};
		default:
			return {
				top: rect.top - GAP,
				left: rect.left + rect.width / 2,
				transform: 'translate(-50%, -100%)',
			};
	}
};

export const FloatingBalloon = ({
	text,
	open,
	placement = 'top',
	showOnHover = false,
	fitContent = false,
	inline = false,
	className,
	children,
	onPointerDown,
}: Props) => {
	const anchorRef = useRef<HTMLDivElement>(null);
	const [hovered, setHovered] = useState(false);
	const [mounted, setMounted] = useState(false);
	const [balloonStyle, setBalloonStyle] = useState<CSSProperties>();
	const visible = Boolean(text) && (open || (showOnHover && hovered));

	useEffect(() => {
		setMounted(true);
	}, []);

	useLayoutEffect(() => {
		if (!visible || inline) return;

		const update = () => {
			const rect = anchorRef.current?.getBoundingClientRect();
			if (!rect) return;
			setBalloonStyle(getBalloonStyle(rect, placement));
		};

		update();

		const anchor = anchorRef.current;
		const observer = anchor ? new ResizeObserver(update) : null;
		if (anchor) observer?.observe(anchor);

		window.addEventListener('scroll', update, true);
		window.addEventListener('resize', update);

		return () => {
			observer?.disconnect();
			window.removeEventListener('scroll', update, true);
			window.removeEventListener('resize', update);
		};
	}, [inline, visible, placement, text]);

	const balloon = text ? (
		<div
			className={twMerge(styles.balloon, styles[placement], inline && styles.inline, visible && styles.open)}
			style={inline ? undefined : balloonStyle}
			role="status"
		>
			{text}
		</div>
	) : null;

	return (
		<div
			ref={anchorRef}
			className={twMerge(
				styles.anchor,
				(fitContent || inline) && styles.fitContent,
				inline && styles.stack,
				className,
			)}
			onPointerDown={onPointerDown}
			onPointerEnter={() => {
				if (showOnHover) setHovered(true);
			}}
			onPointerLeave={() => {
				if (showOnHover) setHovered(false);
			}}
		>
			{children}
			{inline ? (visible ? balloon : null) : mounted && balloon ? createPortal(balloon, document.body) : null}
		</div>
	);
};
