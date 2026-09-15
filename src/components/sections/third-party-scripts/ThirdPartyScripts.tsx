const DEFAULT_GTM_CONTAINER_ID = 'GTM-PGVW3R29';
const GTM_CONTAINER_ID_PATTERN = /^GTM-[A-Z0-9]+$/i;

export interface ThirdPartyScriptsProps {
	gtmContainerId?: string;
	skipLazyLoadingSection?: boolean;
}

const isValidGtmContainerId = (id: string) => GTM_CONTAINER_ID_PATTERN.test(id);

export function gtmDelayedLoaderScript(containerId: string): string {
	return `(function(w,d,i){w.dataLayer=w.dataLayer||[];w.dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});function inject(){if(w.__torraGtm)return;w.__torraGtm=1;var s=d.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtm.js?id='+i;d.head.appendChild(s);}function schedule(){if('requestIdleCallback'in w)w.requestIdleCallback(inject,{timeout:3500});else setTimeout(inject,2000);}if(d.readyState==='complete')schedule();else w.addEventListener('load',schedule);})(window,document,'${containerId}');`;
}

/**
 * Reserva o dataLayer no 1º parse e só baixa o GTM (e os pixels do container)
 * depois de `load` + idle. O container nativo do FastStore fica desligado.
 */
export const ThirdPartyScripts = ({ gtmContainerId = DEFAULT_GTM_CONTAINER_ID }: ThirdPartyScriptsProps) => {
	if (!isValidGtmContainerId(gtmContainerId)) return null;

	// ⚠️ EXPERIMENTO TEMPORÁRIO — NÃO MERGEAR ⚠️
	// GTM desligado para medir o teto de ganho de performance sem os ~38 vendors do container.
	// Reverter com: git checkout -- src/components/sections/third-party-scripts/ThirdPartyScripts.tsx
	return null;

	/* eslint-disable no-unreachable */
	// return (
	// 	<>
	// 		<script dangerouslySetInnerHTML={{ __html: gtmDelayedLoaderScript(gtmContainerId) }} />
	// 		<noscript>
	// 			<iframe
	// 				src={`https://www.googletagmanager.com/ns.html?id=${gtmContainerId}`}
	// 				height="0"
	// 				width="0"
	// 				style={{ display: 'none', visibility: 'hidden' }}
	// 				title="Google Tag Manager"
	// 			/>
	// 		</noscript>
	// 	</>
	// );
};
