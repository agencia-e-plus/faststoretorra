import { Icon } from '../../../ui/Icon';

export const WishlistLink = () => {
	return (
		<div className="dropdown dropdown-center dropdown-hover group">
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
			<ul className="dropdown-content bg-primary-700 font-lato top-7 right-1/2 hidden translate-x-1/2 rounded-lg px-[11px] py-1 text-center text-xs text-white shadow-lg group-hover:block">
				<li>
					{/* Seta decorativa do tooltip. Fica dentro do <li> porque um <ul> só pode ter <li>
					    como filho direto; o <li> é `static`, então o offset parent continua sendo o <ul>. */}
					<div
						aria-hidden="true"
						style={{
							position: 'absolute',
							top: '-10px',
							right: '50%',
							transform: 'translateX(50%)',
							width: '0',
							height: '0',
							borderLeft: '10px solid transparent',
							borderRight: '10px solid transparent',
							borderBottom: '10px solid #FF5101',
						}}
					/>
					<span>Favoritos</span>
				</li>
			</ul>
		</div>
	);
};
