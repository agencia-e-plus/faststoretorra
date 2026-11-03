import { CRITICAL_LAYOUT_CSS } from './critical-layout-css';

/**
 * Markup do `<head>` (viewport, CSS crítico, @font-face do Lato). Só o servidor carrega este
 * módulo: veja `WebFonts.tsx`.
 */

/** Mesmo viewport do site atual (Deco). Sem `initial-scale=1` o Safari iOS infla o texto. */
const VIEWPORT_CONTENT = 'width=device-width, initial-scale=1.0';

/** 400/700/900 cobrem regular, bold e extrabold. Sem itálicos nem pesos 100/300. */
const LATO_WEIGHTS = [400, 700, 900] as const;

/** Subset latin do Google Fonts (cobre acentos do português: U+00C0–00FF). */
const LATIN_UNICODE_RANGE =
	'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD';

const latoFontUrl = (weight: number) => `/lato-${weight}-latin.woff2`;

/**
 * Lato self-hosted (mesma origem, sem fonts.googleapis/gstatic) + "Lato Fallback": Arial com
 * as métricas ajustadas ao Lato (fórmula do next/font: size-adjust = avgWidth Lato / Arial),
 * para a troca de fonte não deslocar o layout.
 */
const LATO_FONT_FACE_CSS = [
	...LATO_WEIGHTS.map(
		(weight) =>
			`@font-face{font-family:'Lato';font-style:normal;font-weight:${weight};font-display:swap;src:url(${latoFontUrl(weight)}) format('woff2');unicode-range:${LATIN_UNICODE_RANGE}}`,
	),
	`@font-face{font-family:'Lato Fallback';src:local('Arial');ascent-override:101.04%;descent-override:21.8%;line-gap-override:0%;size-adjust:97.69%}`,
].join('');

export function WebFontsHead() {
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
			{/* Sem crossOrigin: as imagens do hero (decoims) são requests no-cors, e um preconnect
			    "anonymous" abre outra conexão que elas não reaproveitam. */}
			<link rel="preconnect" href="https://decoims.com" />
			<link rel="preload" as="font" type="font/woff2" href={latoFontUrl(400)} crossOrigin="" />
			<style dangerouslySetInnerHTML={{ __html: LATO_FONT_FACE_CSS }} />
		</>
	);
}

