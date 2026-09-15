import Head from 'next/head';
import type { ResolvedSlide } from './resolve-slides';

interface BannerSliderLcpHintsProps {
	slide: ResolvedSlide;
}

/**
 * Preload da imagem do LCP.
 *
 * Precisa sair no `<head>`: renderizado no corpo da seção, o `<link>` só é descoberto depois que o
 * parser tokeniza o header inteiro (~210 KB de mega-menu), o que media 595 ms de "resource load
 * delay" — 57% do LCP. React 18 não faz hoisting de `<link>` (isso é React 19), então usamos o
 * `next/head`, que é o mesmo mecanismo que o `@faststore/core` usa nas próprias páginas.
 *
 * O preconnect para o CDN de imagens já sai no `<head>` via `src/fonts/WebFonts.tsx` — repetir aqui
 * seria tarde demais para adiantar o handshake e ainda estouraria o limite recomendado de origens.
 */
export const BannerSliderLcpHints = ({ slide }: BannerSliderLcpHintsProps) => (
	<Head>
		{/* `key` derivada da URL: o next/head deduplica por key e a ÚLTIMA ocorrência vence. Com uma
		    key fixa, uma landing com dois sliders `preload` faria o de baixo sobrescrever o preload
		    do herói. Pela URL, imagens iguais colapsam e imagens diferentes convivem. */}
		<link
			key={`banner-slider-lcp-mobile-${slide.mobile}`}
			rel="preload"
			as="image"
			href={slide.mobile}
			media="(max-width: 767px)"
			fetchPriority="high"
		/>
		<link
			key={`banner-slider-lcp-desktop-${slide.desktop}`}
			rel="preload"
			as="image"
			href={slide.desktop}
			media="(min-width: 768px)"
			fetchPriority="high"
		/>
	</Head>
);
