import { useCart } from '../../../hooks/useCart';
import { useUI } from '../../../hooks/useUI';
import { Icon } from '../../ui/Icon';

interface Props {
	countSameItems?: boolean;
}

export const CartButton = ({ countSameItems = false }: Props) => {
	const { setCartVisible, closeAll } = useUI();
	const { items } = useCart();

	const quantity = countSameItems ? items.reduce((acc, item) => acc + item.quantity, 0) : items.length;

	const onClick = () => {
		// sendEvent({
		// 	name: 'view_cart',
		// 	params: { currency, value: total, items },
		// });
		closeAll();
		setCartVisible(true);
	};
	return (
		<div
			className="relative flex h-fit cursor-pointer gap-2 px-0 py-0 text-start font-normal md:items-center md:justify-center md:gap-3"
			onClick={onClick}
		>
			<Icon id="Bag" size={20} strokeWidth={2} className="text-neutral-0 hover:text-primary-700" />

			<span className="bg-primary-700 absolute top-px -right-[15px] flex h-5 w-5 items-center justify-center rounded-full text-xs text-white">
				<span>{quantity}</span>
			</span>
		</div>
	);
};
