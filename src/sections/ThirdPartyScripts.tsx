/**
 * Deco section for `ThirdPartyScripts`. The exported `Props` interface IS the CMS
 * schema — Deco infers `.deco/meta.gen.json` from these types. Edit the types
 * here to change the section's CMS form; do not replace `Props` with
 * React.ComponentProps or Parameters<typeof ThirdPartyScripts>.
 */
import type { ComponentType } from 'react';

import { ThirdPartyScripts } from '../components/sections/third-party-scripts';

/**
 * @title Third Party Scripts - Lojas Torra
 * @description Reserva o dataLayer no parse e baixa o GTM logo após o load (sem depender de interação), para não competir com o LCP.
 */
export interface Props {
	/**
	 * @title Skip lazy loading
	 * @description Inclui o HTML da seção no documento inicial (SSR/SSG), sem ViewportObserver. Recomendado para GTM.
	 * @default true
	 */
	skipLazyLoadingSection?: boolean;
	/**
	 * @title GTM Container ID
	 * @description Ex.: GTM-XXXXXXX
	 * @default GTM-PGVW3R29
	 */
	gtmContainerId?: string;
}

// FastStore component types describe their internal runtime contract and may
// require fields that its CMS schema leaves optional. Keep that mismatch at
// this private bridge; Deco must only see the schema-derived Props above.
const FastStoreSection = ThirdPartyScripts as unknown as ComponentType<Props>;

export default function ThirdPartyScriptsSection(props: Props) {
	return <FastStoreSection {...props} />;
}
