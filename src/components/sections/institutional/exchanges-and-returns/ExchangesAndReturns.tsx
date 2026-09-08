import { useState } from 'react';
import { twMerge } from 'tailwind-merge';

import { Image } from '../../../ui/Image';
import { Section, SectionProps } from '../../../ui/Section';
import {
	EXCHANGES_AND_RETURNS_IMAGES,
	GENIUS_RETURNS_URL,
	actionButtonClassName,
	proseClassName,
} from './exchanges-and-returns.constants';
import { StoreExchangeModal } from './StoreExchangeModal';

export interface ExchangesAndReturnsProps {
	sectionProps: SectionProps;
}

interface ExchangeActionButtonsProps {
	onOpenStoreModal: () => void;
	className?: string;
}

const ExchangeActionButtons = ({ onOpenStoreModal, className }: ExchangeActionButtonsProps) => {
	return (
		<div
			className={twMerge(
				'bottom-12 left-0 z-20 flex w-full max-w-2xl flex-col items-center justify-center gap-4 rounded-xl bg-white/90 px-0 md:flex-row lg:px-6 lg:py-4',
				className,
			)}
		>
			<button type="button" className={twMerge(actionButtonClassName, 'mt-6 md:mt-0')} onClick={onOpenStoreModal}>
				Trocar na Loja física
			</button>
			<a className={actionButtonClassName} href={GENIUS_RETURNS_URL} target="_blank" rel="noopener">
				Trocar via correios
			</a>
		</div>
	);
};

export const ExchangesAndReturns = ({ sectionProps }: ExchangesAndReturnsProps) => {
	const [isStoreModalOpen, setIsStoreModalOpen] = useState(false);

	return (
		<Section {...sectionProps}>
			<div
				id="content"
				className="font-lato text-neutral-1 [&_a]:text-primary-700 [&_h2]:text-neutral-0 [&_h3]:text-neutral-0 mx-auto w-full max-w-7xl px-5 pb-12 lg:px-0 [&_a]:underline [&_h2]:mt-6 [&_h2]:mb-6 [&_h2]:font-bold [&_h3]:mt-5 [&_h3]:mb-5 [&_p]:text-base [&_ul]:mb-4 [&_ul]:ml-5 [&_ul]:list-disc"
			>
				<div className="border-neutral-4 mx-auto mb-8 w-full border-b lg:w-full" />
				<div className="[&_p:empty]:mt-2 [&_p:empty]:mb-2">
					<div className="flex items-center justify-center">
						<div className="mx-auto flex w-full max-w-7xl flex-col items-center px-5 pb-5 xl:px-0">
							<div className="relative mt-6 flex w-full flex-col items-center justify-between lg:flex-row lg:items-center">
								<div className="flex flex-col items-center lg:items-start">
									<div className="bottom-12 left-0 z-20 w-full max-w-2xl rounded-xl bg-white/90 px-0 py-0 lg:px-6 lg:py-4">
										<div className={proseClassName}>
											É possível que um produto comprado fique um pouco maior ou menor do que você
											desejava. Por isso, oferecemos facilidades para sua troca.
										</div>
									</div>
								</div>
								<ExchangeActionButtons
									onOpenStoreModal={() => setIsStoreModalOpen(true)}
									className="py-6"
								/>
							</div>
							<div className="relative flex w-full flex-col items-center justify-between lg:flex-row lg:items-center">
								<div className="flex flex-col items-center lg:items-start">
									<div className="bottom-12 left-0 z-20 w-full max-w-2xl rounded-xl bg-white/90 px-0 py-0 lg:px-6 lg:py-4">
										<div className={proseClassName}>
											<h2>
												<strong className="text-primary-700">POLÍTICA DE TROCAS</strong>
											</h2>
											<p>
												O prazo de TROCA é
												<strong>estendido de 7 para 30 dias corridos ❤️❤️❤️.</strong>
												Neste período, você poderá trocar sua(s) peça(s)
												<strong>em qualquer uma das 80 lojas espalhadas pelo Brasil.</strong>
											</p>
											<p>
												Além disso, você também possui a liberdade de solicitar a troca online.
												Basta clicar no botão "Trocar via correios" logo acima.
											</p>
											<br />
											<p>
												<strong className="text-primary-700">Como funcionam as trocas?</strong>
											</p>
											<ul>
												<li>
													Será enviado um vale-compras no valor da peça para que seja
													realizada uma nova compra na Loja Online.
												</li>
												<li>
													Esse vale-compras não inclui o valor de frete pago, uma vez que ele
													já foi cobrado pelo transportador.
												</li>
												<li>O prazo de validade do vale-compras de troca é de 2 meses.</li>
												<li>
													Para utilizar o vale-compras, basta adicionar o código no campo
													“Vale-Troca” no site ou “Vale-Compra” no APP ao escolher a forma de
													pagamento.
												</li>
												<li>
													Os produtos comprados em loja física não poderão ser trocados nas
													lojas online.
												</li>
												<li>
													Os vale-compras adquiridos em loja física não poderão ser usados na
													loja online e vice-versa.
												</li>
											</ul>
										</div>
									</div>
								</div>
								<Image
									unoptimized
									className="h-auto w-full max-w-2xl rounded-lg object-cover"
									src={EXCHANGES_AND_RETURNS_IMAGES.exchangePolicy}
									alt="POLÍTICA DE TROCAS"
									width={654}
									height={425}
									sizes="(max-width: 1023px) 100vw, 654px"
								/>
							</div>
						</div>
					</div>
					<div className="flex items-center justify-center">
						<div className="mx-auto flex w-full max-w-7xl flex-col items-center px-5 pb-0 lg:pb-9 xl:px-0">
							<div className="relative flex w-full flex-col items-center justify-center lg:flex-row lg:items-center">
								<ExchangeActionButtons
									onOpenStoreModal={() => setIsStoreModalOpen(true)}
									className="py-2"
								/>
							</div>
						</div>
					</div>
					<div className="flex items-center justify-center">
						<div className="mx-auto flex w-full max-w-7xl flex-col items-center px-5 pb-0 xl:px-0">
							<div className="relative flex w-full flex-col items-center justify-center lg:flex-row lg:items-center">
								<div className="flex flex-col items-center lg:items-start">
									<div className="bottom-12 left-0 z-20 w-full rounded-xl bg-white/90 px-0 py-4">
										<div className={proseClassName}>
											<p className="text-primary-700">
												<strong>
													Em caso da troca ser solicitada na loja online, a Lojas Torra se
													responsabiliza pela logística reversa de forma gratuita por cada
													compra vinculada ao seu cadastro, independente de quantos pedidos
													forem efetuados conosco e que, eventualmente necessite de envios ao
													nosso centro de distribuição. Caso esse código perca a validade, não
													será possível a concessão de uma nova reversa gratuita. Cada compra
													online possui 1 (uma) logistica reversa gratuita.
												</strong>
											</p>
											<br />
											<p>
												Os produtos deverão ser devolvidos sem indícios de uso ou avaria, com
												etiqueta e nota fiscal. Caso contrário, a Loja Online reserva o direito
												de devolver o produto ao cliente nas mesmas condições recebidas.
											</p>
											<br />
											<p className="pb-3">
												<strong>⚠️Importante: </strong> Não realizamos a troca dos seguintes
												produtos:
											</p>
											<ul>
												<li>• Calcinhas, Cuecas, Cintas modeladoras;</li>
												<li>• Bodies, Corseletes, Baby dolls;</li>
												<li>• Meias-calças;</li>
												<li>• Maiôs, Biquínis, Sungas;</li>
												<li>• Calçados com sinais de uso;</li>
												<li>• Perfumaria com lacre violado.</li>
											</ul>
										</div>
									</div>
								</div>
							</div>
						</div>
					</div>
					<div className="flex items-center justify-center">
						<div className="mx-auto flex w-full max-w-7xl flex-col items-center px-5 pb-0 xl:px-0">
							<div className="relative flex w-full flex-col items-center justify-between lg:flex-row lg:items-center">
								<Image
									unoptimized
									className="h-auto w-full max-w-2xl rounded-lg object-cover"
									src={EXCHANGES_AND_RETURNS_IMAGES.returnPolicy}
									alt="POLÍTICA DE DEVOLUÇÕES"
									width={654}
									height={425}
									sizes="(max-width: 1023px) 100vw, 654px"
								/>
								<div className="flex flex-col items-center lg:items-start">
									<div className="bottom-12 left-0 z-20 w-full max-w-2xl rounded-xl bg-white/90 px-0 py-6 lg:px-6 lg:py-4">
										<div className={proseClassName}>
											<h2>
												<strong className="text-primary-700">POLÍTICA DE DEVOLUÇÕES</strong>
											</h2>
											<p>
												<strong>
													Conforme artigo 49 do Código de defesa do consumidor, o prazo para
													desistência, cancelamento e devolução de compras efetuadas pela
													Internet é de até 7 (sete) dias corridos e no valor total pago no
													seu pedido, a partir da data de recebimento do produto, desde que
													sejam obedecidas as regras contidas em nossa Política de Troca e
													Devolução.
												</strong>
											</p>
											<br />
											<p>
												Os produtos devolvidos sem a comunicação de Troca ou Devolução pelo do
												nosso site ou atendimento serão reenviados ao cliente sem consulta
												prévia.
											</p>
											<br />
											<p>
												Assim que o produto chegar ao nosso Centro de Distribuição, será feita
												uma análise por nosso controle de qualidade.
												<strong>
													Caso o produto enviado não esteja de acordo com nossa política, a
													troca não será aceita e o mesmo será reenviado ao endereço de
													origem,
												</strong>
												reservando a Lojas Torra o direito de cobrar pelo frete.
											</p>
											<br />
											<p>
												O prazo para análise e resposta é de até 7 dias úteis, contados do
												recebimento do produto no nosso Centro de Distribuição.
											</p>
										</div>
									</div>
								</div>
							</div>
						</div>
					</div>
					<div className="flex items-center justify-center">
						<div className="mx-auto flex w-full max-w-7xl flex-col items-center px-5 pb-12 xl:px-0">
							<div className="relative flex w-full flex-col items-center justify-center lg:flex-row lg:items-center">
								<div className="flex flex-col items-center lg:items-start">
									<div className="bottom-12 left-0 z-20 w-full rounded-xl bg-white/90 px-0 py-4">
										<div className={proseClassName}>
											<p className="text-primary-700">
												<strong>
													Após a análise, o cliente será informado por e-mail ou Whatsapp.
												</strong>
											</p>
											<br />
											<p>
												No caso de devolução do pedido com pagamento realizado por cartão de
												crédito, o cancelamento será efetuado junto à administradora do seu
												cartão e o estorno poderá ocorrer em até duas faturas posteriores, de
												acordo com procedimentos internos da operadora do cartão, dos quais a
												Lojas Torra não pode intervir.
											</p>
											<br />
											<p>
												Para reembolso do pagamento por boleto bancário ou PIX, o valor total do
												pedido será depositado em conta bancária informado pelo titular da
												compra via formulário no sistema “Troca e Devolução” disponibilizado no
												botão "Trocar via correios" logo abaixo. Não é permitida a possibilidade
												de depósito em contas de terceiros. A devolução financeira será
												realizada em até 10 dias úteis após a chegada e análise do produto
												conforme política da empresa.
											</p>
											<br />
											<p>
												<strong>
													Não são aceitas devoluções em nossas lojas físicas de compras feitas
													em nossa loja online.
												</strong>
												Apenas TROCAS são permitidas nessa modalidade.
											</p>
										</div>
									</div>
								</div>
							</div>
						</div>
					</div>
					<div className="flex items-center justify-center">
						<div className="mx-auto flex w-full max-w-7xl flex-col items-center px-5 pb-12 xl:px-0">
							<div className="relative flex w-full flex-col items-center justify-center lg:flex-row lg:items-center">
								<ExchangeActionButtons
									onOpenStoreModal={() => setIsStoreModalOpen(true)}
									className="z-50 py-0"
								/>
							</div>
						</div>
					</div>
				</div>
			</div>
			<StoreExchangeModal open={isStoreModalOpen} onClose={() => setIsStoreModalOpen(false)} />
		</Section>
	);
};
