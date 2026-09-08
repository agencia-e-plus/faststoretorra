import type { CodePlayerProps } from './code-player.types';
import Script from 'next/script';
import { useEffect, useState } from 'react';
import { useCodePlayerInjection, type CodePlayerScript } from './useCodePlayerInjection';
import { useEngagementGate } from '../third-party-scripts/useEngagementGate';
import { normalizeCodePlayerDelay, shouldRenderCodePlayerScript } from './schedule';

export type { CodePlayerItem, CodePlayerProps, CodePlayerSnippetType } from './code-player.types';

const resolveSrc = (script: CodePlayerScript) => script.item.src?.trim() || undefined;

const resolveContent = (script: CodePlayerScript) => script.item.content?.trim() || undefined;

const DelayedScript = ({ script, hasEngagement }: { script: CodePlayerScript; hasEngagement: boolean }) => {
	const delay = normalizeCodePlayerDelay(script.item.delay);
	const [ready, setReady] = useState(delay === 0);

	useEffect(() => {
		if (delay === 0) return;

		const timeoutId = window.setTimeout(() => setReady(true), delay);
		return () => window.clearTimeout(timeoutId);
	}, [delay]);

	if (!shouldRenderCodePlayerScript(hasEngagement, ready)) return null;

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
	const hasEngagement = useEngagementGate();

	return (
		<>
			{scripts.map((script) => (
				<DelayedScript key={script.elementId} script={script} hasEngagement={hasEngagement} />
			))}
		</>
	);
};
