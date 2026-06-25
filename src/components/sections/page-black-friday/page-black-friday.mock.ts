import { BLACK_FRIDAY_ASSETS } from './page-black-friday.assets';
import type { PageBlackFridayProps } from './page-black-friday.types';

export const PAGE_BLACK_FRIDAY_MOCK: PageBlackFridayProps = {
	sectionProps: {},
	categoriesTitle:
		'<h2>As melhores categorias para a <br><strong class="text-primary-700 font-black">BLACK FRIDAY LOJAS TORRA</strong></h2>',
	categoriesDescription:
		'<p>Todo mundo sabe que pensar em preço baixo é pensar na Torra. Mas, e se eu te contar que os preços vão baixar ainda mais? <br>Descubra agora quais categorias de roupas vão estar com promoção.</p><br><p>Prepare-se: <strong>A Black Friday Torra está chegando!</strong></p>',
	categorySlides: [
		{
			href: 'https://www.lojastorra.com.br/feminino',
			imageSrc: BLACK_FRIDAY_ASSETS.categories.feminina,
			imageAlt: 'Roupas Femininas',
			title: '<h3><span class="text-grey-500 text-xs block">BLACK FRIDAY 2026</span>Roupas Femininas</h3>',
			description:
				'<p>Na loja de roupas femininas do site você encontra blusas femininas baratas, calça jeans feminina em promoção, além de roupas sociais femininas que vão estar com desconto na Black Friday Torra.</p>',
		},
		{
			href: 'https://www.lojastorra.com.br/masculino',
			imageSrc: BLACK_FRIDAY_ASSETS.categories.masculina,
			imageAlt: 'Roupas Masculinas',
			title: '<h3><span class="text-grey-500 text-xs block">BLACK FRIDAY 2026</span>Roupas Masculinas</h3>',
			description:
				'<p>Aproveite as roupas masculinas para renovar as peças que estão faltando no guarda-roupa: camisa masculina, camiseta e camisa polo vão ser umas das principais escolhas para a Black Friday.</p>',
		},
		{
			href: 'https://www.lojastorra.com.br/infantil',
			imageSrc: BLACK_FRIDAY_ASSETS.categories.infantil,
			imageAlt: 'Roupa Infantil',
			title: '<h3><span class="text-grey-500 text-xs block">BLACK FRIDAY 2026</span>Roupa Infantil</h3>',
			description:
				'<p>Na Black Friday da Torra você encontra tudo de roupa infantil em promoção: roupa de bebê em promoção, blusa infantil barata, e todo enxoval que as crianças precisam para estar bem vestidas e confortáveis.</p>',
		},
		{
			href: 'https://www.lojastorra.com.br/casa',
			imageSrc: BLACK_FRIDAY_ASSETS.categories.casa,
			imageAlt: 'Casa',
			title: '<h3><span class="text-grey-500 text-xs block">BLACK FRIDAY 2026</span>Casa</h3>',
			description:
				'<p>Na categoria Casa você aproveita achadinhos de roupas de cama na promoção, tudo em cama, mesa e banho, produtos para cozinha e Lar Infantil.</p>',
		},
		{
			href: 'https://lojastorra.com.br/plus-size',
			imageSrc: BLACK_FRIDAY_ASSETS.categories.plusSize,
			imageAlt: 'Moda Plus Size',
			title: '<h3><span class="text-grey-500 text-xs block">BLACK FRIDAY 2026</span>Moda Plus Size</h3>',
			description:
				'<p>Aproveite o site e APP Torra para encontrar roupa plus size feminina e roupa plus size masculina. Anote a dica: as blusas plus size baratas vão estar com preço ainda mais especial.</p>',
		},
		{
			href: 'https://www.lojastorra.com.br/calcados',
			imageSrc: BLACK_FRIDAY_ASSETS.categories.calcados,
			imageAlt: 'Calçados',
			title: '<h3><span class="text-grey-500 text-xs block">BLACK FRIDAY 2026</span>Calçados</h3>',
			description:
				'<p>Os calçados em promoção têm opções para toda a família: calçado feminino, calçado masculino e calçado infantil para todas as idades. Aproveite os descontos e renove a sua sapateira.</p>',
		},
		{
			href: 'https://www.lojastorra.com.br/moda-intima',
			imageSrc: BLACK_FRIDAY_ASSETS.categories.intima,
			imageAlt: 'Moda Íntima',
			title: '<h3><span class="text-grey-500 text-xs block">BLACK FRIDAY 2026</span>Moda Íntima</h3>',
			description:
				'<p>Aproveite os descontos na categoria de roupa de baixo. Temos roupas íntimas femininas em promoção como calcinha e sutiã e também peças infantis e masculinas como meia e cueca.</p>',
		},
		{
			href: 'https://www.lojastorra.com.br/esporte-e-fitness',
			imageSrc: BLACK_FRIDAY_ASSETS.categories.fitness,
			imageAlt: 'Roupa Fitness',
			title: '<h3><span class="text-grey-500 text-xs block">BLACK FRIDAY 2026</span>Roupa Fitness</h3>',
			description:
				'<p>Invista na roupa de treino certa para alcançar os seus objetivos. Veja roupas de academia em promoção como calça legging, top fitness e regata tanto para o público feminino quanto masculino.</p>',
		},
	],
	sliderInterval: 10000,
	appTitle: '<h2>Acompanhe também no<br><strong class="text-primary-700 font-black">APP TORRA</strong></h2>',
	appImage: {
		src: BLACK_FRIDAY_ASSETS.mobileApp,
		width: 713,
		height: 642,
		alt: 'Baixe Agora o APP e não perca!',
	},
	appStoreUrl: 'https://app.lojastorra.com.br/Jsk9/4q0nshem',
	faqTitle: '<h2>Dúvidas <strong class="text-primary-700 font-black">FREQUENTES</strong></h2>',
	faqItems: [
		{
			question: '<h2>A Lojas Torra é confiável?</h2>',
			answer: 'Com certeza sim! A Torra tem mais de 30 anos de história e é uma rede varejista de moda com 90 lojas distribuídas em 18 estados brasileiros. A rápida expansão da empresa aconteceu baseada na confiança da comunidade, conquistando a fidelidade de diversas pessoas pelo Brasil inteiro. <br><br>Aqui, você pode comprar seguramente em um site de roupas femininas, masculinas, infantil e roupas plus size, além de calçados e itens para casa por preços baixos com o máximo de facilidade e segurança no processo de compras.<br><br>Fica de olho se você está no site correto (www.lojastorra.com.br) e em nossos selos de criptografia e segurança on-line que ficam na parte de baixo do site.',
		},
		{
			question: '<h2>O que é Black Friday 2026?</h2>',
			answer: 'A Black Friday Torra é a promoção mais aguardada do ano e simplesmente a melhor época para comprar roupas, oferecendo descontos em diversos produtos do site. Então, o que esperar da Black Friday Torra 2026?<br><ul class="list-disc"><li>Promoção em roupas femininas.</li><li>Promoção em roupas masculinas.</li><li>Promoção em roupas infantis.</li><li>Promoção em roupas plus size.</li><li>Promoções em moda íntima.</li><li>Promoção em moda praia.</li><li>Promoção em calçados.</li><li>Promoção para acessórios.</li><li>Promoção para casa.</li></ul><br>Não perca essa chance! Inscreva-se para ficar por dentro das promoções que vão esquentar o nosso site até a semana da Black Friday 2026.',
		},
		{
			question: '<h2>Quais os produtos mais buscados na Black Friday Torra?</h2>',
			answer: 'A Torra é reconhecida pelos seus produtos de preço baixo e muitas categorias arrasam na Black Friday. Entre as principais categorias estão:<br>Variados estilos de roupas femininas que englobam blusas, calças, camisas, jeans, vestidos, macacões, moletons, casacos, saias, shorts e bermudas, casacos e jaquetas.<br><br>Além das roupas femininas Black Friday, também recebemos muitas buscas de roupas masculinas: regatas, camisetas, camisas, polos, casacos e jaquetas, moletons, suéter e tricô, jeans, calças em promoção.<br><br>Para as promoções de roupas infantil, temos buscas para roupas para bebê, roupas para meninas e para meninos, roupas juvenil e adolescente.<br><br>Além das nossas roupas plus size, reconhecidas pelo nosso público que sabe que oferecemos grande variedade em blusas, calças, jeans, fitness, macacões, saias, shorts e bermudas, vestidos, casacos e jaquetas, moletons, polos, suéter e tricô.<br><br>As pessoas também aproveitam para buscar ofertas na moda íntima e na moda praia com os body, calcinhas, camisolas, cintas modeladoras, meia calça, meias, pijamas, sutiãs, samba-canção, cueca, pantufas, biquíni, maiô, sunga, saída de banho, chinelos, biquíni plus size, entre vários outros.<br><br>E quem não espera a Black Friday para trocar aqueles sapatinhos mais gastos? A Torra já está preparada com botas, mules, rasteirinhas, sandálias, sapatilhas, scarpin, tênis, chuteiras, sapatênis, sapato social.<br><br>Mas a gente já sabe que não adianta se arrumar inteiro e deixar a casa caidinha, né? Pode vir que separamos os itens de casa mais amados nas nossas Black Friday Torra: cobertores e mantas, colcha, fronha, jogo de cama, porta travesseiro, roupão, toalha de banho, decoração, cortinas, almofadas, tapetes, toalha de mesa.',
		},
		{
			question: '<h2>Quando é a Black Friday Torra 2026?</h2>',
			answer: 'A data oficial da Black Friday 2026 é 27 de novembro de 2026. Mas a Torra está desde já preparando algo especial para você, nosso cliente.<br><br>Aguarde e prepare-se!',
		},
		{
			question: '<h2>Como aproveitar as ofertas de Black Friday Torra 2026?</h2>',
			answer: 'A Black Friday Torra vai estar preparada com estoque recheado dos produtos mais buscados no nosso site, assim você completa o look e decora a sua casa com um precinho bem amigo. Então, nada de dormir no ponto e deixar a data passar, viu?<br>Para aproveitar as ofertas da Black Friday 2026 ao máximo, siga nossas dicas com o passo a passo:<br><br><ol class="list-decimal pl-5"><li>Inscreva-se aqui na página e acompanhe o seu e-mail. Vamos te avisar das promoções, cupons e ofertas de Black Friday.</li><li>Faça o seu Cartão Torra para aproveitar as condições de pagamento facilitado.</li><li>Baixe o APP Torra para acompanhar mais de perto todas as oportunidades e já fazer a sua lista de favoritos para a nossa Black Friday Torra!</li><li>Fique de olho no site Lojas Torra para descobrir as novas tendências de roupas femininas, roupas masculinas, roupas infantis, roupas plus size, moda praia, moda íntima, calçados, acessórios e itens para casa.</li></ol><br>Pronto, agora é só segurar a ansiedade e esperar a gente te avisar quando a Black Friday Torra começar.<br><br>Se organize e aproveite ao máximo esse momento que acontece apenas uma vez ao ano.',
		},
		{
			question: '<h2>Quais são as formas de pagamento da Torra?</h2>',
			answer: 'A Black Friday Torra tem várias formas de pagamento para todo mundo poder aproveitar as nossas promoções especiais em roupas, calçados e itens para casa.<br><ul class="list-disc"><li>Parcelamento em até 10x sem juros no Cartão Torra.</li><li>Parcelamento em até 6x sem juros em cartões de outras bandeiras.</li><li>PIX.</li><li>Picpay e do AME – que têm Cashback.</li></ul><br>Aliás, falando no Cartão Torra, você já conhece todos os seus benefícios?<br>Ele oferece 10% de desconto na primeira compra e até 10x sem juros em parcelas mínimas de R$30,00 - bem bacana, né? Faça o seu Cartão Torra desde já e garanta ainda mais condições especiais de pagamento na Black Friday Torra!',
		},
		{
			question: '<h2>Como funciona o frete Black Friday Torra?</h2>',
			answer: 'Todas as ofertas da Black Friday Torra já vão estar aplicadas nos produtos, então, é só inserir o seu CEP na hora de finalizar o carrinho e decidir entre o frete do Correios e das transportadoras. Confira se o endereço cadastrado está correto e espere no conforto de casa os seus produtos chegarem!<br>Além disso, temos novidades para cidades que tem loja física da Torra. Escolha a opção Clique e Retire para retirar a sua compra gratuitamente na nossa loja.<br>Se ainda tiver dúvidas sobre o processo de frente e entrega, dê uma olhada na nossa página de política de entrega.',
		},
		{
			question: '<h2>Quais são os canais de atendimento Black Friday Torra?</h2>',
			answer: 'Você pode conversar com a gente por todos os telefones listados na página de Fale Conosco! <br>O WhatsApp do site da Torra está disponível de segunda a sexta das 8h às 17h no número (11) 4020-9766 – opção 2. Você também pode entrar em contato pelo e-mail.<br>Acompanhe seus pedidos e solicite trocas ou devoluções por qualquer um desses canais.',
		},
		{
			question: '<h2>Qual é a política de Troca e Devolução Black Friday Torra?</h2>',
			answer: 'Se a peça de roupa não servir ou simplesmente não gostar do modelo, não se preocupe, a Torra tem uma política para trocas e devoluções na Black Friday 2026<br>O prazo da nossa troca é estendido para 30 dias e você pode realizar uma troca gratuita em cada compra. Além disso, as trocas podem ser realizadas em qualquer unidade da Torra ou no site/APP.<br>Para devoluções, seguimos o código de defesa do consumidor, com prazo de 7 dias após a compra e dentro dos padrões estabelecidos. Para mais informações, temos uma página com explicações mais completas sobre a nossa política de Troca e Devoluções.',
		},
	],
	contactTitle: '<h2><strong class="font-extrabold">FALE</strong><br>CONOSCO</h2>',
	contactContent:
		'<p><a href="mailto:contato@lojastorra.com.br" target="_blank"><strong class="flex flex-row gap-2"><svg aria-hidden="true" class="w-4 fill-white" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg"><path d="M464 64H48C21.49 64 0 85.49 0 112v288c0 26.51 21.49 48 48 48h416c26.51 0 48-21.49 48-48V112c0-26.51-21.49-48-48-48zm0 48v40.805c-22.422 18.259-58.168 46.651-134.587 106.49-16.841 13.247-50.201 45.072-73.413 44.701-23.208.375-56.579-31.459-73.413-44.701C106.18 199.465 70.425 171.067 48 152.805V112h416zM48 400V214.398c22.914 18.251 55.409 43.862 104.938 82.646 21.857 17.205 60.134 55.186 103.062 54.955 42.717.231 80.509-37.199 103.053-54.947 49.528-38.783 82.032-64.401 104.947-82.653V400H48z"></path></svg>Enviar e-mail</strong><br></a><strong class="flex flex-row gap-2"><svg aria-hidden="true" class="w-4 fill-white" viewBox="0 0 448 512" xmlns="http://www.w3.org/2000/svg"><path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"></path></svg>(11) 4020-9766</strong>Seg a Sexta das 8h às 17h<br>Exceto feriados<br><br><strong class="flex flex-row gap-2"><svg aria-hidden="true" class="w-4 fill-white" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg"><path d="M497.39 361.8l-112-48a24 24 0 0 0-28 6.9l-49.6 60.6A370.66 370.66 0 0 1 130.6 204.11l60.6-49.6a23.94 23.94 0 0 0 6.9-28l-48-112A24.16 24.16 0 0 0 122.6.61l-104 24A24 24 0 0 0 0 48c0 256.5 207.9 464 464 464a24 24 0 0 0 23.4-18.6l24-104a24.29 24.29 0 0 0-14.01-27.6z"></path></svg>(11) 4020-9766</strong>Seg a Sexta das 8h às 17h<br>Exceto feriados</p>',
	contactBackgroundImage: BLACK_FRIDAY_ASSETS.footerModel,
	companyInfo: '<p>Magazine Torra Torra LTDA | CNPJ: 22.685.030/0001-11</p>',
	socialLinks:
		'<a href="https://www.instagram.com/lojastorra/" target="_blank" rel="noopener noreferrer"><svg aria-hidden="true" class="w-4 fill-white" viewBox="0 0 448 512" xmlns="http://www.w3.org/2000/svg"><path d="M224.1 141c-63.6 0-114.9 51.3-114.9 114.9s51.3 114.9 114.9 114.9S339 319.5 339 255.9 287.7 141 224.1 141zm0 189.6c-41.1 0-74.7-33.5-74.7-74.7s33.5-74.7 74.7-74.7 74.7 33.5 74.7 74.7-33.6 74.7-74.7 74.7zm146.4-194.3c0 14.9-12 26.8-26.8 26.8-14.9 0-26.8-12-26.8-26.8s12-26.8 26.8-26.8 26.8 12 26.8 26.8zm76.1 27.2c-1.7-35.9-9.9-67.7-36.2-93.9-26.2-26.2-58-34.4-93.9-36.2-37-2.1-147.9-2.1-184.9 0-35.8 1.7-67.6 9.9-93.9 36.1s-34.4 58-36.2 93.9c-2.1 37-2.1 147.9 0 184.9 1.7 35.9 9.9 67.7 36.2 93.9s58 34.4 93.9 36.2c37 2.1 147.9 2.1 184.9 0 35.9-1.7 67.7-9.9 93.9-36.2 26.2-26.2 34.4-58 36.2-93.9 2.1-37 2.1-147.8 0-184.8zM398.8 388c-7.8 19.6-22.9 34.7-42.6 42.6-29.5 11.7-99.5 9-132.1 9s-102.7 2.6-132.1-9c-19.6-7.8-34.7-22.9-42.6-42.6-11.7-29.5-9-99.5-9-132.1s-2.6-102.7 9-132.1c7.8-19.6 22.9-34.7 42.6-42.6 29.5-11.7 99.5-9 132.1-9s102.7-2.6 132.1 9c19.6 7.8 34.7 22.9 42.6 42.6 11.7 29.5 9 99.5 9 132.1s2.7 102.7-9 132.1z"></path></svg></a><a href="https://pt-br.facebook.com/LojasTorra" target="_blank" rel="noopener noreferrer"><svg aria-hidden="true" class="w-4 fill-white" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg"><path d="M504 256C504 119 393 8 256 8S8 119 8 256c0 123.78 90.69 226.38 209.25 245V327.69h-63V256h63v-54.64c0-62.15 37-96.48 93.67-96.48 27.14 0 55.52 4.84 55.52 4.84v61h-31.28c-30.8 0-40.41 19.12-40.41 38.73V256h68.78l-11 71.69h-57.78V501C413.31 482.38 504 379.78 504 256z"></path></svg></a><a href="https://www.youtube.com/channel/UCmR9GomJR7Cs-PTipnDdseg" target="_blank" rel="noopener noreferrer"><svg aria-hidden="true" class="w-4 fill-white" viewBox="0 0 576 512" xmlns="http://www.w3.org/2000/svg"><path d="M549.655 124.083c-6.281-23.65-24.787-42.276-48.284-48.597C458.781 64 288 64 288 64S117.22 64 74.629 75.486c-23.497 6.322-42.003 24.947-48.284 48.597-11.412 42.867-11.412 132.305-11.412 132.305s0 89.438 11.412 132.305c6.281 23.65 24.787 41.5 48.284 47.821C117.22 448 288 448 288 448s170.78 0 213.371-11.486c23.497-6.321 42.003-24.171 48.284-47.821 11.412-42.867 11.412-132.305 11.412-132.305s0-89.438-11.412-132.305zm-317.51 213.508V175.185l142.739 81.205-142.739 81.201z"></path></svg></a><a href="https://br.linkedin.com/company/lojastorra" target="_blank" rel="noopener noreferrer"><svg aria-hidden="true" class="w-4 fill-white" viewBox="0 0 448 512" xmlns="http://www.w3.org/2000/svg"><path d="M416 32H31.9C14.3 32 0 46.5 0 64.3v383.4C0 465.5 14.3 480 31.9 480H416c17.6 0 32-14.5 32-32.3V64.3c0-17.8-14.4-32.3-32-32.3zM135.4 416H69V202.2h66.5V416zm-33.2-243c-21.3 0-38.5-17.3-38.5-38.5S80.9 96 102.2 96c21.2 0 38.5 17.3 38.5 38.5 0 21.3-17.2 38.5-38.5 38.5zm282.1 243h-66.4V312c0-24.8-.5-56.7-34.5-56.7-34.6 0-39.9 27-39.9 54.9V416h-66.4V202.2h63.7v29.2h.9c8.9-16.8 30.6-34.5 62.9-34.5 67.2 0 79.7 44.3 79.7 101.9V416z"></path></svg></a><a href="https://www.tiktok.com/@lojastorra" target="_blank" rel="noopener noreferrer"><svg aria-hidden="true" class="w-4 fill-white" viewBox="0 0 448 512" xmlns="http://www.w3.org/2000/svg"><path d="M448,209.91a210.06,210.06,0,0,1-122.77-39.25V349.38A162.55,162.55,0,1,1,185,188.31V278.2a74.62,74.62,0,1,0,52.23,71.18V0l88,0a121.18,121.18,0,0,0,1.86,22.17h0A122.18,122.18,0,0,0,381,102.39a121.43,121.43,0,0,0,67,20.14Z"></path></svg></a>',
};
