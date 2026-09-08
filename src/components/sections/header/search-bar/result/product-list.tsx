import { ClientSearchSuggestionsQueryQuery } from 'src/faststore/api';
import { Icon } from '../../../../ui/Icon';
import { Image } from '../../../../ui/Image';
import { Loader } from '../../../../ui/Loader';
import { useProductPricing } from '../../../../../hooks/useSuggestions';
import { formatPrice } from '../../../../../sdk/format';
import { getAlgoliaHitInsight, type AlgoliaInsights } from '../../../../../sdk/algolia';

interface Props {
	searchTerm: string;
	products: ClientSearchSuggestionsQueryQuery['search']['suggestions']['products'];
	loading: boolean;
	algoliaInsights?: AlgoliaInsights | null;
}

export const ProductList = ({ products, searchTerm, loading, algoliaInsights }: Props) => {
	const firstThreeProducts = products.slice(0, 3);

	if (!searchTerm) return null;

	return (
		<div className="flex h-full grow flex-col items-center justify-center">
			{loading ? (
				<Loader className="text-primary-700" />
			) : (
				<>
					<span className="font-lato text-neutral-1 mb-4 hidden self-start font-extrabold lg:block">
						Produtos em destaques
					</span>

					<ul className="[&::-webkit-scrollbar-track]:bg-neutral-4 [&::-webkit-scrollbar-thumb]:bg-neutral-3 flex h-64 [scrollbar-width:thin] [scrollbar-color:var(--color-neutral-3)_var(--color-neutral-4)] flex-col gap-px overflow-y-auto lg:h-full lg:flex-row lg:gap-6 [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar]:w-1.5">
						{firstThreeProducts.map((product, index) => {
							const { slug, image: images, isVariantOf } = product;
							const url = `/${slug}/p`;
							const imageUrl = images.find((image) => image.url)?.url;
							const name = isVariantOf.name;
							const algoliaHit = getAlgoliaHitInsight(algoliaInsights, index);

							const { listPrice, price } = useProductPricing(product);

							if (!imageUrl) return null;

							return (
								<li key={product.id ?? slug ?? index}>
									<a
										href={url}
										className="flex w-full max-w-sm flex-row items-center justify-center gap-8 py-1 align-middle lg:max-w-44 lg:flex-col lg:items-start lg:gap-1"
										{...(algoliaHit
											? {
													'data-insights-object-id': algoliaHit.objectId,
													'data-insights-position': String(algoliaHit.position),
													'data-insights-query-id': algoliaHit.queryId,
												}
											: {})}
									>
										<Image
											height={258}
											width={172}
											alt=""
											src={imageUrl}
											className="hidden lg:block"
										/>

										<Image
											height={99}
											width={66}
											alt=""
											src={imageUrl}
											className="block lg:hidden"
										/>

										<div className="flex flex-col">
											<h3 className="font-lato text-neutral-0 line-clamp-3 text-left text-xs font-bold text-ellipsis lg:h-10 lg:text-sm">
												{name}
											</h3>
											<div className="flex flex-row items-center gap-x-2">
												{listPrice && price && listPrice > price && (
													<div className="text-light text-neutral-2 text-xs line-through">
														{formatPrice(listPrice)}
													</div>
												)}
												<div className="font-lato text-primary-700 text-sm font-extrabold lg:text-base">
													{price && formatPrice(price)}
												</div>
											</div>
										</div>
									</a>
								</li>
							);
						})}
					</ul>
					<a
						href={`/s?q=${encodeURIComponent(searchTerm)}`}
						className="text-neutral-2 mt-5 hidden w-full items-center justify-center gap-1 font-bold underline lg:flex"
					>
						Ver mais
						<Icon id="ArrowRight" width={8} height={15} className="text-neutral-2 mt-1" />
					</a>
				</>
			)}
		</div>
	);
};
