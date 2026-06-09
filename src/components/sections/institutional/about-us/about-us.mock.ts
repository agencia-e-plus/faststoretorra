import type { AboutUsProps } from './AboutUs';

/** Conteúdo espelhado do bloco AboutUs em `section-sample.json` (release / institucional). */
export const ABOUT_US_MOCK: AboutUsProps = {
	sectionProps: {
		mobile: { marginTop: '0px', marginBottom: '0px' },
		desktop: { marginTop: '0px', marginBottom: '0px' },
	},
	sections: [
		{
			title: 'Lojas Torra',
			bannerAlt: 'vitrina das lojas torra',
			bannerSrc:
				'https://assets.decocache.com/lojastorra-2/f4450668-9afd-4a70-9bf7-f22096a883fd/1742417909300-1c548a9f-42fb-4955-baeb-b28f0551f9e2',
			content:
				'<h3><strong>Poder é ser quem você é!</strong></h3><p><br data-mce-bogus="1"></p><p>A Torra foi fundada no coração do Brás por quatro irmãos que tinham o sonho de transformar o varejo popular por meio da inovação e do empreendedorismo.</p><p><br data-mce-bogus="1"></p><p>Em 33 anos, a Torra expandiu sua presença para 90 lojas em 17 estados brasileiros, além da loja online - site e aplicativo. A empresa evoluiu sem perder suas raízes de simplicidade, honestidade e qualidade.</p><p><br data-mce-bogus="1"></p><p>Hoje, a rede varejista conta com um mix completo de produtos e ambientes pensados para o conforto do consumidor, a marca se orgulha de ser uma rede que alia modernidade, acolhimento e conexão com seu público.</p><p><br data-mce-bogus="1"></p><p>A Torra segue inovando e expandindo, reafirmando sua posição como \'A Moda do Preço Baixo\'.</p>',
		},
		{
			title: 'Nossa Cultura',
			content:
				'<p><strong>MISSÃO</strong><br>Vender produtos de moda com preço baixo e proporcionar bem-estar aos clientes por meio de uma experiência de compra agradável.</p><p><br><strong>VISÃO</strong><br>Ser a maior referência do país no varejo de moda com preços baixos, sendo sustentável e desejada por fornecedores, clientes, colaboradores e sociedade.</p><p><br><strong>VALORES</strong></p><ul><li>Transparência</li><li>Organização</li><li>Respeito</li><li>Resiliência</li><li>Agilidade<br></li></ul>',
			bannerAlt: 'caminhão das lojas torra',
			bannerSrc:
				'https://assets.decocache.com/lojastorra-2/ab9648c1-e1be-4ab2-b942-6f52feb7831a/1742417910889-ec97400f-e221-435f-87ba-1545ba15a1ef',
		},
	],
	contact: '',
};
