import { describe, expect, test } from 'bun:test';

import { cmsRichTextPlainLength, sanitizeCmsRichText } from './sanitizeCmsRichText';

const PLUS_SIZE_CMS_HTML =
	'<div class="max-w-container w-full mx-auto relative flex flex-col lg:flex-row lg:gap-x-[30px] gap-y-2 mb-10 px-4 lg:px-0"><div class="text-grey-700 text-xs lg:text-sm text-justify lg:text-start leading-[18px] overflow-hidden h-[52px] lg:h-auto peer-open:h-auto"><p>Roupa e decoração do seu personagem favorito. E o melhor de tudo! São peças licenciadas e originais. Confira a coleção e aproveite.</p></div></div><div class="flex justify-end max-lg:w-full"><div class="flex justify-between mt-5 mb-8 gap-8 max-xl:mb-10 max-xl:w-full max-xl:px-4"><div class="hidden xl:block"><div class="flex justify-center items-center text-black max-lg:gap-x-1"><br data-mce-bogus="1"></div></div></div></div>';

describe('sanitizeCmsRichText', () => {
	test('keeps only the semantic copy from a pasted Deco layout wrapper', () => {
		expect(sanitizeCmsRichText(PLUS_SIZE_CMS_HTML)).toBe(
			'<p>Roupa e decoração do seu personagem favorito. E o melhor de tudo! São peças licenciadas e originais. Confira a coleção e aproveite.</p>',
		);
	});

	test('preserves links and emphasis while stripping editor attributes', () => {
		expect(
			sanitizeCmsRichText(
				'<p><a href="https://www.lojastorra.com.br/plus-size" target="_self" class="text-primary-700" style="color: red;" data-mce-href="https://www.lojastorra.com.br/plus-size"><strong>Plus size</strong></a></p><p><br data-mce-bogus="1"></p>',
			),
		).toBe(
			'<p><a href="https://www.lojastorra.com.br/plus-size" target="_self"><strong>Plus size</strong></a></p>',
		);
	});

	test('unwraps Facebook/html-div paste leftovers', () => {
		expect(
			sanitizeCmsRichText(
				'<div class="html-div xdj266r" role="presentation"><div dir="auto">Procurando calçados femininos? Confira!</div></div><div role="presentation"><br data-mce-bogus="1"></div>',
			),
		).toBe('Procurando calçados femininos? Confira!');
	});

	test('returns empty string for empty or whitespace-only markup', () => {
		expect(sanitizeCmsRichText('')).toBe('');
		expect(sanitizeCmsRichText('<p></p>')).toBe('');
		expect(sanitizeCmsRichText('<p><br></p>')).toBe('');
	});
});

describe('cmsRichTextPlainLength', () => {
	test('counts visible text so leftover markup does not trigger “Ver mais”', () => {
		expect(PLUS_SIZE_CMS_HTML.length).toBeGreaterThan(200);
		expect(cmsRichTextPlainLength(sanitizeCmsRichText(PLUS_SIZE_CMS_HTML))).toBeLessThan(200);
	});
});
