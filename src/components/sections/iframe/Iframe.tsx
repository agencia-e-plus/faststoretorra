import { useEffect, useRef, useState } from 'react';

import { Section, type SectionProps } from '../../ui/Section';
import styles from './Iframe.module.scss';

export interface IframeProps {
	src: string;
	iframeTitle?: string;
	useQueryParams?: boolean;
	width?: number;
	height?: number;
	sectionProps?: SectionProps;
}

function resolveSrc(src: string, useQueryParams: boolean): string {
	const url = new URL(src, window.location.origin);
	if (useQueryParams) {
		new URLSearchParams(window.location.search).forEach((value, key) => {
			url.searchParams.set(key, value);
		});
	}
	if (window.location.hash) url.hash = window.location.hash;
	return url.toString();
}

export function Iframe({
	src,
	iframeTitle = 'Conteúdo incorporado',
	useQueryParams = false,
	width,
	height = 900,
	sectionProps,
}: IframeProps) {
	const iframeRef = useRef<HTMLIFrameElement>(null);
	const [iframeSrc, setIframeSrc] = useState<string>();
	const [frameHeight, setFrameHeight] = useState(height);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		setIframeSrc(resolveSrc(src, useQueryParams));
	}, [src, useQueryParams]);

	useEffect(() => {
		setFrameHeight(height);
	}, [height]);

	useEffect(() => {
		if (!iframeSrc) return;

		const iframe = iframeRef.current;
		if (!iframe) return;

		const resize = () => {
			try {
				const body = iframe.contentDocument?.body;
				const doc = iframe.contentDocument?.documentElement;
				if (body && doc) {
					setFrameHeight(Math.max(height, body.scrollHeight, doc.scrollHeight));
				}
			} catch {
				// O conteúdo VTEX pode redirecionar para outra origem.
			}
		};

		const onLoad = () => {
			setLoading(false);
			resize();
		};

		setLoading(true);
		iframe.addEventListener('load', onLoad);
		const interval = window.setInterval(resize, 500);
		return () => {
			iframe.removeEventListener('load', onLoad);
			window.clearInterval(interval);
		};
	}, [iframeSrc, height]);

	return (
		<Section {...sectionProps}>
			<div className={styles.wrapper} style={{ minHeight: height }}>
				{loading && <span className={styles.loader} role="status" aria-label="Carregando conteúdo" />}
				{iframeSrc && (
					<iframe
						ref={iframeRef}
						className={styles.frame}
						title={iframeTitle}
						src={iframeSrc}
						width={width ?? '100%'}
						height={frameHeight}
					/>
				)}
			</div>
		</Section>
	);
}
