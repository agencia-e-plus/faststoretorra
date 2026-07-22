import { useState } from 'react';
import { Modal } from '../../../ui/Modal';
import { Icon } from '../../../ui/Icon';
import { Image, Props as ImageProps, ImageSchema } from '../../../ui/Image';
import { Product, getProductPricing } from '../../../../sdk/vtex/product';
import { RichText } from '../../../ui/RichText';
import { useGlobalConfig } from '../../../../hooks/useGlobalConfig';

export interface PaymentMethodConfig {
	/** Payment-method key. Named `methodId` (not `id`) because CP array items reserve `id` as a numeric structural field. */
	methodId: 'Cartão Torra' | 'Pix' | 'Boleto' | 'Ame' | 'Pic Pay' | 'Cartão de Crédito';
	image: ImageProps;
	label?: string;
	active?: boolean;
	installmentText?: string;
	max?: number;
}

export interface PaymentMethodsItemProps {
	product: Product;
	config: PaymentMethodConfig;
}
export const PaymentMethodsItem = ({ product, config }: PaymentMethodsItemProps) => {
	const [isOpen, setIsOpen] = useState(false);

	const {
		methodId,
		label,
		image,
		active = true,
		max = 10,
		installmentText = '**{{billingDuration}}x** de **R$ {{billingIncrement}}** sem juros',
	} = config;

	const isPix = methodId.toLowerCase() === 'pix';

	const { installments = [], bestInstallment } = getProductPricing(product);
	const matchedInstallments = installments.filter(({ priceComponentType }) => {
		if (methodId === 'Cartão de Crédito') {
			// filtra as parcelas da melhor opção de cartão de crédito
			return bestInstallment.priceComponentType.toLowerCase() === priceComponentType.toLowerCase();
		}

		return priceComponentType.toLowerCase() === methodId.toLowerCase();
	});

	const disabled = !active || matchedInstallments.length === 0;

	return (
		<div data-disabled={disabled ? '' : undefined} className="data-disabled:hidden">
			{/* label*/}
			<div className="flex items-center gap-x-2">
				<Image
					unoptimized // TODO: Remove
					src={image.src}
					alt={label ?? methodId}
					width={image.width}
					height={image.height}
				/>
				<span className="text-neutral-0 font-semibold">{label}</span>
			</div>

			{/* Installments */}
			<ul className="mt-5 flex flex-col gap-y-4">
				{matchedInstallments.slice(0, isOpen ? Infinity : max).map(({ billingDuration, billingIncrement }) => {
					const price = isPix ? billingIncrement * 0.97 : billingIncrement;

					const formattedInstallmentText = installmentText
						.replaceAll('{{billingDuration}}', billingDuration.toString())
						.replaceAll('{{billingIncrement}}', price.toFixed(2));

					return (
						<li className="text-neutral-1 text-sm [&>*:empty]:h-5">
							<RichText content={formattedInstallmentText} />
						</li>
					);
				})}

				{max < matchedInstallments.length && (
					<li
						className="cursor-pointer text-left text-sm font-bold text-[#FF5101] underline"
						onClick={() => setIsOpen(!isOpen)}
					>
						{isOpen ? '- Ver menos parcelas' : '+ Ver mais parcelas'}
					</li>
				)}
			</ul>
		</div>
	);
};

export interface PaymentMethodsModalProps {
	product: Product;
	configs: PaymentMethodConfig[];
	open: boolean;
	onClose: () => void;
}
export const PaymentMethodsModal = ({ product, configs, open, onClose }: PaymentMethodsModalProps) => {
	return (
		<Modal open={open} onClose={onClose}>
			<div className="w-full max-w-[580px]">
				{/* Header */}
				<div className="bg-primary-700 flex h-12 w-full items-center px-4 text-white">
					<span className="ml-auto block text-lg font-bold">Formas s de pagamento</span>
					<label
						className="ml-auto block cursor-pointer p-2"
						aria-label="Fechar o modal de formas de pagamento"
					>
						<Icon id="X" size={20} onClick={onClose} />
					</label>
				</div>

				{/* Body */}
				<div className="grid grid-cols-2 overflow-y-auto bg-white px-7 py-8">
					{configs.map((config) => {
						return <PaymentMethodsItem product={product} config={config} />;
					})}
				</div>
			</div>
		</Modal>
	);
};

export interface PaymentMethodsProps {
	product: Product;
}
export const PaymentMethods = ({ product }: PaymentMethodsProps) => {
	const { paymentMethodsConfigs } = useGlobalConfig();
	if (paymentMethodsConfigs.length === 0) return null;

	const { installments = [] } = getProductPricing(product);
	if (installments.length === 0) return null;

	const [open, setOpen] = useState(false);

	return (
		<div className="ml-auto">
			<span
				className="text-primary-700 flex cursor-pointer items-center gap-x-1 text-xs underline underline-offset-2"
				onClick={() => setOpen(true)}
			>
				Formas de pagamento
				<Icon id="PaymentMethodsChevron" height={6} width={12} className="translate-y-0.5" />
			</span>
			<PaymentMethodsModal
				product={product}
				configs={paymentMethodsConfigs}
				open={open}
				onClose={() => setOpen(false)}
			/>
		</div>
	);
};

export const PaymentMethodConfigSchema: SchemaObject<PaymentMethodConfig> = {
	type: 'object',
	title: 'Configuração de método de pagamento',
	required: ['methodId', 'image'],
	properties: {
		methodId: {
			type: 'string',
			title: 'ID do método',
			description:
				'Identificador do método de pagamento (não usar a prop `id` — reservada pelo Content Platform em arrays)',
			enum: ['Cartão Torra', 'Pix', 'Boleto', 'Ame', 'Pic Pay', 'Cartão de Crédito'],
		},
		image: ImageSchema,
		label: { type: 'string', title: 'Label', description: 'Nome a ser exibido no método de pagamento' },
		active: { type: 'boolean', title: 'Ativo', default: true },
		installmentText: {
			type: 'string',
			title: 'Texto de parcelamento',
			description: '{{billingDuration}} -> Quantidade de parcelas, {{billingIncrement}} -> Valor da parcela',
			default: '**{{billingDuration}}x** de **{{billingIncrement}}** sem juros',
		},
		max: { type: 'number', title: 'Máximo de parcelas', default: 10 },
	},
};
