import { useCallback, useEffect, useRef, useState } from 'react';
import { twMerge } from 'tailwind-merge';

import { Section, type SectionProps } from '../../ui/Section';

export interface IframeProps {
	/** URL carregada no iframe (absoluta ou relativa ao site) */
	src: string;
	/** Mescla os query params da página atual na URL do iframe */
	useQueryParams?: boolean;
	width?: number;
	height?: number;
	/** Título acessível do iframe */
	iframeTitle?: string;
	sectionProps?: SectionProps;
}

type NavigateEvent = Event & { destination?: { url?: string } };

function buildIframeSrc(baseSrc: string, mergeQuery: boolean): string {
	if (typeof window === 'undefined') {
		return baseSrc;
	}
	const resolved = new URL(baseSrc, window.location.origin);
	if (mergeQuery) {
		const current = new URL(window.location.href);
		current.searchParams.forEach((value, key) => {
			resolved.searchParams.set(key, value);
		});
	}
	return resolved.toString();
}

function tryReadIframePath(iframe: HTMLIFrameElement | null): string | null {
	try {
		return iframe?.contentWindow?.location.pathname ?? null;
	} catch {
		return null;
	}
}

function tryReadBodyScrollHeight(iframe: HTMLIFrameElement | null): number | null {
	try {
		const h = iframe?.contentWindow?.document.body.scrollHeight;
		return typeof h === 'number' && h > 0 ? h : null;
	} catch {
		return null;
	}
}

export function Iframe({
	src,
	height: initialHeight,
	width,
	useQueryParams,
	iframeTitle = 'Conteúdo incorporado',
	sectionProps,
}: IframeProps) {
	const ref = useRef<HTMLIFrameElement>(null);
	const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
	const [mounted, setMounted] = useState(false);
	const [iframeSrc, setIframeSrc] = useState(src);
	const [height, setHeight] = useState<number | string>(initialHeight ?? '100%');
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		setMounted(true);
		setIframeSrc(buildIframeSrc(src, Boolean(useQueryParams)));
	}, [src, useQueryParams]);

	useEffect(() => {
		if (mounted) {
			setLoading(true);
		}
	}, [iframeSrc, mounted]);

	const clearResizeInterval = useCallback(() => {
		if (intervalRef.current) {
			clearInterval(intervalRef.current);
			intervalRef.current = null;
		}
	}, []);

	const handleIframePathChange = useCallback((newPath: string) => {
		if (newPath === '/') {
			try {
				ref.current?.contentWindow?.document.body.classList.add('hidden');
			} catch {
				/* cross-origin */
			}
			globalThis.location.href = '/';
			return;
		}
		if (newPath.includes('checkout')) {
			try {
				ref.current?.contentWindow?.document.body.classList.add('hidden');
			} catch {
				/* cross-origin */
			}
			globalThis.location.href = newPath.startsWith('http')
				? newPath
				: new URL(newPath, globalThis.location.origin).href;
		}
	}, []);

	useEffect(() => {
		if (!mounted) {
			return;
		}

		const el = ref.current;
		if (!el) {
			return;
		}

		const resizeIframe = () => {
			clearResizeInterval();
			intervalRef.current = setInterval(() => {
				const next = tryReadBodyScrollHeight(ref.current);
				setHeight(next ?? '100%');
			}, 500);
		};

		const handleLoad = () => {
			resizeIframe();
			setLoading(false);
			const iframePathname = tryReadIframePath(ref.current);
			if (iframePathname) {
				handleIframePathChange(iframePathname);
			}
		};

		const handleNavigation = (e: Event) => {
			const nav = e as NavigateEvent;
			const dest = nav.destination?.url;
			if (!dest) {
				return;
			}
			try {
				const u = new URL(dest);
				handleIframePathChange(u.pathname);
			} catch {
				/* invalid */
			}
		};

		el.addEventListener('load', handleLoad);
		try {
			el.contentWindow?.addEventListener('resize', resizeIframe);
		} catch {
			/* cross-origin */
		}
		const nav = el.contentWindow as Window & {
			navigation?: EventTarget & {
				addEventListener: (t: string, l: (e: Event) => void) => void;
				removeEventListener: (t: string, l: (e: Event) => void) => void;
			};
		};
		nav.navigation?.addEventListener('navigate', handleNavigation);

		return () => {
			clearResizeInterval();
			el.removeEventListener('load', handleLoad);
			try {
				el.contentWindow?.removeEventListener('resize', resizeIframe);
			} catch {
				/* cross-origin */
			}
			nav.navigation?.removeEventListener('navigate', handleNavigation);
		};
	}, [mounted, clearResizeInterval, handleIframePathChange]);

	if (!mounted) {
		const minH = typeof initialHeight === 'number' && initialHeight > 0 ? initialHeight : 200;
		return (
			<Section {...sectionProps}>
				<div
					className="relative flex min-h-[200px] items-center justify-center bg-neutral-50"
					style={{ minHeight: minH }}
					role="status"
					aria-live="polite"
					aria-busy="true"
				>
					<span className="sr-only">Carregando conteúdo incorporado</span>
					<span
						className="inline-block size-8 animate-spin rounded-full border-2 border-neutral-200 border-t-neutral-700"
						role="presentation"
					/>
				</div>
			</Section>
		);
	}

	return (
		<Section {...sectionProps}>
			<div className="relative">
				<div
					className={twMerge(
						'absolute left-1/2 top-1/2 z-[1] flex -translate-x-1/2 -translate-y-1/2 items-center justify-center',
						loading ? 'opacity-100' : 'pointer-events-none opacity-0',
					)}
					aria-hidden={!loading}
				>
					<span
						className="inline-block size-8 animate-spin rounded-full border-2 border-neutral-200 border-t-neutral-700"
						role="presentation"
					/>
				</div>
				<iframe
					className="border-0"
					width={width ?? '100%'}
					height={height}
					title={iframeTitle}
					src={iframeSrc}
					loading="lazy"
					allowFullScreen
					ref={ref}
				/>
			</div>
		</Section>
	);
}
