import type { FreeShippingNoticeConfig } from './free-shipping';

export interface ShippingTexts {
	label: string;
	placeholder: string;
	button: string;
	dontKnowCEP: string;
}

export interface ShippingSimulatorProps {
	texts?: ShippingTexts;
	variant?: 'open' | 'closed';
	renderOnlyShipping?: boolean;
	showMethods?: boolean;
	/** Campo e botão unidos em formato pílula (PDP Versão 2). */
	rounded?: boolean;
	/** Aviso de frete grátis acima das opções de entrega (só PDP Versão 2). */
	freeShippingNotice?: FreeShippingNoticeConfig;
}

export const DEFAULT_SHIPPING_TEXTS: ShippingTexts = {
	label: 'Calcule o frete',
	placeholder: 'Digite seu CEP',
	button: 'Simular',
	dontKnowCEP: 'Não sei meu CEP',
};
