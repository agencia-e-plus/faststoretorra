import { Fragment, useEffect, useState } from 'react';
import { useCart } from '../../../../hooks/useCart';
import { useGlobalConfig } from '../../../../hooks/useGlobalConfig';
import { usePDPContext } from '../../../../hooks/usePDPContext';
import { useBreadcrumb } from '../../../../hooks/useBreadcrumb';
import { getProductPricing } from '../../../../sdk/vtex/product';
import { formatPrice } from '../../../../sdk/format';
import { Icon } from '../../../ui/Icon';
import {
	DEFAULT_FREE_SHIPPING_MISSING,
	DEFAULT_FREE_SHIPPING_REACHED,
	FREE_SHIPPING_VALUE_TOKEN,
	getFreeShippingRemaining,
	type FreeShippingNoticeConfig,
} from './free-shipping';

interface FreeShippingNoticeProps {
	postalCode: string;
	config?: FreeShippingNoticeConfig;
}

/** Troca `{valor}` pelo valor formatado, em destaque. */
const withValue = (text: string, value: string) =>
	text.split(FREE_SHIPPING_VALUE_TOKEN).map((part, index) => (
		<Fragment key={index}>
			{index > 0 && <span className="text-primary-700 font-bold">{value}</span>}
			{part}
		</Fragment>
	));

/**
 * Aviso de frete grátis acima das opções de entrega (PDP Versão 2): informa se, ao adicionar
 * o produto, o pedido ganha frete grátis ou quanto ainda falta para ganhar.
 */
export const FreeShippingNotice = ({ postalCode, config }: FreeShippingNoticeProps) => {
	const [dismissed, setDismissed] = useState(false);
	const { product } = usePDPContext();
	const { subtotal } = useCart();
	const { freeShippingTarget } = useGlobalConfig();
	const breadcrumbList = useBreadcrumb();

	useEffect(() => setDismissed(false), [postalCode]);

	if (dismissed || !product) return null;

	// O último item do breadcrumb é o próprio produto.
	const categoryNames = breadcrumbList.itemListElement.slice(0, -1).map((item) => item.name);

	const remaining = getFreeShippingRemaining({
		postalCode,
		cartSubtotal: subtotal,
		productPrice: getProductPricing(product).price,
		target: freeShippingTarget,
		categoryNames,
		config,
	});

	if (remaining == null) return null;

	const texts =
		remaining > 0
			? { ...DEFAULT_FREE_SHIPPING_MISSING, ...config?.missing }
			: { ...DEFAULT_FREE_SHIPPING_REACHED, ...config?.reached };
	const value = formatPrice(remaining);

	return (
		<div
			className="text-neutral-1 mt-5 flex items-center gap-x-4 rounded-2xl border border-[#E2E2E2] px-5 py-3.5 text-sm"
			role="status"
			data-free-shipping-notice={remaining > 0 ? 'missing' : 'reached'}
		>
			<Icon id="Truck" width={32} height={20} className="shrink-0" />
			<p className="flex-1 leading-tight">
				{texts.text && <span>{withValue(texts.text, value)}</span>}
				{texts.text && texts.highlight && <br />}
				{texts.highlight && <strong className="font-bold">{withValue(texts.highlight, value)}</strong>}
			</p>
			<button
				type="button"
				className="shrink-0 p-1"
				aria-label="Fechar aviso de frete grátis"
				onClick={() => setDismissed(true)}
			>
				<Icon id="XMark" width={20} height={20} strokeWidth={1.5} />
			</button>
		</div>
	);
};
