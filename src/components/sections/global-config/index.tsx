import { memo, useEffect } from 'react';
import { useGlobalConfig, type GlobalConfigProps } from '../../../hooks/useGlobalConfig';
import type { PaymentMethodConfig } from '../product-details/payment-methods';
import { parseMoneyValue } from '../../../sdk/format';

/** CMS legado (Deco) usava `id`; o schema atual exige `methodId` (CP reserva `id` em arrays). */
function normalizePaymentMethodsConfigs(
	configs: GlobalConfigProps['paymentMethodsConfigs'] | undefined,
): PaymentMethodConfig[] {
	if (!configs?.length) return [];

	return configs.flatMap((config) => {
		const legacy = config as PaymentMethodConfig & { id?: unknown };
		const methodId =
			legacy.methodId ??
			(typeof legacy.id === 'string' ? (legacy.id as PaymentMethodConfig['methodId']) : undefined);

		if (!methodId) return [];

		return [{ ...config, methodId }];
	});
}

export const GlobalConfig = memo((props: GlobalConfigProps) => {
	const setState = useGlobalConfig((state) => state.setState);

	useEffect(() => {
		setState({
			...props,
			paymentMethodsConfigs: normalizePaymentMethodsConfigs(props.paymentMethodsConfigs),
			freeShippingTarget: parseMoneyValue(props.freeShippingTarget),
			pixDiscount: parseMoneyValue(props.pixDiscount) ?? 0,
		});
	}, [props, setState]);

	useEffect(() => {
		if (window.location.pathname === '/') {
			console.log('[deploy] home carregada');
		}
	}, []);

	return null;
});
