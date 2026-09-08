import { FormEvent, useCallback, useState } from 'react';
import { twMerge } from 'tailwind-merge';
import { useShippingSimulation } from '../../../../hooks/useShippingSimulation';
import { useShippingStore } from '../../../../hooks/useShippingStore';
import {
	formatPostalCodeInput,
	getMinDeliveryPrice,
	validatePostalCode,
} from '../../product-details/shipping-simulator/utils';
import type { ShippingTexts } from '../../product-details/shipping-simulator/types';
import { Button } from '../../../ui/Button';
import type { ShippingSla } from 'src/faststore/api';

const COUNTRY = 'BRA';

export interface ShippingItem {
	id: string;
	seller: string;
	quantity: number;
}

interface Props {
	items: ShippingItem[];
	texts: ShippingTexts;
	showMethods?: boolean;
}

export const ShippingSimulationMinicart = ({ items, texts }: Props) => {
	const [postalCode, setPostalCode] = useState('');
	const [loading, setLoading] = useState(false);
	const [errorMessage, setErrorMessage] = useState('');

	const { simulate } = useShippingSimulation();
	const shippingPrice = useShippingStore((state) => state.shippingPrice);
	const setSimulation = useShippingStore((state) => state.setSimulation);
	const clearSimulation = useShippingStore((state) => state.clearSimulation);

	const handleSimulation = useCallback(
		async (event?: FormEvent) => {
			event?.preventDefault();

			const err = validatePostalCode(postalCode);

			if (err) {
				setErrorMessage(err);
				return;
			}

			try {
				setLoading(true);

				const result = await simulate({
					postalCode: postalCode.replace(/\D/g, ''),
					country: COUNTRY,
					items: items.map(({ id, seller, quantity }) => ({
						id,
						seller,
						quantity,
					})),
				});

				const simulationSlas =
					result?.shipping?.logisticsInfo
						?.flatMap((info) => info?.slas ?? [])
						.filter((sla): sla is ShippingSla => sla != null) ?? [];

				const minPrice = getMinDeliveryPrice(simulationSlas);

				if (!simulationSlas.length || minPrice == null) {
					clearSimulation();
					setErrorMessage('Não encontramos frete para este CEP.');
					return;
				}

				setSimulation(simulationSlas, minPrice);
				setErrorMessage('');
			} catch {
				clearSimulation();
				setErrorMessage('Não foi possível calcular o frete. Tente novamente.');
			} finally {
				setLoading(false);
			}
		},
		[clearSimulation, items, postalCode, setSimulation, simulate],
	);

	const handleClear = () => {
		setPostalCode('');
		clearSimulation();
		setErrorMessage('');
	};

	return (
		<div className="cep-option mt-0 flex flex-col gap-2">
			<form className="flex flex-col items-start gap-x-2" onSubmit={handleSimulation}>
				<div className="flex w-full items-center gap-x-2">
					<div className="relative w-full">
						<input
							type="text"
							className={twMerge(
								'cep-input text-neutral-1 placeholder:text-neutral-3 flex h-9 w-full shrink-0 items-center justify-center rounded border bg-white px-3 py-1 pr-3 pl-3 text-base outline-offset-2 outline-none',
								errorMessage ? 'border-red-500' : 'border-neutral-4',
							)}
							placeholder={texts.placeholder}
							value={postalCode}
							maxLength={9}
							size={9}
							onChange={(e) => {
								setPostalCode(formatPostalCodeInput(e.currentTarget.value));
								setErrorMessage('');
							}}
							aria-label="Simular entrega, digite seu CEP"
						/>
					</div>

					{shippingPrice == null ? (
						<Button
							type="submit"
							loading={loading}
							className="cep-simular hover:bg-neutral-0 bg-primary-700 h-9 w-24 max-w-24 rounded text-sm font-normal text-white transition-colors"
						>
							{texts.button}
						</Button>
					) : (
						<Button
							type="button"
							loading={false}
							className="cep-simular hover:bg-neutral-0 bg-primary-700 h-9 w-24 max-w-24 rounded text-sm font-normal text-white transition-colors"
							onClick={handleClear}
						>
							Remover
						</Button>
					)}
				</div>
				{errorMessage ? <span className="text-xs text-red-400">{errorMessage}</span> : null}
			</form>
		</div>
	);
};
