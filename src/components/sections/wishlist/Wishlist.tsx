import { useMemo, useRef } from 'react';

import { useProducts } from '../../../hooks/useProducts';
import { useWishlist } from '../../../hooks/useWishlist';
import { sendAddToWishlistEvent } from '../../../sdk/analytics';
import { useShelfItemList } from '../../../sdk/analytics/useShelfItemList';
import type { Product } from '../../../sdk/vtex/product';
import { Breadcrumb } from '../../common/breadcrumb';
import { ProductCard } from '../../common/product-card';
import { Icon } from '../../ui/Icon';
import { Section, type SectionProps } from '../../ui/Section';

/** Intelligent Search aceita até 50 ids no operador `product:`. */
const MAX_PRODUCTS = 50;
const SKELETON_COUNT = 8;

export interface WishlistProps {
	sectionProps?: SectionProps;
	title?: string;
	emptyTitle?: string;
	emptyMessage?: string;
	loginTitle?: string;
	loginMessage?: string;
	loginLabel?: string;
	loginHref?: string;
	/** Título do grupo de itens que entraram pelo carrinho. */
	cartTitle?: string;
	/** Lido pelo FastStore (ViewportObserver). Não vai para o DOM. */
	skipLazyLoadingSection?: boolean;
}

const breadcrumbList = {
	itemListElement: [{ name: 'Favoritos', item: '/wishlist', position: 1 }],
	numberOfItems: 1,
};

const ProductCardSkeleton = () => (
	<div className="flex h-full w-full min-w-0" aria-hidden>
		<div className="flex h-full w-full flex-col overflow-hidden rounded-b-[6px]">
			<div className="bg-neutral-3 relative w-full overflow-hidden" style={{ aspectRatio: '320 / 400' }}>
				<div className="a-skeleton absolute inset-0" />
			</div>
			<div className="relative flex flex-1 flex-col px-1 py-3">
				<div className="a-skeleton h-4 w-full rounded" />
				<div className="a-skeleton mt-2 h-4 w-[70%] rounded" />
				<div className="a-skeleton mt-3 h-5 w-16 rounded" />
			</div>
		</div>
	</div>
);

const uniqueProductIds = (items: { productId: string; skuId: string }[]) => {
	const seen = new Set<string>();
	const productIds: string[] = [];
	const skuByProductId = new Map<string, string>();

	for (const item of items) {
		if (!item.productId || seen.has(item.productId)) continue;
		seen.add(item.productId);
		skuByProductId.set(item.productId, item.skuId);
		productIds.push(item.productId);
		if (productIds.length >= MAX_PRODUCTS) break;
	}

	const uniqueCount = new Set(items.map((item) => item.productId).filter(Boolean)).size;

	return { productIds, skuByProductId, truncated: uniqueCount > MAX_PRODUCTS };
};

const orderWishlistProducts = (
	products: Product[],
	productIds: string[],
	skuByProductId: Map<string, string>,
): Product[] => {
	const byGroupId = new Map<string, Product>();

	for (const product of products) {
		const groupId = product.isVariantOf?.productGroupID;
		if (groupId && !byGroupId.has(groupId)) byGroupId.set(groupId, product);
	}

	return productIds.flatMap((productId) => {
		const product = byGroupId.get(productId);
		if (!product) return [];

		const skuId = skuByProductId.get(productId);
		if (!skuId || product.sku === skuId) return [product];

		return [{ ...product, sku: skuId }];
	});
};

export const Wishlist = ({
	sectionProps,
	title = 'Favoritos',
	emptyTitle = 'Sua lista está vazia',
	emptyMessage = 'Favorite produtos para encontrá-los aqui.',
	loginTitle = 'Entre para ver seus favoritos',
	loginMessage = 'Faça login para acessar os produtos que você salvou.',
	loginLabel = 'Entrar',
	loginHref = '/entrar?returnUrl=/wishlist',
	cartTitle = 'Você já colocou no carrinho',
}: WishlistProps) => {
	const gridRef = useRef<HTMLDivElement>(null);
	const { items, loading, isLoggedIn, error } = useWishlist();

	const { productIds, skuByProductId, truncated } = useMemo(() => uniqueProductIds(items), [items]);

	const { products, isLoading: productsLoading } = useProducts(
		{
			type: 'products',
			products: productIds,
			first: Math.max(productIds.length, 1),
		},
		{ doNotRun: !isLoggedIn || productIds.length === 0 },
	);

	const orderedProducts = useMemo(
		() => orderWishlistProducts(products, productIds, skuByProductId),
		[products, productIds, skuByProductId],
	);

	const { favoriteProducts, cartProducts } = useMemo(() => {
		const cartProductIds = new Set(items.filter((item) => item.source === 'cart').map((item) => item.productId));
		const favoriteProductIds = new Set(
			items.filter((item) => item.source !== 'cart').map((item) => item.productId),
		);
		const isCartOnly = (product: Product) => {
			const groupId = product.isVariantOf?.productGroupID ?? '';
			return cartProductIds.has(groupId) && !favoriteProductIds.has(groupId);
		};

		return {
			favoriteProducts: orderedProducts.filter((product) => !isCartOnly(product)),
			cartProducts: orderedProducts.filter(isCartOnly),
		};
	}, [items, orderedProducts]);

	const itemList = useShelfItemList(gridRef, orderedProducts, {
		title,
		fallbackId: 'wishlist',
		fallbackName: 'Favoritos',
	});

	const waitingForProducts = isLoggedIn && productIds.length > 0 && productsLoading;
	const showSkeleton = isLoggedIn && (loading || waitingForProducts);
	const showLogin = !isLoggedIn && !loading;
	const showEmpty = isLoggedIn && !loading && !productsLoading && items.length === 0;
	const showUnavailable =
		isLoggedIn && !loading && !productsLoading && items.length > 0 && orderedProducts.length === 0;
	const showGrid = isLoggedIn && !showSkeleton && orderedProducts.length > 0;

	return (
		<Section {...sectionProps}>
			<div className="container-center font-lato mx-auto w-full px-4 pb-16 xl:px-0" ref={gridRef}>
				<Breadcrumb breadcrumbList={breadcrumbList} />

				<h1 className="text-neutral-0 pt-2 pb-4 text-center text-[32px] font-extrabold">{title}</h1>
				<div className="border-neutral-4 mx-auto mb-8 w-full border-b lg:w-[861px]" />

				{error ? (
					<p className="text-neutral-1 mb-6 text-center text-sm" role="alert">
						Não foi possível carregar seus favoritos. Tente novamente em instantes.
					</p>
				) : null}

				{showSkeleton ? (
					<div
						className="grid w-full grid-cols-2 items-stretch gap-2 gap-y-6 lg:grid-cols-4 lg:gap-3 lg:gap-y-5"
						aria-busy="true"
						aria-label="Carregando favoritos"
					>
						{Array.from({ length: SKELETON_COUNT }, (_, index) => (
							<ProductCardSkeleton key={`wishlist-skeleton-${index}`} />
						))}
					</div>
				) : null}

				{showLogin ? (
					<WishlistNotice
						title={loginTitle}
						message={loginMessage}
						actionHref={loginHref}
						actionLabel={loginLabel}
					/>
				) : null}

				{showEmpty ? (
					<WishlistNotice
						title={emptyTitle}
						message={emptyMessage}
						actionHref="/"
						actionLabel="Continuar comprando"
					/>
				) : null}

				{showUnavailable ? (
					<WishlistNotice
						title="Produtos indisponíveis"
						message="Os produtos salvos não estão disponíveis no momento."
						actionHref="/"
						actionLabel="Continuar comprando"
					/>
				) : null}

				{showGrid ? (
					<>
						<p className="text-neutral-0 mb-6 text-sm">
							<strong>{orderedProducts.length}</strong>{' '}
							{orderedProducts.length === 1 ? 'produto' : 'produtos'}
							{truncated ? ` (mostrando os ${MAX_PRODUCTS} mais recentes)` : null}
						</p>
						{favoriteProducts.length > 0 ? (
							<WishlistGrid products={favoriteProducts} indexOffset={0} itemList={itemList} />
						) : null}
						{cartProducts.length > 0 ? (
							<>
								<h2
									className={`text-neutral-0 mb-6 text-2xl font-extrabold ${favoriteProducts.length > 0 ? 'mt-12' : ''}`}
								>
									{cartTitle}
								</h2>
								<WishlistGrid
									products={cartProducts}
									indexOffset={favoriteProducts.length}
									itemList={itemList}
								/>
							</>
						) : null}
					</>
				) : null}
			</div>
		</Section>
	);
};

const WishlistGrid = ({
	products,
	indexOffset,
	itemList,
}: {
	products: Product[];
	indexOffset: number;
	itemList: ReturnType<typeof useShelfItemList>;
}) => (
	<div className="grid w-full grid-cols-2 items-stretch gap-2 gap-y-6 lg:grid-cols-4 lg:gap-3 lg:gap-y-5">
		{products.map((product, position) => {
			const index = indexOffset + position;

			return (
				<div key={product.isVariantOf?.productGroupID ?? product.id} className="flex h-full min-w-0">
					<ProductCard
						product={product}
						index={index}
						preload={index === 0}
						renderSimilars
						renderModalBuy
						selectItemList={itemList}
						onWishlistAdd={() =>
							sendAddToWishlistEvent({
								product,
								index,
								item_list_id: itemList.id,
								item_list_name: itemList.name,
							})
						}
					/>
				</div>
			);
		})}
	</div>
);

const WishlistNotice = ({
	title,
	message,
	actionHref,
	actionLabel,
}: {
	title: string;
	message: string;
	actionHref: string;
	actionLabel: string;
}) => (
	<div className="mx-auto flex max-w-[520px] flex-col items-center px-4 py-10 text-center">
		<span className="bg-neutral-5 mb-6 flex h-16 w-16 items-center justify-center rounded-full">
			<Icon id="Wishlist" width={28} height={28} className="text-primary-700" />
		</span>
		<h2 className="text-neutral-0 text-2xl font-extrabold">{title}</h2>
		<p className="text-neutral-1 mt-3 text-sm">{message}</p>
		<a
			href={actionHref}
			className="bg-primary-700 font-lato mt-8 inline-flex h-12 items-center justify-center rounded-full px-8 text-sm font-bold text-white"
		>
			{actionLabel}
		</a>
	</div>
);
