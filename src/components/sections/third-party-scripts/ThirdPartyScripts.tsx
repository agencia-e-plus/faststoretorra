import {
	FIRST_INTERACTION_EVENTS,
	FIRST_INTERACTION_FALLBACK_MS,
	FIRST_INTERACTION_FLAG,
} from '../../../sdk/idle/onFirstInteraction';

const DEFAULT_GTM_CONTAINER_ID = 'GTM-PGVW3R29';
const GTM_CONTAINER_ID_PATTERN = /^GTM-[A-Z0-9]+$/i;

export interface ThirdPartyScriptsProps {
	gtmContainerId?: string;
	skipLazyLoadingSection?: boolean;
}

const isValidGtmContainerId = (id: string) => GTM_CONTAINER_ID_PATTERN.test(id);

export function gtmDelayedLoaderScript(containerId: string): string {
	const events = JSON.stringify(FIRST_INTERACTION_EVENTS);
	return `(function(w,d,i){w.dataLayer=w.dataLayer||[];w.dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});var E=${events},t;function inject(){if(w.__torraGtm)return;w.__torraGtm=1;var s=d.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtm.js?id='+i;d.head.appendChild(s);}function go(){for(var k=0;k<E.length;k++)w.removeEventListener(E[k],go);clearTimeout(t);w.${FIRST_INTERACTION_FLAG}=1;if('requestIdleCallback'in w)w.requestIdleCallback(inject,{timeout:2000});else setTimeout(inject,50);}for(var k=0;k<E.length;k++)w.addEventListener(E[k],go,{once:true,passive:true});t=setTimeout(go,${FIRST_INTERACTION_FALLBACK_MS});})(window,document,'${containerId}');`;
}

/**
 * Reserva o dataLayer no 1º parse e só baixa o GTM (e os pixels do container) na
 * primeira interação do usuário (ou após 60 s), em idle. Eventos empurrados antes
 * ficam na fila do dataLayer. O container nativo do FastStore fica desligado.
 */
export const ThirdPartyScripts = ({ gtmContainerId = DEFAULT_GTM_CONTAINER_ID }: ThirdPartyScriptsProps) => {
	if (!isValidGtmContainerId(gtmContainerId)) return null;

	return (
		<>
			<script dangerouslySetInnerHTML={{ __html: gtmDelayedLoaderScript(gtmContainerId) }} />
			<noscript>
				<iframe
					src={`https://www.googletagmanager.com/ns.html?id=${gtmContainerId}`}
					height="0"
					width="0"
					style={{ display: 'none', visibility: 'hidden' }}
					title="Google Tag Manager"
				/>
			</noscript>
		</>
	);
};
