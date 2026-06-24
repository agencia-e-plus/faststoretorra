import type { FAQProps } from './FAQ';

const DEFAULT_SECTION_PROPS: FAQProps['sectionProps'] = {
	mobile: { marginTop: '0px', marginBottom: '0px' },
	desktop: { marginTop: '0px', marginBottom: '0px' },
};

/** Conteúdo espelhado do bloco FAQ (Clube de Afiliados / release). */
export const FAQ_MOCK: FAQProps = {
	sectionProps: DEFAULT_SECTION_PROPS,
	icon: 'Questions',
	title: 'Perguntas Frequentes',
	description: ' ',
	questions: [
		{
			question: 'O que é um afiliado?',
			answer: '<p><span style="color: rgb(0, 0, 0); font-size: 16px">Um afiliado é uma pessoa ou empresa que promove produtos por meio de links rastreáveis e recebe comissão por cada venda gerada para o anunciante.</span><br><br></p>',
		},
		{
			question: 'O que eu preciso para ser um afiliado? ',
			answer: '<p><span>Para participar, você precisa ter um canal de divulgação ativo, como redes sociais, blog, site, canal de conteúdo ou até WhatsApp. Não aceitamos perfis que se passem pela Torra.</span><span style="color: rgb(0, 0, 0); font-size: 12pt">&nbsp;</span><br></p>',
		},
		{
			question: 'O que é a Awin?',
			answer: '<p><span>A Awin é a plataforma parceira da Torra especializada em marketing de afiliados. É por meio dela que você pode se cadastrar no programa, gerar links personalizados, acompanhar seu desempenho em cliques e vendas, além de gerenciar o recebimento das suas comissões.</span><span style="color: rgb(0, 0, 0); font-size: 12pt">&nbsp;</span></p>',
		},
		{
			question: 'Quanto custa participar? ',
			answer: '<p><span style="color: rgb(0, 0, 0); font-size: 14.6667px">Nada. O cadastro no Clube de Afiliados Torra é totalmente gratuito. Você não precisa pagar nenhuma taxa de adesão, mensalidade ou valor mínimo para começar. Basta criar sua conta na plataforma Awin, solicitar entrada no programa da Torra e, assim que aprovado, já pode gerar seus links e começar a divulgar. Sem risco, sem investimento, só ganhos</span></p>',
		},
		{
			question: 'Quanto tempo leva para começar a ganhar dinheiro?',
			answer: '<p><span>Após sua aprovação no programa e a configuração dos seus links de afiliado na plataforma Awin, você já pode começar a divulgar produtos imediatamente. A partir disso, será possível acompanhar cliques, vendas geradas e o valor das comissões em tempo real pela plataforma. O valor mínimo para recebimento das comissões é de R$ 100,00, o saldo permanecerá acumulado e será somado às comissões futuras até alcançar o mínimo necessário para pagamento.</span><span style="color: rgb(0, 0, 0); font-size: 11pt">&nbsp;</span></p>',
		},
		{
			question: 'Quando recebo minha comissão?  ',
			answer: '<p><span>As comissões são processadas automaticamente pela plataforma Awin, que é a responsável pelo gerenciamento financeiro do programa. Cada venda gerada pelo seu link é registrada em tempo real no seu painel, onde você consegue acompanhar cliques, conversões e o valor acumulado. O pagamento segue o calendário oficial da Awin, que trabalha com ciclos de pagamento regulares. Para garantir o recebimento, é importante manter seus dados bancários sempre atualizados dentro da plataforma. O valor mínimo para recebimento das comissões é de R$ 100,00, caso esse valor não seja atingido em determinado período, o saldo permanecerá acumulado e será somado às comissões futuras até alcançar o mínimo necessário para pagamento.</span></p>',
		},
		{
			question: 'O valor da comissão pode ser convertido em voucher na Torra? ',
			answer: '<p><span>Não. O pagamento das comissões é depositado diretamente na sua conta bancária, sem exceções.</span><span style="color: rgb(0, 0, 0); font-size: 11pt">&nbsp;</span></p>',
		},
		{
			question: 'Como divulgar um produto específico com os links da Awin? ',
			answer: '<p><span>Você pode utilizar a ferramenta de Deeplink da Awin para criar links personalizados para produtos específicos. Basta copiar a URL do produto desejado, colar no gerador de Deeplink dentro da plataforma, e seu link de afiliado será criado automaticamente.</span><span style="color: rgb(0, 0, 0); font-size: 12pt">&nbsp;</span></p>',
		},
		{
			question: 'Posso ter um cupom nominal?',
			answer: '<p><span>O cupom nominal, aquele com o seu próprio nome, é um benefício exclusivo para afiliados que se destacam no programa. Ele é oferecido para quem demonstra consistência nas indicações, bom volume de vendas e engajamento com o programa ao longo do tempo. Além de ser um reconhecimento pelo seu desempenho, o cupom nominal tem um peso extra na conversão: as pessoas tendem a confiar mais em uma indicação quando veem o nome de alguém que conhecem associado a ela.</span><span style="color: rgb(0, 0, 0); font-size: 11pt">&nbsp;</span></p>',
		},
		{
			question: 'Preciso ter muitos seguidores?',
			answer: '<p><span style="color: rgb(0, 0, 0); font-size: 11pt">Não, de jeito nenhum. O Clube de Afiliados Torra é aberto para qualquer pessoa, independente do tamanho da audiência. Você não precisa ter perfil no Instagram, canal no YouTube ou milhares de seguidores no TikTok. Basta ter vontade de indicar. Muitos afiliados começam compartilhando o link no WhatsApp com amigos, familiares e colegas de trabalho&nbsp; e já geram comissão com isso. O que importa é a qualidade da sua indicação, não o número de pessoas que te seguem.</span></p>',
		},
		{
			question: 'Quando recebo minha comissão?',
			answer: '<p><span style="color: rgb(0, 0, 0); font-size: 11pt">As comissões são processadas automaticamente pela plataforma Awin, que é a responsável pelo gerenciamento financeiro do programa. Cada venda gerada pelo seu link é registrada em tempo real no seu painel, onde você consegue acompanhar cliques, conversões e o valor acumulado. O pagamento segue o calendário oficial da Awin, que trabalha com ciclos de pagamento regulares. Para garantir o recebimento, é importante manter seus dados bancários sempre atualizados dentro da plataforma.&nbsp;</span></p>',
		},
		{
			question: 'Posso fazer mais de um cadastro? ',
			answer: '<p><span>Não. É permitido somente um cadastro por CPF ou CNPJ.</span><span style="color: rgb(0, 0, 0); font-size: 12pt">&nbsp;</span></p>',
		},
		{
			question: 'As vendas são válidas para todas as lojas da Torra?',
			answer: '<p><span>Não, as vendas dos afiliados são válidas somente para a loja digital da Torra: site e aplicativo.</span></p>',
		},
		{
			question: 'Posso impulsionar a divulgação nas minhas redes sociais?',
			answer: '<p><span>Sim, você tem a liberdade de fazer a divulgação dos seus links como achar melhor. O único ponto é que não está autorizada a compra de palavras-chave do Google referentes à Torra ou termos relacionados.</span><span style="color: rgb(0, 0, 0); font-size: 11pt">&nbsp;</span></p>',
		},
		{
			question: 'Sou funcionário da Torra, posso participar?',
			answer: '<p><span>Sim, é possível participar, desde que fique claro que o cadastro como afiliado é totalmente independente do seu vínculo empregatício com a Torra. A atuação como afiliado não possui relação com o contrato de trabalho firmado com a empresa, sendo toda a operação, gestão de pagamentos, suporte e acompanhamento realizados exclusivamente pela plataforma Awin. Qualquer atividade relacionada ao programa de afiliados deve ser realizada fora do horário de expediente e não pode interferir nas suas responsabilidades profissionais dentro da Torra. Em caso de dúvidas operacionais, financeiras ou técnicas sobre o programa, a Awin é a responsável oficial pelo suporte.</span><span style="color: rgb(0, 0, 0); font-size: 12pt">&nbsp;</span></p>',
		},
		{
			question: 'Existe diferença na comissão para Pessoa Física e Pessoa Jurídica (CNPJ)?',
			answer: '<p><span style="color: rgb(0, 0, 0); font-size: 16px">As comissões variam de acordo com o perfil do parceiro:</span></p><p></p><ul><li><p><strong><span style="color: rgb(0, 0, 0); font-size: 16px">Influenciadores e perfis de achadinhos: </span></strong><span style="color: rgb(0, 0, 0); font-size: 16px">10% de comissão e até 12% para parceiros selecionados.</span></p></li><li><p><strong><span style="color: rgb(0, 0, 0); font-size: 16px">Sites de cupom, cashback e fidelidade:</span></strong><span style="color: rgb(0, 0, 0); font-size: 16px"> 5% de comissão.</span></p></li></ul>',
		},
		{
			question: 'Existe limite de vendas ou de ganhos? ',
			answer: '<p><span style="color: rgb(0, 0, 0); font-size: 16px">Não. Você pode realizar quantas vendas conseguir e receberá comissão sobre todas as vendas válidas geradas pelos seus links. As comissões são válidas somente para vendas aprovadas através dos links do site Lojas Torra parametrizados dentro da plataforma Awin.</span></p>',
		},
		{
			question: 'Existe valor mínimo para receber a comissão?',
			answer: '<p>Sim. O valor mínimo para recebimento das comissões é de R$ 100,00. Caso esse valor não seja atingido em determinado período, o saldo permanecerá acumulado e será somado às comissões futuras até alcançar o mínimo necessário para pagamento.<span style="color: rgb(0, 0, 0); font-size: 12pt">&nbsp;</span></p><p>As comissões são consideradas válidas somente para pedidos com status <strong>“Aprovado”</strong>, conforme registro na plataforma.<span style="color: rgb(0, 0, 0); font-size: 12pt">&nbsp;</span></p><p>A Torra reserva-se o direito de alterar, suspender ou encerrar o programa de afiliados, bem como revisar regras, benefícios, percentuais de comissão e demais condições do programa a qualquer momento, sem necessidade de aviso prévio.<span style="color: rgb(0, 0, 0); font-size: 11pt">&nbsp;</span></p><p><span style="font-size: 12pt">&nbsp;</span></p><p><strong>Não encontrou o que procurava? Descubra mais no </strong><a target="_blank" rel="noopener noreferrer nofollow" href="https://www.awin.com/br/faq"><strong><span style="color: #ff5900">FAQ da Awin</span></strong></a><strong>.</strong></p>',
		},
	],
};
