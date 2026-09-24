import { useEffect } from 'react';

declare global {
	interface Window {
		HiBot?: unknown;
	}
}

const HIBOT_SCRIPT_URL = 'https://cdn-bot.hiplatform.com/dtbot.js?token=f815cdfe-0e37-4ce0-9e61-c1911083d8c0';

export const HiBotScript = () => {
	useEffect(() => {
		if (window.HiBot || document.getElementById('dtbot-script')) return;

		const timeoutId = window.setTimeout(() => {
			if (window.HiBot || document.getElementById('dtbot-script')) return;

			const script = document.createElement('script');
			script.async = true;
			script.id = 'dtbot-script';
			script.src = HIBOT_SCRIPT_URL;
			document.body.appendChild(script);
		}, 3000);

		return () => window.clearTimeout(timeoutId);
	}, []);

	return null;
};
