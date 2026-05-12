import { formatPrice } from '../../sdk/format';
import { Image } from '../ui/Image';
import type { ProductShelfSeal, ProductShelfTimer as ProductShelfTimerConfig } from './product-shelf-data';
import {
	filterSealsForShelfProduct,
	filterTimersForShelfProduct,
	getShelfProductPricing,
	isShelfProductAvailable,
	shelfDiscountPercent,
} from './product-shelf-data';
import { ProductShelfTimer } from './ProductShelfTimer';
import { Icon } from '../ui/Icon';
import { Product, getProductPricing } from '../../sdk/vtex/product';

const SealBadge = ({ seal }: { seal: ProductShelfSeal }) => {
	const sizeParts = seal.size?.split('x');
	const w = sizeParts?.[0];
	const h = sizeParts?.[1];

	return (
		<div
			className={`flex items-center text-xs leading-none font-bold ${!seal.image ? 'max-w-fit px-2.5 py-1.5' : ''}`}
			style={{
				backgroundColor: seal.bgColor ?? (seal.position === 'top-left' ? 'transparent' : '#ffffff'),
				color: seal.color ?? '#171843',
				backgroundRepeat: 'no-repeat',
				backgroundSize: 'contain',
				width: seal.image && w ? `${w}px` : undefined,
				height: seal.image && h ? `${h}px` : undefined,
			}}
		>
			{seal.image ? <img src={seal.image} alt="" /> : seal.label}
		</div>
	);
};

export interface ProductShelfProductCardProps {
	product: Product;
	seals?: ProductShelfSeal[];
	timers?: ProductShelfTimerConfig[];
}

export const ProductShelfProductCard = ({ product, seals = [], timers = [] }: ProductShelfProductCardProps) => {
	const shelfSeals = filterSealsForShelfProduct(seals, product);
	const shelfTimers = filterTimersForShelfProduct(timers, product);
	const topLeftSeals = shelfSeals.filter((s) => s.position === 'top-left');
	const bottomLeftSeals = shelfSeals.filter((s) => !s.position || s.position === 'bottom-left');
	const bottomRightSeals = shelfSeals.filter((s) => s.position === 'bottom-right');

	const { listPrice, price } = getShelfProductPricing(product);
	const hasDiscount = !!price && !!listPrice && listPrice > price;
	const discountPct = shelfDiscountPercent(listPrice, price);
	const available = isShelfProductAvailable(product);

	const { bestInstallment } = getProductPricing(product);

	const images = product.image ?? [];
	const front = images[0];
	const back = images[1];
	const displayName = product.isVariantOf.name ?? product.name;
	const href = `/${product.slug}/p`;

	if (!front?.url) return null;

	const shelfTimer = shelfTimers[0];

	return (
		<div
			className="group/slide h-full w-full rounded-b-[6px] p-0 opacity-100 transition-opacity max-lg:group-data-not-visible/slide:opacity-50"
			id={`product-card-${product.id}`}
		>
			<a href={href} className="flex h-full flex-col overflow-hidden">
				<div className="relative w-full overflow-hidden">
					{bottomLeftSeals.length > 0 || hasDiscount ? (
						<div className="absolute bottom-[10px] left-[10px] z-10 flex flex-col gap-2">
							<div className="flex flex-col gap-1">
								{bottomLeftSeals.map((seal, i) => (
									<SealBadge key={`bl-${i}`} seal={seal} />
								))}
							</div>
							{hasDiscount ? (
								<div className="bg-secondary-700 w-fit px-2 py-0.5 text-xs font-bold text-white lg:text-base">
									{discountPct}% OFF
								</div>
							) : null}
						</div>
					) : null}

					{topLeftSeals.length > 0 ? (
						<div className="absolute top-[10px] left-[10px] z-10 flex max-w-[calc(100%-70px)] flex-col gap-1">
							{topLeftSeals.map((seal, i) => (
								<SealBadge key={`tl-${i}`} seal={seal} />
							))}
						</div>
					) : null}

					{bottomRightSeals.length > 0 ? (
						<div className="absolute right-[10px] bottom-[10px] z-10 flex max-w-[150px] flex-col gap-1">
							{bottomRightSeals.map((seal, i) => (
								<SealBadge key={`br-${i}`} seal={seal} />
							))}
						</div>
					) : null}

					<Image
						src={front.url}
						alt={front.alternateName ?? displayName}
						width={298}
						height={373}
						className="w-full"
					/>
					{back?.url ? (
						<Image
							src={back.url}
							alt={back.alternateName ?? displayName}
							width={298}
							height={373}
							className="max-md:animate-blink absolute inset-0 w-full opacity-0 transition-opacity md:group-hover/slide:opacity-100"
						/>
					) : null}
				</div>

				<div className="relative flex flex-1 flex-col md:gap-0">
					<h3 className="text-neutral-0 font-lato mt-4 line-clamp-3 h-[50px] text-left leading-none font-bold text-ellipsis">
						{displayName}
					</h3>

					{available ? (
						<>
							<div className="flex flex-col gap-1">
								<div className="flex flex-row items-center gap-x-2">
									{hasDiscount ? (
										<div className="text-light text-neutral-2 text-sm line-through">
											{formatPrice(listPrice)}
										</div>
									) : null}
									<div className="text-primary-700 font-lato text-lg font-bold">
										{formatPrice(price)}
									</div>
								</div>
							</div>

							<div className="text-neutral-1 flex items-center gap-2 text-sm">
								<Icon id="Card" width={21} height={15} />
								<div>
									<span className="font-semibold">Parcele</span>{' '}
									<strong>{bestInstallment.billingDuration}x</strong> de{' '}
									<strong>{formatPrice(bestInstallment.billingIncrement)}</strong>
								</div>
							</div>
						</>
					) : (
						<div className="text-neutral-1 font-lato flex flex-col gap-2">
							<span className="text-lg font-extrabold">Produto Indisponível</span>
							<span className="text-sm font-bold underline">Ver produto</span>
						</div>
					)}
				</div>
			</a>
			{shelfTimer ? <ProductShelfTimer timer={shelfTimer} /> : <div className="mt-auto" />}
		</div>
	);
};
