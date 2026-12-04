import { FormEvent, useCallback, useState } from 'react';
import { twMerge } from 'tailwind-merge';
import { useShippingSimulation } from '../../../../hooks/useShippingSimulation';
import { useShippingStore } from '../../../../hooks/useShippingStore';
import { Button } from '../../../ui/Button';
import { Icon } from '../../../ui/Icon';
import { usePDPContext } from '../../../../hooks/usePDPContext';
import { ShippingResults } from './ShippingResults';
import { FreeShippingNotice } from './FreeShippingNotice';
import { formatPostalCodeInput, getMinDeliveryPrice, validatePostalCode } from './utils';
import { DEFAULT_SHIPPING_TEXTS, type ShippingSimulatorProps } from './types';
import type { ShippingSla } from '@faststore/core/api';

const COUNTRY = 'BRA';

const roundedButton = 'h-12! max-w-[164px] shrink-0 rounded-r-full bg-[#222] text-base';

export type { ShippingTexts, ShippingSimulatorProps } from './types';

export const ShippingSimulator = ({
	texts,
	variant = 'open',
	renderOnlyShipping,
	showMethods = true,
	rounded = false,
	freeShippingNotice,
}: ShippingSimulatorProps) => {
	const resolvedTexts = { ...DEFAULT_SHIPPING_TEXTS, ...texts };
	const { selectedSkuId, product } = usePDPContext();
	const { sku: defaultSkuId } = product ?? {};
	const { simulate } = useShippingSimulation();
	const simulateResult = useShippingStore((state) => state.simulateResult);
	const shippingPrice = useShippingStore((state) => state.shippingPrice);
	const setSimulation = useShippingStore((state) => state.setSimulation);
	const clearSimulation = useShippingStore((state) => state.clearSimulation);

	const [postalCode, setPostalCode] = useState('');
	const [simulatedPostalCode, setSimulatedPostalCode] = useState('');
	const [loading, setLoading] = useState(false);
	const [errorMessage, setErrorMessage] = useState('');
	const [open, setOpen] = useState(false);

	const skuId = selectedSkuId ?? defaultSkuId;
	const variantOpenAndClosed = variant === 'open' || variant === 'closed';
	const hasResult = simulateResult !== null;
	const isFormVisible = variant !== 'closed' || open;

	const handleSimulation = useCallback(
		async (event?: FormEvent) => {
			event?.preventDefault();

			const err = validatePostalCode(postalCode);

			if (err) {
				setErrorMessage(err);
				return;
			}

			if (!skuId) {
				return;
			}

			try {
				setLoading(true);

				const result = await simulate({
					postalCode,
					country: COUNTRY,
					items: [
						{
							id: skuId,
							quantity: 1,
							seller: '1',
						},
					],
				});

				const simulationSlas =
					result?.shipping?.logisticsInfo
						?.flatMap((info) => info?.slas ?? [])
						.filter((sla): sla is ShippingSla => sla != null) ?? [];

				const minPrice = getMinDeliveryPrice(simulationSlas);
				setSimulation(simulationSlas, minPrice);
				setSimulatedPostalCode(postalCode);
				setErrorMessage('');
			} finally {
				setLoading(false);
			}
		},
		[postalCode, setSimulation, simulate, skuId],
	);

	const handleClear = () => {
		setPostalCode('');
		clearSimulation();
		setErrorMessage('');
	};

	return (
		<div className="cep-option mt-6 flex flex-col gap-2">
			<form
				className={twMerge(
					'flex items-center gap-x-2 lg:gap-x-5',
					variantOpenAndClosed && 'flex-col items-start!',
				)}
				onSubmit={handleSimulation}
			>
				<div
					className={twMerge(
						'text-neutral-1 flex items-center justify-between gap-x-2 text-sm font-bold whitespace-nowrap',
						variantOpenAndClosed && 'mb-3 w-full',
					)}
				>
					<span>{resolvedTexts.label}</span>

					{variant === 'closed' && (
						<button
							type="button"
							className="text-primary-700 flex items-center gap-1 text-sm font-bold italic"
							onClick={() => setOpen((current) => !current)}
						>
							{open ? (
								<Icon id="Close-Shipping" width={10} height={10} />
							) : (
								<Icon id="Calculator" width={10.5} height={13} />
							)}
							<span className="underline">{open ? 'Fechar' : 'Calcular'}</span>
						</button>
					)}
				</div>

				<div
					className={twMerge(
						variantOpenAndClosed && 'flex w-full gap-x-2',
						rounded && 'gap-x-0',
						variant === 'closed' && !isFormVisible && 'hidden',
					)}
				>
					<div className="relative w-full">
						<div
							className={twMerge(
								'pointer-events-none absolute left-1/2 z-20 w-full -translate-x-1/2 rounded transition-all',
								errorMessage ? '-top-20 opacity-100' : '-top-16 opacity-0',
							)}
						>
							<span className="grid min-h-10 place-items-center rounded bg-[#707070] py-2 text-center text-white">
								{errorMessage}
							</span>
							<div className="absolute left-1/2 h-0 w-0 -translate-x-1/2 border-t-16 border-r-10 border-l-10 border-t-[#707070] border-r-transparent border-l-transparent" />
						</div>

						<input
							type="text"
							className={twMerge(
								'cep-input placeholder:text-neutral-3 h-11 w-full bg-transparent px-5 text-sm text-[#9C9C9C] outline-none',
								'border outline-offset-2 focus-within:outline-2 focus-within:outline-[#707070]',
								errorMessage ? 'border-red-500' : 'border-neutral-4',
								rounded && 'h-12 rounded-l-full border-r-0 px-6',
							)}
							placeholder={resolvedTexts.placeholder}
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
							className={twMerge(
								'cep-simular bg-neutral-1 hover:bg-neutral-0 h-10 w-full max-w-[100px] font-bold text-white transition-colors',
								variantOpenAndClosed && 'h-10!',
								rounded && roundedButton,
							)}
						>
							{resolvedTexts.button}
						</Button>
					) : (
						<Button
							type="button"
							loading={false}
							className={twMerge(
								'cep-simular bg-neutral-1 hover:bg-neutral-0 h-10 w-full max-w-[100px] font-bold text-white transition-colors',
								variantOpenAndClosed && 'h-10!',
								rounded && roundedButton,
							)}
							onClick={handleClear}
						>
							Remover
						</Button>
					)}
				</div>
			</form>

			<div className={twMerge(variant === 'closed' && !isFormVisible && 'hidden')}>
				{resolvedTexts.dontKnowCEP && (
					<a
						href="https://buscacepinter.correios.com.br/app/endereco/index.php"
						className={twMerge(
							'text-neutral-1 mt-1 ml-auto flex items-center gap-x-1.5 text-xs font-bold italic underline underline-offset-4',
							rounded && 'mt-2 justify-end',
						)}
						target="_blank"
						rel="noreferrer"
					>
						{resolvedTexts.dontKnowCEP}
					</a>
				)}

				{freeShippingNotice &&
					hasResult &&
					simulatedPostalCode &&
					simulateResult &&
					simulateResult.length > 0 && (
						<FreeShippingNotice postalCode={simulatedPostalCode} config={freeShippingNotice} />
					)}

				{showMethods && hasResult && simulateResult && (
					<ShippingResults slas={simulateResult} renderOnlyShipping={renderOnlyShipping} />
				)}
			</div>
		</div>
	);
};
