import { FormEvent, useCallback, useState } from 'react';
import { twMerge } from 'tailwind-merge';
import { useShippingSimulation } from '../../../../hooks/useShippingSimulation';
import { Button } from '../../../ui/Button';
import { useProductDetailsContext } from '../ProductDetailsContext';
import { ShippingResults } from './ShippingResults';
import { formatPostalCodeInput, validatePostalCode } from './utils';
import type { ShippingSla } from '@faststore/core/api';

const COUNTRY = 'BRA';

export const ShippingSimulator = () => {
	const { selectedSkuId, product } = useProductDetailsContext();
	const { sku: defaultSkuId } = product ?? {};
	const { simulate } = useShippingSimulation();

	const [postalCode, setPostalCode] = useState('');
	const [loading, setLoading] = useState(false);
	const [errorMessage, setErrorMessage] = useState('');
	const [slas, setSlas] = useState<ShippingSla[] | null>(null);

	const skuId = selectedSkuId ?? defaultSkuId;
	const hasResult = slas !== null;
	const variantOpenAndClosed = true;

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

				setSlas(simulationSlas);
				setErrorMessage('');
			} finally {
				setLoading(false);
			}
		},
		[postalCode, selectedSkuId, simulate],
	);

	const handleClear = () => {
		setPostalCode('');
		setSlas(null);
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
					<span>Calcule o frete</span>
				</div>

				<div className={twMerge(variantOpenAndClosed && 'flex w-full gap-x-2')}>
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
							)}
							placeholder="Digite seu CEP"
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

					{!hasResult ? (
						<Button
							type="submit"
							loading={loading}
							className={twMerge(
								'cep-simular bg-neutral-1 hover:bg-neutral-0 h-10 w-full max-w-[100px] font-bold text-white transition-colors',
								variantOpenAndClosed && 'h-10!',
							)}
						>
							Simular
						</Button>
					) : (
						<Button
							type="button"
							loading={false}
							className={twMerge(
								'cep-simular bg-neutral-1 hover:bg-neutral-0 h-10 w-full max-w-[100px] font-bold text-white transition-colors',
								variantOpenAndClosed && 'h-10!',
							)}
							onClick={handleClear}
						>
							Remover
						</Button>
					)}
				</div>
			</form>

			<div>
				<a
					href="https://buscacepinter.correios.com.br/app/endereco/index.php"
					className="text-neutral-1 mt-1 ml-auto flex items-center gap-x-1.5 text-xs font-bold italic underline underline-offset-4"
					target="_blank"
					rel="noreferrer"
				>
					Não sei meu CEP
				</a>

				{hasResult && <ShippingResults slas={slas} />}
			</div>
		</div>
	);
};
