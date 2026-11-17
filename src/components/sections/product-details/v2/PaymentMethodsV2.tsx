import { useState } from 'react';
import { Drawer } from '../../../ui/Drawer';
import { Icon } from '../../../ui/Icon';
import { Image } from '../../../ui/Image';
import { Product, getProductPricing } from '../../../../sdk/vtex/product';
import { useGlobalConfig } from '../../../../hooks/useGlobalConfig';
import { formatPrice } from '../../../../sdk/format';
import type { PaymentMethodConfig } from '../payment-methods';

const PIX_DISCOUNT = 0.03;

type Installment = { billingDuration: number; billingIncrement: number };

// Conteúdo fixo por enquanto — depois será administrado pelo CMS.
const METHODS: {
	methodId: PaymentMethodConfig['methodId'];
	title: string;
	intro: string;
	bullets: string[];
}[] = [
	{
		methodId: 'Pix',
		title: 'Pix',
		intro: 'Pagamento rápido e seguro.',
		bullets: ['Aprovação imediata.', 'Desconto quando houver campanha vigente.', 'Disponível para pagamento à vista.'],
	},
	{
		methodId: 'Cartão Torra',
		title: 'Cartão Torra',
		intro: 'Mais vantagens para quem compra na Torra.',
		bullets: [
			'Parcele suas compras em condições especiais.',
			'Consulte as ofertas disponíveis para o Cartão Torra.',
			'Sujeito à aprovação de crédito.',
		],
	},
	{
		methodId: 'Cartão de Crédito',
		title: 'Cartões de crédito',
		intro: 'Aceitamos as principais bandeiras.',
		bullets: [
			'Parcelamento conforme as condições deste produto.',
			'Consulte as parcelas disponíveis acima.',
			'Bandeiras: Visa, Mastercard, Elo, American Express, Hipercard e Diners Club.',
		],
	},
];

const InstallmentsBox = ({ installments }: { installments: Installment[] }) => {
	const [isOpen, setIsOpen] = useState(false);
	const MAX = 3;
	const visible = isOpen ? installments : installments.slice(0, MAX + 1);
	const canExpand = installments.length > MAX;

	return (
		<div className="border-neutral-4 mt-3 w-fit min-w-[200px] rounded-2xl border px-6 py-4">
			<ul className="relative flex flex-col gap-y-3 text-sm">
				{visible.map(({ billingDuration, billingIncrement }, index) => (
					<li
						key={billingDuration}
						className={canExpand && !isOpen && index === MAX ? 'opacity-30' : undefined}
					>
						<strong>
							{billingDuration}x de {formatPrice(billingIncrement)}
						</strong>{' '}
						sem juros
					</li>
				))}
			</ul>
			{canExpand && (
				<button
					type="button"
					aria-expanded={isOpen}
					onClick={() => setIsOpen(!isOpen)}
					className="text-primary-700 mt-2 inline-flex items-center gap-1 text-sm font-semibold"
				>
					<span className="underline">{isOpen ? 'Ver menos' : 'Ver mais'}</span>
					<Icon id={isOpen ? 'DescChevronUp' : 'DescChevronDown'} width={13} height={7} />
				</button>
			)}
		</div>
	);
};

/** Botão "Formas de pagamento" da PDP Versão 2: abre um drawer lateral com as condições. */
export const PaymentMethodsV2 = ({ product }: { product: Product }) => {
	const [open, setOpen] = useState(false);
	const { paymentMethodsConfigs } = useGlobalConfig();
	const { price, installments = [], bestInstallment } = getProductPricing(product);

	if (installments.length === 0) return null;

	const installmentsFor = (methodId: PaymentMethodConfig['methodId']): Installment[] =>
		installments.filter(({ priceComponentType }) =>
			methodId === 'Cartão de Crédito'
				? bestInstallment?.priceComponentType.toLowerCase() === priceComponentType.toLowerCase()
				: priceComponentType.toLowerCase() === methodId.toLowerCase(),
		);

	return (
		<div className="ml-auto shrink-0">
			<button
				type="button"
				onClick={() => setOpen(true)}
				className="border-primary-700 text-primary-700 flex items-center gap-x-1 rounded-full border px-3 py-1.5 text-xs"
			>
				Formas de pagamento
				<Icon id="PaymentMethodsChevron" height={6} width={12} className="translate-y-0.5" />
			</button>

			<Drawer open={open} onClose={() => setOpen(false)} openMode="rtl" portalZLevel="z-drawer-l1">
				<div className="flex h-dvh w-[90vw] max-w-[420px] flex-col overflow-y-auto bg-white px-6 py-8 lg:rounded-l-2xl">
					<div className="mb-4 flex items-center justify-between">
						<h2 className="text-neutral-0 text-lg font-bold">Formas de Pagamento</h2>
						<button type="button" aria-label="Fechar formas de pagamento" onClick={() => setOpen(false)}>
							<Icon id="X" size={20} />
						</button>
					</div>

					<div className="flex flex-col gap-y-6">
						{METHODS.map(({ methodId, title, intro, bullets }) => {
							const image = paymentMethodsConfigs.find((c) => c.methodId === methodId)?.image;
							const methodInstallments = installmentsFor(methodId);
							const isPix = methodId === 'Pix';

							return (
								<section key={methodId}>
									<div className="flex items-center gap-x-2">
										{image?.src ? (
											<Image
												unoptimized
												src={image.src}
												alt={title}
												width={image.width ?? 36}
												height={image.height ?? 24}
											/>
										) : null}
										<h3 className="text-neutral-0 text-sm font-semibold">{title}</h3>
									</div>
									<div className="text-neutral-1 mt-3 text-sm">
										<p>{intro}</p>
										<ul className="list-disc pl-6">
											{bullets.map((b) => (
												<li key={b}>{b}</li>
											))}
										</ul>
									</div>
									{isPix ? (
										<div className="border-neutral-4 mt-3 w-fit rounded-full border px-6 py-2.5 text-sm">
											(3% OFF) <strong>{formatPrice(price * (1 - PIX_DISCOUNT))}</strong>
										</div>
									) : methodInstallments.length > 0 ? (
										<InstallmentsBox installments={methodInstallments} />
									) : null}
								</section>
							);
						})}
					</div>
				</div>
			</Drawer>
		</div>
	);
};
