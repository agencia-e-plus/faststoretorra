import { useEffect } from 'react';

import { onFirstInteraction } from '../../../sdk/idle/onFirstInteraction';

declare global {
	interface Window {
		HiBot?: unknown;
	}
}

const HIBOT_SCRIPT_URL = 'https://cdn-bot.hiplatform.com/dtbot.js?token=f815cdfe-0e37-4ce0-9e61-c1911083d8c0';

/** Depois da 1ª interação, espera mais um pouco para não somar com GTM (0 s) e Trinio (1,5 s) no mesmo gesto (INP). */
const AFTER_INTERACTION_DELAY_MS = 3_000;
/** Quem nunca interage recebe o chat 10 s após montar. */
export const HIBOT_FALLBACK_DELAY_MS = 10_000;

/**
 * O chat (dtbot.js + reCAPTCHA, ~580 KB) só é baixado depois da 1ª interação do usuário
 * (+3 s) ou 10 s depois de montar, fora da janela de carregamento/TBT da página.
 */
export const HiBotScript = () => {
	useEffect(() => {
		if (window.HiBot || document.getElementById('dtbot-script')) return;

		let done = false;
		let cancelInteraction: () => void = () => {};
		const load = () => {
			if (done) return;
			done = true;
			cancelInteraction();
			window.clearTimeout(fallbackId);
			if (window.HiBot || document.getElementById('dtbot-script')) return;

			const script = document.createElement('script');
			script.async = true;
			script.id = 'dtbot-script';
			script.src = HIBOT_SCRIPT_URL;
			document.body.appendChild(script);
		};

		const fallbackId = window.setTimeout(load, HIBOT_FALLBACK_DELAY_MS);
		cancelInteraction = onFirstInteraction(load, { delayMs: AFTER_INTERACTION_DELAY_MS });

		return () => {
			window.clearTimeout(fallbackId);
			cancelInteraction();
		};
	}, []);

	return null;
};
