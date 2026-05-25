import { useUser } from '../../../hooks/useUser';
import { useWishlist } from '../../../hooks/useWishlist';
import { Button } from '../../ui/Button';
import { Icon } from '../../ui/Icon';
import { Product, getProductPricing } from '../../../sdk/vtex/product';

export interface Props {
	product: Product;
	onProductAdded?: () => void;
}

// TODO
function WishlistButton({ product, onProductAdded }: Props) {
	const { user } = useUser();
	const { isVariantOf, sku } = product;
	const { price } = getProductPricing(product);
	const { productGroupID } = isVariantOf;

	const { loading, addItem, removeItem, getItem } = useWishlist();
	const listItem = getItem();

	const isUserLoggedIn = Boolean(user.value?.email);
	const inWishlist = false; // Boolean(listItem);

	return (
		<Button
			className="gap-2"
			loading={loading}
			aria-label="Add to wishlist"
			onClick={async (e) => {
				e.stopPropagation();
				e.preventDefault();

				if (!isUserLoggedIn) {
					globalThis.alert('Por favor, faça login para adicionar produtos à sua lista de desejos.');
					return;
				}

				if (inWishlist) {
					await removeItem();
				} else {
					await addItem();
					onProductAdded?.();
				}
			}}
		>
			<span
				data-is-in-wishlist={inWishlist ? '' : undefined}
				className={
					'bg-neutral-5 group/wishlist relative flex h-[34px] w-[34px] items-center justify-center rounded-full'
				}
			>
				<Icon
					id="WishlistFill"
					size={18}
					className="text-primary-700 absolute opacity-0 transition-opacity group-hover/wishlist:opacity-100 group-data-is-in-wishlist/wishlist:opacity-100"
				/>
				<Icon
					id="Wishlist"
					size={18}
					className="absolute text-[#7C7C7C] transition-opacity group-hover/wishlist:opacity-0 group-data-is-in-wishlist/wishlist:opacity-0"
				/>
			</span>
		</Button>
	);
}

export default WishlistButton;
