import { useEffect } from 'react';

import { onFirstInteraction } from '../../../../sdk/idle/onFirstInteraction';
import { initTrinioCheckout } from '../../../../sdk/trinio';

/**
 * O `startApp()` da Trinio cria o iframe do checkout (que baixa o reCAPTCHA Enterprise).
 * Só aquece depois da 1ª interação, 1,5 s após o GTM para não empilhar no mesmo frame;
 * o minicart também aquece ao abrir e `openTrinioCheckout` inicializa sob demanda.
 */
export const TrinioCheckoutProvider = () => {
	useEffect(
		() =>
			onFirstInteraction(
				() => {
					void initTrinioCheckout();
				},
				{ delayMs: 1_500 },
			),
		[],
	);

	return null;
};
