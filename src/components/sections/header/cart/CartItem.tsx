import { useState } from 'react';
import { CartItemProps } from '../../../../hooks/useCart';
import { useItemStockLimit } from '../../../../hooks/useStockLimitsStore';
import { formatPrice } from '../../../../sdk/format';
import { productLink } from '../../../../sdk/productLink';
import { Button } from '../../../ui/Button';
import { Icon } from '../../../ui/Icon';
import { Image } from '../../../ui/Image';
import Link from 'next/link';
import QuantitySelector from './QuantitySelector';

export interface Props {
	item: CartItemProps;
	locale?: string;
	currency?: string;
	onUpdateQuantity: (id: string, quantity: number) => Promise<void>;
	removeItem: (id: string) => Promise<void>;
}

export const CartItem = ({ item, locale, currency, onUpdateQuantity, removeItem }: Props) => {
	const [loading, setLoading] = useState(false);

	const { price, listPrice, quantity, itemOffered, id, seller } = item;
	const { image: images = [], name: skuName, isVariantOf, sku } = itemOffered ?? {};
	const sellerId = seller?.identifier ?? '1';
	// Session-only cap (Zustand). Do not fall back to item.availableQuantity — that
	// field used to survive in IndexedDB and lock qty at 1 across refreshes.
	const maxQuantity = useItemStockLimit(sku ?? '', sellerId);
	const { name, skuVariants } = isVariantOf ?? {};
	const { slugsMap = {} } = skuVariants ?? {};
	const [image] = images;

	const slug = Object.values(slugsMap).find((value) => value.endsWith(sku)) ?? Object.values(slugsMap)[0];
	const url = slug
		? productLink({
				slug: slug.replace(/\/p\/?$/, ''),
			})
		: undefined;

	const isGift = price < 0.01;

	const handleUpdateQuantity = async (nextQuantity: number) => {
		if (loading) return;

		try {
			setLoading(true);

			if (nextQuantity === 0) {
				await removeItem(id);
			} else {
				await onUpdateQuantity(id, nextQuantity);
			}
		} catch (error) {
			console.error(error);
		} finally {
			setLoading(false);
		}
	};

	return (
		<div
			className="font-lato grid min-h-[118px] grid-rows-1 items-center gap-6 overflow-visible"
			style={{
				gridTemplateColumns: 'auto 1fr auto',
			}}
		>
			<Link href={url ?? '#'}>
				<Image
					width={79}
					height={118}
					className="aspect-79/118 h-full object-contain"
					src={image?.url}
					alt={image?.alternateName}
				/>
			</Link>

			<div className="flex flex-col gap-1">
				<Link href={url ?? '#'}>
					<span className="text-neutral-0 text-sm font-bold">{name ?? skuName}</span>
				</Link>
				<span className="text-neutral-1 text-xs font-bold">Tamanho: {skuName}</span>
				<div className="flex w-full flex-row items-center justify-between">
					<div className="flex min-w-0 items-center gap-2">
						{listPrice > price && (
							<span className="text-neutral-2 font-lato text-xs line-through">
								{formatPrice(listPrice, currency, locale)}
							</span>
						)}
						<span className="font-lato text-neutral-0 min-w-0 truncate text-base font-extrabold">
							{isGift ? 'Grátis' : formatPrice(price, currency, locale)}
						</span>
					</div>

					<div className="ml-2 shrink-0">
						<QuantitySelector
							disabled={loading}
							loading={loading}
							quantity={quantity}
							max={maxQuantity}
							handleUpdateQuantity={handleUpdateQuantity}
						/>
					</div>
				</div>
			</div>
			<Button disabled={loading} loading={loading} className="mr-4" onClick={() => handleUpdateQuantity(0)}>
				<span className="sr-only">remover item do carrinho</span>
				<Icon id="Trash" width={22} height={22} className="hover:text-primary-700 text-#8E8D8D" />
			</Button>
		</div>
	);
};

export default CartItem;
