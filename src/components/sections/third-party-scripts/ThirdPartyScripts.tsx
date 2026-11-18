const DEFAULT_GTM_CONTAINER_ID = 'GTM-PGVW3R29';
const GTM_CONTAINER_ID_PATTERN = /^GTM-[A-Z0-9]+$/i;

export interface ThirdPartyScriptsProps {
	gtmContainerId?: string;
	skipLazyLoadingSection?: boolean;
}

const isValidGtmContainerId = (id: string) => GTM_CONTAINER_ID_PATTERN.test(id);

export function gtmDelayedLoaderScript(containerId: string): string {
	return `(function(w,d,i){w.dataLayer=w.dataLayer||[];w.dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});function inject(){if(w.__torraGtm)return;w.__torraGtm=1;var s=d.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtm.js?id='+i;d.head.appendChild(s);}var ev=['pointerdown','keydown','touchstart','scroll','mousemove'];function go(){for(var k=0;k<ev.length;k++)w.removeEventListener(ev[k],go,true);if('requestIdleCallback'in w)w.requestIdleCallback(inject,{timeout:1500});else setTimeout(inject,1);}function schedule(){for(var k=0;k<ev.length;k++)w.addEventListener(ev[k],go,{capture:true,passive:true,once:true});setTimeout(go,8000);}if(d.readyState==='complete')schedule();else w.addEventListener('load',schedule);})(window,document,'${containerId}');`;
}

/**
 * Reserva o dataLayer no 1º parse e só baixa o GTM (e os pixels do container)
 * na 1ª interação do usuário (ou 8s após `load`), tirando o GTM e seus
 * pixels da janela de Total Blocking Time. O container nativo do FastStore fica desligado.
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
