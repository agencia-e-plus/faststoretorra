import { FIRST_INTERACTION_EVENTS, FIRST_INTERACTION_FLAG } from '../../../sdk/idle/onFirstInteraction';

const DEFAULT_GTM_CONTAINER_ID = 'GTM-PGVW3R29';
const GTM_CONTAINER_ID_PATTERN = /^GTM-[A-Z0-9]+$/i;
/** Depois do `load`, o GTM espera o 1º momento ocioso por no máximo este tempo. */
export const GTM_IDLE_TIMEOUT_MS = 1_000;

export interface ThirdPartyScriptsProps {
	gtmContainerId?: string;
	skipLazyLoadingSection?: boolean;
}

// UTMs e click IDs de mídia paga (Google, Meta, TikTok, Bing).
const CAMPAIGN_PARAMS_PATTERN = /[?&](utm_[a-z_]+|gclid|gbraid|wbraid|dclid|fbclid|ttclid|msclkid)=/i;

// Consent Mode v2: o GA4 precisa receber o estado de consentimento (incl. `ad_user_data`)
// antes de qualquer evento; sem isso, o session_start some e a atribuição vira "(not set)".
// Sem CMP na loja, o padrão é "granted" (mesmo comportamento de hoje, agora declarado).
// Um banner de cookies futuro só precisa chamar gtag('consent','update', ...).
export const CONSENT_DEFAULTS = {
	ad_storage: 'granted',
	ad_user_data: 'granted',
	ad_personalization: 'granted',
	analytics_storage: 'granted',
} as const;

const isValidGtmContainerId = (id: string) => GTM_CONTAINER_ID_PATTERN.test(id);

export function gtmDelayedLoaderScript(containerId: string): string {
	const events = JSON.stringify(FIRST_INTERACTION_EVENTS);
	return `(function(w,d,i){w.dataLayer=w.dataLayer||[];function g(){w.dataLayer.push(arguments);}g('consent','default',${JSON.stringify(CONSENT_DEFAULTS)});w.dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});var E=${events},L=0;function inject(){if(w.__torraGtm)return;w.__torraGtm=1;var s=d.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtm.js?id='+i;d.head.appendChild(s);}function interacted(){w.${FIRST_INTERACTION_FLAG}=1;for(var k=0;k<E.length;k++)w.removeEventListener(E[k],interacted,true);if(L)inject();}for(var k=0;k<E.length;k++)w.addEventListener(E[k],interacted,{capture:true,passive:true,once:true});function schedule(){L=1;if(w.${FIRST_INTERACTION_FLAG}){inject();return;}if('requestIdleCallback'in w)w.requestIdleCallback(inject,{timeout:${GTM_IDLE_TIMEOUT_MS}});else setTimeout(inject,1);}if(${CAMPAIGN_PARAMS_PATTERN}.test(w.location.search))inject();else if(d.readyState==='complete')schedule();else w.addEventListener('load',schedule);})(window,document,'${containerId}');`;
}

/**
 * Reserva o dataLayer no 1º parse e baixa o GTM (e os pixels do container) assim que
 * a página termina de carregar (`load` + 1º momento ocioso, no máximo 1 s depois) — sem
 * depender de interação. Se o usuário interagir depois do `load`, o GTM entra na hora.
 * Fica fora do caminho crítico do LCP. O container nativo do FastStore fica desligado.
 *
 * Exceção: entrada com UTM / click ID baixa o GTM já no parse. Com o atraso, a 1ª
 * interação costuma ser o clique que navega (SPA) antes de o GA4 disparar o page_view,
 * que então sai com a URL nova, sem os parâmetros — e a sessão perde a origem da mídia.
 *
 * Só uma interação real marca `__torraInteracted` (lido por `onFirstInteraction`, que roda
 * depois da hidratação), inclusive antes do `load` e na entrada com UTM: o GTM carregado
 * sozinho não libera autoplay, chat e os outros terceiros, que continuam esperando a
 * interação (ou o próprio fallback de 60 s).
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
