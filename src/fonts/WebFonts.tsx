/* eslint-disable @next/next/no-page-custom-font */

import { CRITICAL_LAYOUT_CSS } from './critical-layout-css';

/** Mesmo viewport do site atual (Deco). Sem `initial-scale=1` o Safari iOS infla o texto. */
const VIEWPORT_CONTENT = 'width=device-width, initial-scale=1.0';

/** 400/700/900 cobrem regular, bold e extrabold. Sem itálicos nem pesos 100/300. */
const LATO_STYLESHEET = 'https://fonts.googleapis.com/css2?family=Lato:wght@400;700;900&display=swap';

function WebFonts() {
	return (
		<>
			<meta name="viewport" content={VIEWPORT_CONTENT} />
			<script
				dangerouslySetInnerHTML={{
					__html: `(function(){var c='${VIEWPORT_CONTENT}';function sync(){document.querySelectorAll('meta[name="viewport"]').forEach(function(m){if(m.getAttribute('content')!==c)m.setAttribute('content',c);});}sync();var o=new MutationObserver(sync);o.observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['content']});setTimeout(function(){o.disconnect();},3000);})();`,
				}}
			/>
			<style dangerouslySetInnerHTML={{ __html: CRITICAL_LAYOUT_CSS }} />
			{/* O preconnect para `{storeId}.vtexassets.com` já sai do `_document` do core; repetir aqui
			    só consumia uma das ~4 origens que o browser prioriza. `dns-prefetch` ao lado de um
			    `preconnect` para o mesmo host também é redundante — o preconnect já resolve o DNS. */}
			<link rel="preconnect" href="https://decoims.com" crossOrigin="" />
			<link rel="preconnect" href="https://fonts.googleapis.com" />
			<link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
			<link rel="preload" as="style" href={LATO_STYLESHEET} />
			<link rel="stylesheet" href={LATO_STYLESHEET} media="print" id="lato-font-css" />
			<script
				dangerouslySetInnerHTML={{
					__html: `(function(){var l=document.getElementById('lato-font-css');if(!l)return;function apply(){l.media='all';}l.addEventListener('load',apply);if(l.sheet)apply();})();`,
				}}
			/>
			<noscript>
				<link rel="stylesheet" href={LATO_STYLESHEET} />
			</noscript>
		</>
	);
}

export default WebFonts;
