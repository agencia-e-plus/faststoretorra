import type { FooterProps } from './Footer';

/**
 * Conteúdo espelhado do bloco público `Footer - 01` em `/live/release` da Deco (Lojas Torra).
 * Use até o CMS VTEX estar preenchido com os mesmos campos.
 */
export const FOOTER_MOCK: FooterProps = {
	skipLazyLoadingSection: true,
	sectionProps: {},
	seo: '<p><strong>Lojas Torra: a moda do preço baixo</strong></p><p>A Torra é uma rede varejista que conta com 90 lojas em 17 estados brasileiros, além da loja online - site e aplicativo.<br>Fundada há 33 anos no coração do Brás, a empresa foi criada com o sonho de transformar <br>o varejo popular, tornando-se a verdadeira moda do preço baixo.</p>',
	aboutUs: [
		{ label: 'Quem Somos', url: '/institucional/quem-somos' },
		{ label: 'Nossas Lojas', url: 'https://www.lojastorra.com.br/encontre-uma-loja' },
		{ label: 'Trabalhe Conosco', url: 'https://lojastorra.gupy.io/' },
		{ label: 'Política de Privacidade', url: '/institucional/politica-de-privacidade' },
		{
			label: 'Código de Ética & Conduta',
			url: 'https://torratorra.vteximg.com.br/arquivos/codigo-de-etica-e-conduta-torra.pdf',
		},
		{ label: 'Novos Fornecedores', url: 'https://l.lojastorra.com.br/novos-fornecedores/' },
		{ label: 'Agendamento de Fornecedores', url: 'https://fornecedor.torratorra.com.br:4100/' },
		{ label: 'Relatório de Transparência', url: '/relatorio-de-transparencia' },
		{ label: 'Termo de Uso', url: '/termo-de-uso' },
	],
	help: [
		{ label: 'Minha Conta', url: '/_secure/account#/' },
		{ label: 'Meus Pedidos', url: '/_secure/account#/orders' },
		{ label: 'Política de Pagamento', url: '/institucional/politica-de-pagamento' },
		{ label: 'Política de Entrega', url: '/institucional/politica-de-entrega' },
		{ label: 'Regulamentos Promocionais', url: '/institucional/regulamentos-promocionais' },
		{ label: 'Trocas e Devoluções', url: '/institucional/trocas-e-devolucoes' },
		{ label: 'Fale Conosco', url: '/institucional/fale-conosco' },
		{ label: 'Clique e Retire', url: '/clique-e-retire' },
	],
	card: {
		links: [
			{ label: 'APP Cartão Torra', url: 'https://cartaotorra.com.br/' },
			{ label: '2ª via de fatura', url: 'https://fideliza.cartaotorra.com.br/' },
			{ label: 'Faça seu cartão', url: 'https://www.cartaotorra.com.br/servicos/faca-o-seu/' },
		],
		benefits:
			'<h3><strong>Benefícios:</strong></h3><p>- <strong>Até 10x sem juros</strong> em toda Loja Virtual</p><p>- <strong>10% de desconto</strong> na primeira compra</p><p>- <strong>Até 40 dias</strong> para começar a pagar</p>',
	},
	specialCollections: [
		{
			label: 'Baixe o app',
			url: '/app-torra?is_retargeting=true&source_caller=ui&shortlink=6o8muno3&c=Baixe%20o%20App%20-%20Home%20Inferior&pid=QR_code&deep_link_value=torratorra%3A%2F%2F&af_xp=qr',
		},
		{ label: 'Black Friday', url: 'https://www.lojastorra.com.br/black-friday-lojas-torra' },
		{ label: 'Cupons Torra', url: '/cupons-torra' },
		{ label: 'Promoção de Natal', url: 'https://l.lojastorra.com.br/promocao-natal/' },
	],
	certificates: [
		{ icon: 'VtexCertified', width: 58, height: 35 },
		{ icon: 'LetsEncrypt', width: 49, height: 37 },
	],
	findShopLink: 'https://www.lojastorra.com.br/encontre-uma-loja',
	sac: '<p><strong>Contato</strong><br>(11) 4020-9766&nbsp;<br>lojavirtual@lojastorra.com.br</p><p><strong>Whatsapp</strong><br>(11) 4020-9766 <a target="_blank" rel="noopener noreferrer nofollow" href="https://api.whatsapp.com/send?phone=551140209766&amp;text=Ol%C3%A1%20equipe%20Torra,%20preciso%20de%20uma%20ajuda.">(Opção 2</a>)</p><p>Seg. à Sex. das 8h às 17h<br>Exceto Feriados</p>',
	socialLinks: [
		{
			text: 'Facebook',
			icon: 'Facebook',
			href: 'https://pt-br.facebook.com/LojasTorra',
			bgColor: '#206ae5',
			external: true,
			iconWidth: 8,
			iconHeight: 17,
		},
		{
			text: 'Instagram',
			icon: 'Instagram',
			href: 'https://www.instagram.com/lojastorra',
			bgColor: '#fc4d7c',
			external: true,
			iconWidth: 18,
			iconHeight: 18,
		},
		{
			text: 'Tiktok',
			icon: 'Tiktok',
			href: 'https://www.tiktok.com/@lojastorra',
			bgColor: '#09001e',
			external: true,
			iconWidth: 18,
			iconHeight: 18,
		},
		{
			text: 'Youtube',
			icon: 'Youtube',
			href: 'https://www.youtube.com/channel/UCmR9GomJR7Cs-PTipnDdseg',
			bgColor: '#e50002',
			external: true,
			iconWidth: 18,
			iconHeight: 18,
		},
		{
			text: 'Linkedin',
			icon: 'Linkedin',
			href: 'https://br.linkedin.com/company/lojastorra',
			bgColor: '#016ec4',
			external: true,
			iconWidth: 18,
			iconHeight: 18,
		},
		{
			text: 'Blog',
			icon: 'Blog',
			href: 'https://blog.lojastorra.com.br',
			bgColor: '#ff5722',
			external: true,
			iconWidth: 30,
			iconHeight: 28,
		},
	],
	paymentMethods: [
		{
			alt: 'Dinners Club',
			image: 'https://assets.decocache.com/lojastorra-2/71e70e4c-2164-4620-8b79-5a990f5ec73e/1742417207868-00f83088-8e4d-462f-8c1e-2e57431f313c',
		},
		{
			alt: 'Hipercard',
			image: 'https://assets.decocache.com/lojastorra-2/88c90611-a3f3-4322-be03-87f0b8c27491/1742417208999-e0be1e04-0812-486e-ae02-838c67336574',
		},
		{
			alt: 'American Express',
			image: 'https://assets.decocache.com/lojastorra-2/4b79c3d2-cc97-4e2b-af32-db2453782186/1742417210170-c0600c87-4a8f-4ed2-959a-b9cbddfb43a0',
		},
		{
			alt: 'Elo',
			image: 'https://assets.decocache.com/lojastorra-2/26cee2b5-3bdd-4b91-b2f2-63cfed91d0da/1742417211091-96dc0dd0-c210-4116-b0f7-b17424587dbd',
		},
		{
			alt: 'MasterCard',
			image: 'https://assets.decocache.com/lojastorra-2/7ab913d8-7abf-42d6-a1eb-df4f08aa9526/1742417212240-9bd5154c-fe7b-401c-a91a-b666bd746273',
		},
		{
			alt: 'Visa',
			image: 'https://assets.decocache.com/lojastorra-2/b5200a2c-6da6-4b57-ae95-c59d7875aeee/1742417213237-e8f8f8a1-4353-455e-96b7-0a3f3986f511',
		},
		{
			alt: 'Torra',
			image: 'https://assets.decocache.com/lojastorra-2/15951fd1-c995-4edc-9489-c66ac017129e/1742417214174-ab9f6476-29ef-47e4-a8ee-4ad5ed69531d',
		},
		{
			alt: 'Pix',
			image: 'https://assets.decocache.com/lojastorra-2/7160a842-2d73-4d5f-88f4-40223b40a8e6/1742417215174-8514adf9-2ad7-430d-a7bb-f8b875191173',
		},
	],
};
