'use client';

import { useState } from 'react';
import { twMerge } from 'tailwind-merge';

import { useWishlist } from '../../../hooks/useWishlist';
import { Button } from '../../ui/Button';
import { Icon } from '../../ui/Icon';

export interface WishlistButtonProps {
	productID: string;
	productGroupID?: string;
	className?: string;
	onProductAdded?: () => void;
}

export function WishlistButton({ productGroupID, productID, className, onProductAdded }: WishlistButtonProps) {
	const { items, isLoggedIn, refetch, addItem, removeItem, mutating } = useWishlist();
	const [localLoading, setLocalLoading] = useState(false);
	const [showTooltip, setShowTooltip] = useState(false);

	const loading = localLoading || mutating;

	const inWishlist = items.some((item) => item.productId === productGroupID && item.skuId === productID);

	const handleClick: React.MouseEventHandler<HTMLButtonElement> = async (event) => {
		event.stopPropagation();
		event.preventDefault();

		if (!isLoggedIn) {
			globalThis.alert('Por favor, faça login para adicionar produtos à sua lista de desejos.');
			return;
		}

		if (loading) return;

		try {
			setLocalLoading(true);

			if (inWishlist) {
				await removeItem({
					productId: productGroupID!,
					skuId: productID,
				});
			} else if (productID && productGroupID) {
				await addItem({
					productId: productGroupID,
					skuId: productID,
				});

				onProductAdded?.();

				setShowTooltip(true);
				setTimeout(() => {
					setShowTooltip(false);
				}, 2000);
			}

			await refetch();
		} finally {
			setLocalLoading(false);
		}
	};

	return (
		<div className={twMerge(showTooltip ? 'tooltip tooltip-left tooltip-open' : '')} data-tip="Favoritado!">
			<Button
				type="button"
				className={twMerge('gap-2', className)}
				loading={loading}
				aria-label="Adicionar à lista de desejos"
				onClick={handleClick}
				disabled={loading}
			>
				<span
					data-is-in-wishlist={inWishlist ? 'true' : undefined}
					className="bg-neutral-5 group/wishlist relative flex h-[34px] w-[34px] items-center justify-center rounded-full"
				>
					<Icon
						id="WishlistFill"
						size={18}
						className="text-primary-700 absolute opacity-0 transition-opacity group-hover/wishlist:opacity-100 group-data-[is-in-wishlist='true']/wishlist:opacity-100"
					/>
					<Icon
						id="Wishlist"
						size={18}
						className="absolute text-[#7C7C7C] transition-opacity group-hover/wishlist:opacity-0 group-data-[is-in-wishlist='true']/wishlist:opacity-0"
					/>
				</span>
			</Button>
		</div>
	);
}

export default WishlistButton;
