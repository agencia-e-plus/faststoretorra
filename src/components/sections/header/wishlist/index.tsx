import { Icon } from '../../../ui/Icon';

export const WishlistLink = () => {
	return (
		<div className="group relative">
			<a className="flex px-0 font-normal" href="/wishlist">
				<span className="sr-only">ver produtos favoritos</span>
				<Icon
					id="Wishlist"
					width={18}
					height={18}
					className="text-neutral-0 transition-opacity group-hover:hidden"
				/>
				<Icon
					width={18}
					height={18}
					id="WishlistFill"
					className="text-primary-700 hidden transition-opacity group-hover:block"
				/>
			</a>
			<ul className="bg-primary-700 font-lato absolute top-7 right-1/2 hidden translate-x-1/2 rounded-lg px-3 py-1 text-center text-xs text-white shadow-lg group-hover:block">
				<span
					aria-hidden="true"
					className="border-b-primary-700 absolute right-1/2 bottom-full size-0 translate-x-1/2 border-x-8 border-b-8 border-x-transparent"
				/>
				<li>
					<span>Favoritos</span>
				</li>
			</ul>
		</div>
	);
};
