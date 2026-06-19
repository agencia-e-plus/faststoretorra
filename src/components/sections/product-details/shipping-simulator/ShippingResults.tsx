import { formatPrice, formatShippingEstimate } from '../../../../sdk/format';
import { getShippingMethods } from './utils';
import type { ShippingSla } from '@faststore/core/api';

interface ShippingResultsProps {
	slas: ShippingSla[];
	renderOnlyShipping?: boolean;
}

export const ShippingResults = ({ slas, renderOnlyShipping }: ShippingResultsProps) => {
	const methods = getShippingMethods(slas, renderOnlyShipping);

	if (methods.length === 0) {
		return (
			<div className="p-2">
				<span>CEP inválido</span>
			</div>
		);
	}

	return (
		<table className="text-neutral-1 mt-5 w-full border-separate border-spacing-y-4 text-sm">
			<tbody>
				{methods.map((method) => (
					<tr key={method.id ?? method.carrier ?? method.displayName}>
						<td className="max-w-[100px] capitalize">
							<span
								className={
									method.displayName.toLowerCase() === 'turbo'
										? 'text-primary-700 thunderbolt font-black'
										: ''
								}
							>
								{method.displayName.toLowerCase()}
							</span>
						</td>
						<td className="max-w-[100px] text-center">
							{method.shippingEstimate ? formatShippingEstimate(method.shippingEstimate) : ''}
						</td>
						<td className="max-w-[100px] text-center">
							{method.price === 0 ? 'Grátis' : formatPrice(method.price ?? 0)}
						</td>
					</tr>
				))}
			</tbody>
		</table>
	);
};
