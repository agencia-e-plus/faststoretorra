import type { CodePlayerProps } from './code-player.types';
import Script from 'next/script';
import { useEffect, useState } from 'react';
import { useCodePlayerInjection, type CodePlayerScript } from './useCodePlayerInjection';

export type { CodePlayerItem, CodePlayerProps, CodePlayerSnippetType } from './code-player.types';

const resolveSrc = (script: CodePlayerScript) => script.item.src?.trim() || undefined;

const resolveContent = (script: CodePlayerScript) => script.item.content?.trim() || undefined;

const DelayedScript = ({ script }: { script: CodePlayerScript }) => {
	const delay = Math.max(0, script.item.delay ?? 0);
	const [ready, setReady] = useState(delay === 0);

	useEffect(() => {
		if (delay === 0) return;

		const timeoutId = window.setTimeout(() => setReady(true), delay);
		return () => window.clearTimeout(timeoutId);
	}, [delay]);

	if (!ready) return null;

	const src = resolveSrc(script);
	const content = resolveContent(script);

	return (
		<Script id={script.elementId} strategy="afterInteractive" src={src}>
			{src ? undefined : content}
		</Script>
	);
};

export const CodePlayer = ({ items }: CodePlayerProps) => {
	const scripts = useCodePlayerInjection(items);

	return (
		<>
			{scripts.map((script) => (
				<DelayedScript key={script.elementId} script={script} />
			))}
		</>
	);
};
