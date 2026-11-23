import { FIRST_INTERACTION_EVENTS, FIRST_INTERACTION_FLAG } from '../../../sdk/idle/onFirstInteraction';

const DEFAULT_GTM_CONTAINER_ID = 'GTM-PGVW3R29';
const GTM_CONTAINER_ID_PATTERN = /^GTM-[A-Z0-9]+$/i;
/** Fallback do GTM para quem não interage: conta a partir do `load`. */
export const GTM_FALLBACK_AFTER_LOAD_MS = 8_000;

export interface ThirdPartyScriptsProps {
	gtmContainerId?: string;
	skipLazyLoadingSection?: boolean;
}

// UTMs e click IDs de mídia paga (Google, Meta, TikTok, Bing).
const CAMPAIGN_PARAMS_PATTERN = /[?&](utm_[a-z_]+|gclid|gbraid|wbraid|dclid|fbclid|ttclid|msclkid)=/i;

const isValidGtmContainerId = (id: string) => GTM_CONTAINER_ID_PATTERN.test(id);

export function gtmDelayedLoaderScript(containerId: string): string {
	const events = JSON.stringify(FIRST_INTERACTION_EVENTS);
	return `(function(w,d,i){w.dataLayer=w.dataLayer||[];w.dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});var E=${events},t;function inject(){if(w.__torraGtm)return;w.__torraGtm=1;var s=d.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtm.js?id='+i;d.head.appendChild(s);}function go(){if(w.__torraGtmQueued)return;w.__torraGtmQueued=1;for(var k=0;k<E.length;k++)w.removeEventListener(E[k],interacted,true);clearTimeout(t);if('requestIdleCallback'in w)w.requestIdleCallback(inject,{timeout:1500});else setTimeout(inject,1);}function interacted(){w.${FIRST_INTERACTION_FLAG}=1;go();}for(var k=0;k<E.length;k++)w.addEventListener(E[k],interacted,{capture:true,passive:true,once:true});function schedule(){t=setTimeout(go,${GTM_FALLBACK_AFTER_LOAD_MS});}if(${CAMPAIGN_PARAMS_PATTERN}.test(w.location.search)){w.__torraGtmQueued=1;inject();}else if(d.readyState==='complete')schedule();else w.addEventListener('load',schedule);})(window,document,'${containerId}');`;
}

/**
 * Reserva o dataLayer no 1º parse e só baixa o GTM (e os pixels do container) na 1ª
 * interação do usuário ou 8 s após `load`, em idle — fora da janela de TBT do Lighthouse.
 * Eventos empurrados antes ficam na fila do dataLayer. O container nativo do FastStore
 * fica desligado.
 *
 * Exceção: entrada com UTM / click ID baixa o GTM já no parse. Com o atraso, a 1ª
 * interação costuma ser o clique que navega (SPA) antes de o GA4 disparar o page_view,
 * que então sai com a URL nova, sem os parâmetros — e a sessão perde a origem da mídia.
 *
 * Só uma interação real marca `__torraInteracted` (lido por `onFirstInteraction`, que roda
 * depois da hidratação), inclusive na entrada com UTM: o GTM adiantado ou o fallback de 8 s
 * não liberam autoplay, chat e os outros terceiros, que continuam esperando a interação
 * (ou o próprio fallback de 60 s).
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
