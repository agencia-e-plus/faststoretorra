import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import { createPortal } from 'react-dom';
import { twMerge } from 'tailwind-merge';
import { productImageAlt, type Product } from '../../../../sdk/vtex/product';
import { resizeCatalogImage } from '../../../../utils/catalogImage';
import { Icon } from '../../../ui/Icon';

const WIDTH = 1200;
const HEIGHT = 1500;
const ZOOM = 2.5;

interface GalleryZoomModalV2Props {
	product: Product;
	/** Imagem aberta; `null` mantém o modal fechado. */
	index: number | null;
	onClose: () => void;
}

const ZoomIcon = ({ zoomed }: { zoomed: boolean }) => (
	<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
		<circle cx="11" cy="11" r="7" />
		<path d="M20 20l-4-4M8 11h6" strokeLinecap="round" />
		{!zoomed && <path d="M11 8v6" strokeLinecap="round" />}
	</svg>
);

/**
 * Zoom em tela cheia da galeria da PDP Versão 2: contador, setas (e swipe no mobile) para trocar
 * de foto e clique na foto para ampliar, com a área ampliada acompanhando o mouse.
 */
export const GalleryZoomModalV2 = ({ product, index, onClose }: GalleryZoomModalV2Props) => {
	const { image: images = [] } = product;
	const trackRef = useRef<HTMLDivElement>(null);
	const [current, setCurrent] = useState(index ?? 0);
	const [zoomed, setZoomed] = useState(false);
	const [origin, setOrigin] = useState('50% 50%');
	const open = index !== null;

	const goTo = (target: number, behavior: ScrollBehavior = 'smooth') => {
		const track = trackRef.current;
		if (!track || images.length === 0) return;
		const next = (target + images.length) % images.length;
		track.scrollTo({ left: next * track.clientWidth, behavior });
		setCurrent(next);
		setZoomed(false);
	};

	useLayoutEffect(() => {
		if (index !== null) goTo(index, 'auto');
	}, [index]);

	useEffect(() => {
		if (!open) return;

		const { overflow } = document.documentElement.style;
		document.documentElement.style.overflow = 'hidden';

		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') onClose();
			if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
				// Fase de captura: outros scripts da página engolem as setas antes de chegarem à janela.
				event.stopPropagation();
				goTo(event.key === 'ArrowLeft' ? current - 1 : current + 1);
			}
		};
		window.addEventListener('keydown', onKeyDown, true);

		return () => {
			document.documentElement.style.overflow = overflow;
			window.removeEventListener('keydown', onKeyDown, true);
		};
	}, [open, current, onClose]);

	if (!open || typeof document === 'undefined') return null;

	const handleScroll = () => {
		const track = trackRef.current;
		if (!track || !track.clientWidth) return;
		const next = Math.round(track.scrollLeft / track.clientWidth);
		if (next !== current) {
			setCurrent(next);
			setZoomed(false);
		}
	};

	const moveOrigin = (event: MouseEvent<HTMLImageElement>) => {
		const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
		setOrigin(`${((event.clientX - left) / width) * 100}% ${((event.clientY - top) / height) * 100}%`);
	};

	const toggleZoom = (event: MouseEvent<HTMLImageElement>) => {
		moveOrigin(event);
		setZoomed(!zoomed);
	};

	return createPortal(
		<div
			role="dialog"
			aria-modal="true"
			aria-label="Zoom das imagens do produto"
			className="fixed inset-0 z-[2147483647] bg-black/90 text-white"
		>
			<div
				ref={trackRef}
				onScroll={handleScroll}
				className={twMerge(
					'flex h-full w-full snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
					zoomed && 'overflow-x-hidden',
				)}
			>
				{images.map((img, imageIndex) => {
					const isCurrentZoomed = zoomed && imageIndex === current;
					return (
						<div
							key={img.url ?? imageIndex}
							className="flex h-full w-full shrink-0 snap-center items-center justify-center overflow-hidden"
						>
							<img
								src={resizeCatalogImage(img.url, WIDTH, HEIGHT) ?? img.url}
								alt={productImageAlt(product, imageIndex)}
								width={WIDTH}
								height={HEIGHT}
								loading={Math.abs(imageIndex - current) <= 1 ? 'eager' : 'lazy'}
								onClick={toggleZoom}
								onMouseMove={isCurrentZoomed ? moveOrigin : undefined}
								draggable={false}
								className={twMerge(
									'h-auto max-h-full w-auto max-w-full object-contain transition-transform duration-200 select-none',
									isCurrentZoomed ? 'cursor-zoom-out' : 'cursor-zoom-in',
								)}
								style={{
									transform: isCurrentZoomed ? `scale(${ZOOM})` : undefined,
									transformOrigin: origin,
								}}
							/>
						</div>
					);
				})}
			</div>

			<span className="absolute top-3 left-3 rounded-full bg-black/50 px-3 py-1 text-sm font-semibold">
				{current + 1} / {images.length}
			</span>

			<div className="absolute top-2 right-2 flex items-center gap-1">
				<button
					type="button"
					aria-label={zoomed ? 'Diminuir zoom' : 'Ampliar imagem'}
					onClick={() => {
						setOrigin('50% 50%');
						setZoomed(!zoomed);
					}}
					className="grid h-11 w-11 place-content-center rounded-full bg-black/50 hover:bg-black/70"
				>
					<ZoomIcon zoomed={zoomed} />
				</button>
				<button
					type="button"
					aria-label="Fechar zoom"
					onClick={onClose}
					className="grid h-11 w-11 place-content-center rounded-full bg-black/50 hover:bg-black/70"
				>
					<Icon id="XMark" width={24} height={24} />
				</button>
			</div>

			{images.length > 1 && (
				<>
					<button
						type="button"
						aria-label="Imagem anterior"
						onClick={() => goTo(current - 1)}
						className="absolute top-1/2 left-2 grid h-12 w-12 -translate-y-1/2 place-content-center rounded-full bg-black/50 hover:bg-black/70"
					>
						<Icon height={28} width={18} id="ChevronLeft" />
					</button>
					<button
						type="button"
						aria-label="Próxima imagem"
						onClick={() => goTo(current + 1)}
						className="absolute top-1/2 right-2 grid h-12 w-12 -translate-y-1/2 place-content-center rounded-full bg-black/50 hover:bg-black/70"
					>
						<Icon height={28} width={18} id="ChevronRight" />
					</button>
				</>
			)}
		</div>,
		document.body,
	);
};
