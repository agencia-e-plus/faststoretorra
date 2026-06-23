import type { CallToActionAppProps } from './CallToActionApp';

const DEFAULT_SECTION_PROPS: CallToActionAppProps['sectionProps'] = {
	mobile: { marginTop: '0px', marginBottom: '0px' },
	desktop: { marginTop: '0px', marginBottom: '0px' },
};

/** Bloco `site/sections/CallToActionApp.tsx`, página App Torra (`/app-torra`). */
export const CALL_TO_ACTION_APP_MOCK: CallToActionAppProps = {
	sectionProps: DEFAULT_SECTION_PROPS,
	mainImage: {
		src: 'https://assets.decocache.com/lojastorra-2/acdb4dc8-93d0-4fd5-9a15-820534c92be7/modelo-aplicativo-celular.png',
		height: 600,
		width: 543,
		external: false,
	},
	mainImageOnLeft: true,
	title: '<p>Lojas Torra na <br>palma da sua mão</p>',
	description:
		'<p>Aproveite a <strong>moda do preço baixo </strong>na palma da sua mão! Baixe o APP Torra e garanta mais facilidade, rapidez e segurança.<br><span class="text-secondary-700" style="font-size: 16pt;" data-mce-style="font-size: 16pt;"><strong>Leve a Torra com você!</strong></span></p><p><br data-mce-bogus="1"></p><p><span class="text-primary-700 font-extrabold" style="font-size: 16pt; display: flex; flex-direction: row; align-items: center;" data-mce-style="font-size: 16pt; display: flex; flex-direction: row; align-items: center;"><img class="mr-2" src="https://assets.decocache.com/lojastorra-2/b67ed719-8ea2-4187-865e-351584938c03/hugeicons_dress-03.png" width="31&quot;" height="31" data-mce-src="https://assets.decocache.com/lojastorra-2/b67ed719-8ea2-4187-865e-351584938c03/hugeicons_dress-03.png">Compra facilitada</span></p><p><span style="font-size: 12pt;" data-mce-style="font-size: 12pt;">Tudo que você precisa em moda feminina, masculina, infantil e calçados. E também o nosso departamento de Casa: cama, mesa e banho. </span></p><p><span class="text-primary-700 font-extrabold" style="font-size: 16pt; display: flex; flex-direction: row; align-items: center;" data-mce-style="font-size: 16pt; display: flex; flex-direction: row; align-items: center;"><img class="mr-2" src="https://assets.decocache.com/lojastorra-2/1b3f374f-d3bf-432c-b41f-c6aa26a1de2c/mynaui_mobile.png" width="31&quot;" height="31" data-mce-src="https://assets.decocache.com/lojastorra-2/1b3f374f-d3bf-432c-b41f-c6aa26a1de2c/mynaui_mobile.png">Acesso ao Cartão Torra&nbsp;</span></p><p><span style="font-size: 12pt;" data-mce-style="font-size: 12pt;">Acesse o Cartão Torra diretamente da sua casa: veja o seu limite, o resumo das faturas, pague a sua fatura com PIX ou boleto e muito mais!</span></p><p><span class="text-primary-700 font-extrabold" style="font-size: 16pt; display: flex; flex-direction: row; align-items: center;" data-mce-style="font-size: 16pt; display: flex; flex-direction: row; align-items: center;"><img class="mr-2" src="https://assets.decocache.com/lojastorra-2/91720ecf-3bf2-4ea4-942a-2eb02aeb28bd/ri_heart-line.png" width="31&quot;" height="31" data-mce-src="https://assets.decocache.com/lojastorra-2/91720ecf-3bf2-4ea4-942a-2eb02aeb28bd/ri_heart-line.png">Salvar os Favoritos</span></p><p><span style="font-size: 12pt;" data-mce-style="font-size: 12pt;">Clique no coração e encontre os seus produtos favoritos com facilidade. Só não vai deixar esgotar, tá bom?</span></p><p><span class="text-primary-700 font-extrabold" style="font-size: 16pt; display: flex; flex-direction: row; align-items: center;" data-mce-style="font-size: 16pt; display: flex; flex-direction: row; align-items: center;"><img class="mr-2" src="https://assets.decocache.com/lojastorra-2/c712e621-606a-42b7-90ae-b1e2f9cf1c4c/carbon_notification.png" width="31&quot;" height="31" data-mce-src="https://assets.decocache.com/lojastorra-2/c712e621-606a-42b7-90ae-b1e2f9cf1c4c/carbon_notification.png">Ative as Notificações</span></p><p><span style="font-size: 12pt;" data-mce-style="font-size: 12pt;">Receba as notificações e não perca as promoções e novidades que chegam todos os dias no APP Torra para você.</span></p>',
};
