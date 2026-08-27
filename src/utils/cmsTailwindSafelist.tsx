/**
 * Safelist de utilitários Tailwind usados APENAS no HTML rico autorado no CMS
 * (blocks JSON em `.deco/blocks`). O Tailwind v4 escaneia somente o código-fonte
 * em `src` (o dot-dir `.deco` é ignorado mesmo com `@source`), então classes que
 * aparecem exclusivamente no conteúdo do CMS não seriam compiladas e o HTML
 * renderizaria sem estilo. Este módulo não é importado em runtime — existe só
 * para que o scanner do Tailwind veja e gere estas classes.
 *
 * Origem atual: botões de CTA e título da landing `/clube-torra` (sections
 * Paragraph e Container). Ao portar novas páginas do CMS com HTML rico,
 * acrescente aqui as classes novas que aparecerem no conteúdo.
 */
export const CMS_TAILWIND_SAFELIST =
	'font-lato font-bold text-2xl text-center text-justify text-neutral-1 text-primary-700 text-white ' +
	'leading-none leading-[1.5] flex flex-col group items-center justify-center gap-2 gap-6 ' +
	'border border-neutral-4 bg-secondary-700 bg-white/90 rounded-full rounded-[12px] min-h-[90px] ' +
	'w-full max-w-[1220px] mx-auto no-underline relative left-0 bottom-[49px] z-20 ' +
	'px-0 px-4 px-5 px-[45px] py-2 py-3 pb-0 ease-out duration-300 ' +
	'hover:bg-primary-700 hover:text-white hover:border-0 ' +
	'lg:flex-row lg:items-center lg:text-2xl lg:text-3xl lg:text-left lg:px-6 lg:py-4 lg:pb-9 ' +
	'md:flex-row md:w-full xl:px-0';
