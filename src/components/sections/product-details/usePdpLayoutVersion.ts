import { useEffect, useState } from 'react';

import {
	PDP_LAYOUT_PARAM,
	resolvePdpLayout,
	writePdpLayoutCookies,
	type PdpLayoutSource,
	type PdpLayoutVersion,
} from '../../../sdk/ab-test/pdpLayout';

/**
 * Versão do layout da PDP para este visitante (ver `sdk/ab-test/pdpLayout.ts`).
 * SSR e o 1º render do client usam `defaultVersion` (sem mismatch de hidratação);
 * `ready` vira `true` depois que o sorteio/força foi aplicado.
 */
export function usePdpLayoutVersion(defaultVersion: PdpLayoutVersion, trafficPct: number | undefined) {
	const [state, setState] = useState<{ version: PdpLayoutVersion; source: PdpLayoutSource; ready: boolean }>({
		version: defaultVersion,
		source: 'default',
		ready: false,
	});

	useEffect(() => {
		const { version, source, cookies } = resolvePdpLayout({
			defaultVersion,
			trafficPct: trafficPct ?? 0,
			queryValue: new URLSearchParams(window.location.search).get(PDP_LAYOUT_PARAM),
			cookieHeader: document.cookie,
			random: Math.random,
		});
		writePdpLayoutCookies(cookies);
		setState({ version, source, ready: true });
	}, [defaultVersion, trafficPct]);

	return state;
}
