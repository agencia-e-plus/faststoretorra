import { THIRD_PARTY_FALLBACK_DELAY_MS } from '../../../sdk/deferUntilInteraction';

const DEFAULT_GTM_CONTAINER_ID = 'GTM-PGVW3R29';
const GTM_CONTAINER_ID_PATTERN = /^GTM-[A-Z0-9]+$/i;

export interface ThirdPartyScriptsProps {
	gtmContainerId?: string;
	skipLazyLoadingSection?: boolean;
}

/**
 * Sem interação, o GTM entra só depois deste atraso após `load`. Os pixels do container
 * (chatbot, Hotjar, TikTok, Sizebay…) eram a maior parte do bootup de JS da home; adiá-los
 * para a 1ª interação tira esse trabalho da janela de carregamento. Eventos enviados ao
 * dataLayer antes disso ficam na fila e são processados quando o GTM carrega.
 */
const GTM_FALLBACK_DELAY_MS = THIRD_PARTY_FALLBACK_DELAY_MS;

const isValidGtmContainerId = (id: string) => GTM_CONTAINER_ID_PATTERN.test(id);

export function gtmDelayedLoaderScript(containerId: string): string {
	return `(function(w,d,i){w.dataLayer=w.dataLayer||[];w.dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});var ev=['pointerdown','keydown','touchstart','mousemove'];function inject(){if(w.__torraGtm)return;w.__torraGtm=1;ev.forEach(function(e){w.removeEventListener(e,inject,true)});w.removeEventListener('scroll',inject);var s=d.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtm.js?id='+i;d.head.appendChild(s);}function schedule(){setTimeout(function(){if('requestIdleCallback'in w)w.requestIdleCallback(inject,{timeout:2000});else inject();},${GTM_FALLBACK_DELAY_MS});}ev.forEach(function(e){w.addEventListener(e,inject,{capture:true,passive:true})});w.addEventListener('scroll',inject,{passive:true});if(d.readyState==='complete')schedule();else w.addEventListener('load',schedule);})(window,document,'${containerId}');`;
}

/**
 * Reserva o dataLayer no 1º parse e só baixa o GTM (e os pixels do container)
 * na 1ª interação do usuário ou, sem interação, alguns segundos depois de `load`. O container nativo do FastStore fica desligado.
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
