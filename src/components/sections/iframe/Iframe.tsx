import { useSession_unstable as useSession } from '@faststore/core/experimental';
import { useCallback, useEffect, useRef, useState } from 'react';
import { twMerge } from 'tailwind-merge';

import { Section, type SectionProps } from '../../ui/Section';

import { isAccountSrc, isTorraLoginSrc, storeAccountSrc } from '../login/isTorraLoginSrc';
import { loggedInLoginDestination, loginPageHref } from '../login/safeReturnPath';
import { TorraLogin } from '../login/TorraLogin';
import { resolveIframeTopNavigation } from './iframeNavigation';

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

function tryReadIframeLocation(iframe: HTMLIFrameElement | null): { path: string; href: string } | null {
	try {
		const location = iframe?.contentWindow?.location;
		if (!location?.pathname || location.protocol === 'about:') {
			return null;
		}
		return { path: location.pathname, href: location.href };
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

function EmbeddedIframe({
	src,
	height: initialHeight,
	width,
	useQueryParams,
	iframeTitle = 'Conteúdo incorporado',
	sectionProps,
}: IframeProps) {
	const ref = useRef<HTMLIFrameElement>(null);
	const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
	const brokeOutRef = useRef(false);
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

	const handleIframePathChange = useCallback((newPath: string, nextHref?: string | null) => {
		if (brokeOutRef.current) {
			return;
		}

		const destination = resolveIframeTopNavigation({
			iframePath: newPath,
			iframeHref: nextHref,
			parentHref: globalThis.location.href,
		});
		if (!destination) {
			return;
		}

		brokeOutRef.current = true;
		try {
			ref.current?.contentWindow?.document.body.classList.add('hidden');
		} catch {
			/* cross-origin */
		}
		globalThis.location.href = destination;
	}, []);

	useEffect(() => {
		if (!mounted) {
			return;
		}

		const el = ref.current;
		if (!el) {
			return;
		}

		const followIframeLocation = () => {
			const location = tryReadIframeLocation(ref.current);
			if (location) {
				handleIframePathChange(location.path, location.href);
			}
		};

		const resizeIframe = () => {
			clearResizeInterval();
			intervalRef.current = setInterval(() => {
				const next = tryReadBodyScrollHeight(ref.current);
				setHeight(next ?? '100%');
				followIframeLocation();
			}, 500);
		};

		const handleNavigation = (e: Event) => {
			const nav = e as NavigateEvent;
			const dest = nav.destination?.url;
			if (!dest) {
				return;
			}
			try {
				const u = new URL(dest);
				handleIframePathChange(u.pathname, u.href);
			} catch {
				/* invalid */
			}
		};

		type NavigationHost = Window & {
			navigation?: EventTarget & {
				addEventListener: (t: string, l: (e: Event) => void) => void;
				removeEventListener: (t: string, l: (e: Event) => void) => void;
			};
		};

		let navigationHost: NavigationHost | null = null;

		const unbindNavigation = () => {
			navigationHost?.navigation?.removeEventListener('navigate', handleNavigation);
			navigationHost = null;
		};

		const bindNavigation = () => {
			unbindNavigation();
			try {
				const host = el.contentWindow as NavigationHost | null;
				if (!host?.navigation) {
					return;
				}
				host.navigation.addEventListener('navigate', handleNavigation);
				navigationHost = host;
			} catch {
				/* cross-origin */
			}
		};

		const handleLoad = () => {
			resizeIframe();
			setLoading(false);
			bindNavigation();
			followIframeLocation();
		};

		el.addEventListener('load', handleLoad);
		try {
			el.contentWindow?.addEventListener('resize', resizeIframe);
		} catch {
			/* cross-origin */
		}
		bindNavigation();

		return () => {
			clearResizeInterval();
			el.removeEventListener('load', handleLoad);
			try {
				el.contentWindow?.removeEventListener('resize', resizeIframe);
			} catch {
				/* cross-origin */
			}
			unbindNavigation();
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
						'absolute top-1/2 left-1/2 z-[1] flex -translate-x-1/2 -translate-y-1/2 items-center justify-center',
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

function AccountPending({ sectionProps }: { sectionProps?: SectionProps }) {
	return (
		<Section {...sectionProps}>
			<div
				className="relative flex min-h-[200px] items-center justify-center bg-neutral-50"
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

function AccountGate(props: IframeProps) {
	const session = useSession();
	const sessionKnown = Boolean(session.hasValidated) && !session.isValidating;
	const isLoggedIn = Boolean(session.person?.id);

	useEffect(() => {
		if (!sessionKnown || isLoggedIn) {
			return;
		}
		window.location.replace(loginPageHref(window.location.href));
	}, [isLoggedIn, sessionKnown]);

	if (!sessionKnown || !isLoggedIn) {
		return <AccountPending sectionProps={props.sectionProps} />;
	}

	return <EmbeddedIframe {...props} src={storeAccountSrc(props.src)} />;
}

function LoginGate() {
	const session = useSession();
	const hasValidated = Boolean(session.hasValidated);
	const sessionKnown = hasValidated && !session.isValidating;
	const isLoggedIn = Boolean(session.person?.id);

	useEffect(() => {
		if (!sessionKnown || !isLoggedIn) {
			return;
		}
		const destination = loggedInLoginDestination(window.location.href);
		if (destination === `${window.location.pathname}${window.location.search}${window.location.hash}`) {
			return;
		}
		window.location.replace(destination);
	}, [isLoggedIn, sessionKnown]);

	// Após a primeira validação, uma nova validação não pode desmontar o
	// formulário anônimo: isso apagaria o código recém-enviado por e-mail.
	if (!hasValidated || isLoggedIn) {
		return <AccountPending />;
	}

	return <TorraLogin />;
}

export function Iframe(props: IframeProps) {
	if (isTorraLoginSrc(props.src)) {
		return <LoginGate />;
	}

	if (isAccountSrc(props.src)) {
		return <AccountGate {...props} />;
	}

	return <EmbeddedIframe {...props} />;
}
