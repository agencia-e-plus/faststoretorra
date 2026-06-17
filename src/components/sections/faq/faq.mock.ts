import type { FAQProps } from './FAQ';

const DEFAULT_SECTION_PROPS: FAQProps['sectionProps'] = {
	mobile: { marginTop: '0px', marginBottom: '0px' },
	desktop: { marginTop: '0px', marginBottom: '0px' },
};

/** Conteúdo espelhado do bloco FAQ (Compre e Retire / release). */
export const FAQ_MOCK: FAQProps = {
	sectionProps: DEFAULT_SECTION_PROPS,
	icon: 'WhatsApp',
	title: 'Perguntas Frequentes',
	description: 'Dúvidas sobre o Aplicativo da Torra? A gente te ajuda :D',
	questions: [
		{
			question: 'Qual o prazo para retirada da minha compra?',
			answer: '<p>O Prazo estipulado de retirada do produto depende de alguns fatores:</p><p>1. Cep do cliente<br>2. Se a opção de retirada é em "loja" ou "retirada em locker"&nbsp;<br>3. À depender da loja escolhida&nbsp;<br>4. Estoque do item em loja *(O estoque das nossas lojas virtuais (site ou app), não é o mesmo estoque das lojas físicas, dependendo do item é necessário aguardar a chegada do produto no estoque da loja escolhida)*&nbsp;</p><p>Ao escolher sua opção de retirada, exibimos a informação de "Pronto em até x dias úteis".&nbsp;</p><p>Exemplos nas imagens:&nbsp;</p><p><img src="https://decoims.com/lojastorra-2/b45c38c2-aee4-4069-be1d-9d9cf5398484/1e7fcc61_1e7fcc614108736f903a4423e9c5e8dd.jpg" data-mce-src="https://decoims.com/lojastorra-2/b45c38c2-aee4-4069-be1d-9d9cf5398484/1e7fcc61_1e7fcc614108736f903a4423e9c5e8dd.jpg"></p><p><img src="https://decoims.com/lojastorra-2/b45c38c2-aee4-4069-be1d-9d9cf5398484/1e7fcc61_1e7fcc614108736f903a4423e9c5e8dd.jpg" data-mce-src="https://decoims.com/lojastorra-2/b45c38c2-aee4-4069-be1d-9d9cf5398484/1e7fcc61_1e7fcc614108736f903a4423e9c5e8dd.jpg"></p>',
		},
		{
			question: 'Todas as lojas físicas da Torra tem a opção de retirada em loja',
			answer: '<p>Algumas cidades ainda não trabalham com a opção de Clique e Retire em loja física. Você pode consultar a disponibilidade diretamente no seu carrinho ao informar o seu CEP na aba “Retirar” na hora do fechamento da compra.</p><p><img src="https://decoims.com/lojastorra-2/995ef5cc-92b2-4da6-beb4-be7e4fefcf85/5551b731_5551b731ba2ea43866d9440c84214018.jpg" width="280" height="164" data-mce-src="https://decoims.com/lojastorra-2/995ef5cc-92b2-4da6-beb4-be7e4fefcf85/5551b731_5551b731ba2ea43866d9440c84214018.jpg"></p>',
		},
		{
			question: 'Como fico sabendo que minha compra está disponível para retirada?',
			answer: '<p>A data de retirada é informada durante o fechamento da compra, na aba em que você seleciona o local em que deseja retirar a sua compra.<br><br></p><p><img src="https://decoims.com/lojastorra-2/7718374d-53a9-423f-9eb7-6332cdef1d8e/74fa6375_74fa63756017f339327a81239e42866c.jpg" width="380" height="200" data-mce-src="https://decoims.com/lojastorra-2/7718374d-53a9-423f-9eb7-6332cdef1d8e/74fa6375_74fa63756017f339327a81239e42866c.jpg"></p><p><img src="https://decoims.com/lojastorra-2/b45c38c2-aee4-4069-be1d-9d9cf5398484/1e7fcc61_1e7fcc614108736f903a4423e9c5e8dd.jpg" width="400" height="140" data-mce-src="https://decoims.com/lojastorra-2/b45c38c2-aee4-4069-be1d-9d9cf5398484/1e7fcc61_1e7fcc614108736f903a4423e9c5e8dd.jpg"></p>',
		},
		{
			question: 'Preciso pagar alguma taxa para retirar minha compra ?',
			answer: '<p>A opção de Clique e Retire em uma loja física é completamente gratuita, esse é um carinho da Lojas Torra consegue oferecer para os clientes. A opção de retirada em Locker, em outras localidades, cobra uma taxa que varia de acordo com o CEP informado.&nbsp;</p>',
		},
		{
			question: 'Posso enviar outra pessoa para retirar minha compra?',
			answer: '<p>Você pode enviar outra pessoa para retirar a sua compra, ela precisa estar com o seu documento e ter mais de 18 anos.</p><p><br data-mce-bogus="1"></p>',
		},
		{
			question: 'Preciso apresentar algum documento para retirar meu produto?',
			answer: '<p>Sim, solicitamos o seu documento com foto. No caso de outra pessoa retirar a sua encomenda, solicitamos o documento da pessoa que está retirando a compra e também o seu.&nbsp;</p>',
		},
		{
			question: 'Consigo retirar minha compra em qualquer dia e horário?',
			answer: '<p>As possibilidades de dia e horário de retirada são informadas no momento em que você escolhe a loja ou Locker no fechamento do pedido.</p><p>Consulte horários de atendimento das nossas lojas físicas:&nbsp;<br><span style="color: rgb(255, 81, 1);" data-mce-style="color: rgb(255, 81, 1);"><strong><a style="color: rgb(255, 81, 1);" href="https://www.lojastorra.com.br/encontre-uma-loja" target="_blank" rel="noopener" data-mce-style="color: rgb(255, 81, 1);" data-mce-href="https://www.lojastorra.com.br/encontre-uma-loja">https://www.lojastorra.com.br/encontre-uma-loja</a></strong></span></p>',
		},
	],
};
