import Script from 'next/script';
import { ComponentPropsWithoutRef, useEffect, useState } from 'react';

declare global {
	interface Window {
		HiBot?: unknown;
	}
}

const HIBOT_SCRIPT_URL = 'https://cdn-bot.hiplatform.com/dtbot.js?token=f815cdfe-0e37-4ce0-9e61-c1911083d8c0';

export const HiBotButton = ({ onClick, ...props }: ComponentPropsWithoutRef<'button'>) => {
	const [shouldLoad, setShouldLoad] = useState(false);
	const [attempt, setAttempt] = useState(0);
	const [scriptState, setScriptState] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');

	useEffect(() => {
		const timeoutId = window.setTimeout(() => {
			if (!window.HiBot) {
				setShouldLoad(true);
				setScriptState('loading');
			}
		}, 3000);

		return () => window.clearTimeout(timeoutId);
	}, []);

	const retry = () => {
		if (scriptState !== 'error' || window.HiBot) return;
		setAttempt((value) => value + 1);
		setScriptState('loading');
	};

	const scriptSrc = attempt === 0 ? HIBOT_SCRIPT_URL : `${HIBOT_SCRIPT_URL}&retry=${attempt}`;

	return (
		<>
			{shouldLoad && !window.HiBot && (
				<Script
					key={`dtbot-script-${attempt}`}
					id="dtbot-script"
					src={scriptSrc}
					strategy="afterInteractive"
					onReady={() => setScriptState('ready')}
					onError={() => setScriptState('error')}
				/>
			)}
			<button
				type="button"
				{...props}
				onClick={(event) => {
					const hibotChat2 = document.querySelector<HTMLElement>('#dtbot-iframe');
					const hibotChat = document.querySelector<HTMLElement>('#ib-button-messaging');

					if (!hibotChat && !hibotChat2) {
						if (shouldLoad) {
							retry();
						} else {
							setShouldLoad(true);
							setScriptState('loading');
						}
					} else if (!hibotChat && hibotChat2) {
						hibotChat2.style.opacity = '1';
						hibotChat2.classList.add('shown');
						hibotChat2.click();
					} else if (hibotChat) {
						hibotChat.click();
					}

					onClick?.(event);
				}}
			/>
		</>
	);
};
