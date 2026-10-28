import { useEffect } from 'react';

import { onFirstInteraction } from '../../../sdk/idle/onFirstInteraction';

declare global {
	interface Window {
		HiBot?: unknown;
	}
}

const HIBOT_SCRIPT_URL = 'https://cdn-bot.hiplatform.com/dtbot.js?token=f815cdfe-0e37-4ce0-9e61-c1911083d8c0';

export const HiBotScript = () => {
	useEffect(() => {
		if (window.HiBot || document.getElementById('dtbot-script')) return;

		/* Chat só depois da 1ª interação, escalonado após GTM (0 s) e Trinio (1,5 s). */
		return onFirstInteraction(
			() => {
				if (window.HiBot || document.getElementById('dtbot-script')) return;

				const script = document.createElement('script');
				script.async = true;
				script.id = 'dtbot-script';
				script.src = HIBOT_SCRIPT_URL;
				document.body.appendChild(script);
			},
			{ delayMs: 3_000 },
		);
	}, []);

	return null;
};
