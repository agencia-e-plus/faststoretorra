import { FormEvent, useCallback, useState } from 'react';
import { twMerge } from 'tailwind-merge';
import { useShippingSimulation } from '../../../../hooks/useShippingSimulation';
import { useShippingStore } from '../../../../hooks/useShippingStore';
import {
	formatPostalCodeInput,
	getMinCartDeliveryPrice,
	validatePostalCode,
} from '../../product-details/shipping-simulator/utils';
import type { ShippingTexts } from '../../product-details/shipping-simulator/types';
import { Button } from '../../../ui/Button';
import type { ShippingSla } from '@faststore/core/api';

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

				const logisticsInfo = result?.shipping?.logisticsInfo ?? [];
				const simulationSlas = logisticsInfo
					.flatMap((info) => info?.slas ?? [])
					.filter((sla): sla is ShippingSla => sla != null);
				const minPrice =
					logisticsInfo.length === items.length
						? getMinCartDeliveryPrice(
								logisticsInfo.map((info) => ({
									slas: (info?.slas ?? []).filter((sla): sla is ShippingSla => sla != null),
								})),
							)
						: null;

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
								'cep-input flex h-[34px] w-full shrink-0 items-center justify-center rounded-[4px] border bg-white px-3 py-[3px] pr-[12px] pl-[11px] text-[16px] text-[#5C5C5C] outline-offset-2 outline-none placeholder:text-[#C4C4C4]',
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
							className="cep-simular hover:bg-neutral-0 h-[34px] w-[96px] max-w-[100px] rounded-[4px] bg-[#FF5101] text-sm font-normal text-white transition-colors"
						>
							{texts.button}
						</Button>
					) : (
						<Button
							type="button"
							loading={false}
							className="cep-simular hover:bg-neutral-0 h-[34px] w-[96px] max-w-[100px] rounded-[4px] bg-[#FF5101] text-sm font-normal text-white transition-colors"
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
