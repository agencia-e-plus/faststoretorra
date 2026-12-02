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
}

export const DEFAULT_SHIPPING_TEXTS: ShippingTexts = {
	label: 'Calcule o frete',
	placeholder: 'Digite seu CEP',
	button: 'Simular',
	dontKnowCEP: 'Não sei meu CEP',
};
