import { useEffect } from 'react';

import { initTrinioCheckout } from '../../../../sdk/trinio';

export const TrinioCheckoutProvider = () => {
	useEffect(() => {
		const initialize = () => {
			void initTrinioCheckout();
		};

		if ('requestIdleCallback' in window) {
			const id = window.requestIdleCallback(initialize, { timeout: 3_000 });
			return () => window.cancelIdleCallback(id);
		}

		const id = globalThis.setTimeout(initialize, 1_500);
		return () => globalThis.clearTimeout(id);
	}, []);

	return null;
};
