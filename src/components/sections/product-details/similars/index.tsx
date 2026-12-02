import { useId } from 'react';
import { useCrossSellingProducts } from '../../../../hooks/useCrossSellingProducts';
import { productLink } from '../../../../sdk/productLink';
import { Product, getProductProperties } from '../../../../sdk/vtex/product';
import { Image } from '../../../ui/Image';
import { Icon } from '../../../ui/Icon';
import { Slider, SliderItem, NextButton, PrevButton } from '../../../ui/slider';
import { SliderJS } from '../../../ui/slider/SliderJS';

export type SimilarsProps = {
	product: Product;
	/** Miniaturas com cantos arredondados (PDP Versão 2). */
	rounded?: boolean;
};

export const Similars = ({ product, rounded = false }: SimilarsProps) => {
	const id = useId();
	const { products: similars, isLoading } = useCrossSellingProducts('similars', product);

	if (similars.length <= 1) return null;

	const { isVariantOf } = product;
	const [currentColor] = getProductProperties(product, { colors: 'Cor' }).colors;

	const currentProductGroupID = isVariantOf.productGroupID;

	return (
		<div data-show-skeleton={isLoading} className="my-8 md:max-w-[440px]">
			<span className="text-neutral-1 mb-2 block text-xs">
				Cor: <strong>{currentColor}</strong>
			</span>

			<div className="relative flex items-center" id={id}>
				<Slider className="carousel flex w-full gap-2">
					{similars.map((similar, index) => {
						const { isVariantOf, image: images } = similar;
						const { productGroupID } = isVariantOf;
						const [color] = getProductProperties(similar, { colors: 'Cor' }).colors;

						const [image] = images;

						const isCurrentProduct = productGroupID === currentProductGroupID;

						return (
							<SliderItem className="carousel-item shrink-0 overflow-hidden" index={index}>
								<a
									href={productLink(similar)}
									data-selected={isCurrentProduct ? '' : undefined}
									className="flex flex-col items-center data-selected:pointer-events-none"
								>
									<Image
										data-selected={isCurrentProduct ? '' : undefined}
										alt={similar.isVariantOf.name}
										className={
											rounded
												? 'data-selected:border-primary-700 rounded-lg border border-transparent'
												: 'border-primary-700 data-selected:border'
										}
										src={image.url}
										width={58}
										height={72}
									/>
									<p className="text-neutral-1 mt-1 text-xs">{color}</p>
								</a>
							</SliderItem>
						);
					})}
				</Slider>

				<div className="absolute left-0 flex items-center justify-center">
					<PrevButton className="p-3 disabled:hidden">
						<Icon
							width={12}
							height={12}
							id="ChevronLeft"
							strokeWidth={3}
							className="text-black transition-opacity disabled:opacity-50"
						/>
					</PrevButton>
				</div>
				<div className="absolute right-0 flex items-center justify-center">
					<NextButton className="p-3 disabled:hidden">
						<Icon width={12} height={12} id="ChevronRight" strokeWidth={3} className="text-black" />
					</NextButton>
				</div>
			</div>
			<SliderJS rootId={id} />
		</div>
	);
};
