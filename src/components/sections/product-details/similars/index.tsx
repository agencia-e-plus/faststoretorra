import { useId } from 'react';
import { useCrossSellingProducts } from '../../../../hooks/useCrossSellingProducts';
import { Product, getProductProperties } from '../../../../sdk/vtex/product';
import { Image } from '../../../ui/Image';
import { Icon } from '../../../ui/Icon';
import { Slider, SliderItem, NextButton, PrevButton } from '../../../ui/slider';
import { SliderJS } from '../../../ui/slider/SliderJS';

export type SimilarsProps = {
	product: Product;
};

export const Similars = ({ product }: SimilarsProps) => {
	const id = useId();
	const { products: similars, isLoading } = useCrossSellingProducts('similars', product);

	const { isVariantOf } = product;
	const { colors } = getProductProperties(product, { colors: 'Cor' });
	const [currentColor] = colors;

	const currentProductGroupID = isVariantOf.productGroupID;

	if (similars.length <= 1) return null;

	return (
		<div
			data-show-skeleton={isLoading}
			className={`my-8 md:max-w-md ${isLoading ? 'bg-neutral-4 animate-pulse [&>*]:invisible' : ''}`}
		>
			<span className="text-neutral-1 mb-2 block text-xs">
				Cor: <strong>{currentColor}</strong>
			</span>

			<div className="relative flex items-center" id={id}>
				<Slider className="flex w-full snap-x snap-mandatory gap-2 overflow-x-auto">
					{similars.map((similar, index) => {
						const { isVariantOf, image: images, name, slug } = similar;
						const { productGroupID } = isVariantOf;
						const { colors } = getProductProperties(similar, { colors: 'Cor' });
						const [color] = colors;

						const [image] = images;

						const isCurrentProduct = productGroupID === currentProductGroupID;

						return (
							<SliderItem className="shrink-0 snap-start overflow-hidden" index={index}>
								<a
									href={`/${slug}/p`}
									data-selected={isCurrentProduct ? '' : undefined}
									className="flex flex-col items-center data-selected:pointer-events-none"
								>
									<Image
										data-selected={isCurrentProduct ? '' : undefined}
										alt={similar.isVariantOf.name}
										className="border-primary-700 data-selected:border"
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
