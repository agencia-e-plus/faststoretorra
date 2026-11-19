import { useEffect } from 'react';

declare global {
	interface Window {
		HiBot?: unknown;
	}
}

const HIBOT_SCRIPT_URL = 'https://cdn-bot.hiplatform.com/dtbot.js?token=f815cdfe-0e37-4ce0-9e61-c1911083d8c0';

const INTERACTION_EVENTS = ['pointerdown', 'keydown', 'touchstart', 'scroll', 'mousemove'] as const;
const FALLBACK_DELAY_MS = 10000;

/**
 * O chat (dtbot.js + reCAPTCHA, ~580KB) só é baixado na 1ª interação do usuário
 * (ou 10s depois de montar), fora da janela de carregamento/TBT da página.
 */
export const HiBotScript = () => {
	useEffect(() => {
		if (window.HiBot || document.getElementById('dtbot-script')) return;

		let done = false;
		const load = () => {
			if (done) return;
			done = true;
			cleanup();
			if (window.HiBot || document.getElementById('dtbot-script')) return;

			const script = document.createElement('script');
			script.async = true;
			script.id = 'dtbot-script';
			script.src = HIBOT_SCRIPT_URL;
			document.body.appendChild(script);
		};
		const timeoutId = window.setTimeout(load, FALLBACK_DELAY_MS);
		const cleanup = () => {
			window.clearTimeout(timeoutId);
			INTERACTION_EVENTS.forEach((ev) => window.removeEventListener(ev, load, true));
		};
		INTERACTION_EVENTS.forEach((ev) => window.addEventListener(ev, load, { capture: true, passive: true }));

		return cleanup;
	}, []);

	return null;
};
