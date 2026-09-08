'use client';

import { useId } from 'react';

import { useCrossSellingProducts } from '../../../../hooks/useCrossSellingProducts';
import { Product, getProductPricing, getProductProperties } from '../../../../sdk/vtex/product';
import { Icon } from '../../../ui/Icon';
import { Image } from '../../../ui/Image';
import { NextButton, PrevButton, Slider, SliderItem } from '../../../ui/slider';
import { SliderJS } from '../../../ui/slider/SliderJS';

export interface ModalBuySimilarsProps {
	product: Product;
}

export const ModalBuySimilars = ({ product }: ModalBuySimilarsProps) => {
	const id = useId();
	const { products: similars } = useCrossSellingProducts('similars', product);

	const availableSimilars = similars.filter((similar) => getProductPricing(similar).isAvailable);

	if (availableSimilars.length <= 1) return null;

	const currentProductGroupID = product.isVariantOf.productGroupID;

	return (
		<div className="mt-4 min-h-16 max-w-full pl-2.5">
			<span className="text-grey-800 mb-1 block text-xs">Outras opções de cores:</span>
			<div className="relative flex items-center" id={id}>
				<Slider className="flex w-full snap-x snap-mandatory overflow-x-auto">
					{availableSimilars.map((similar, index) => {
						const { isVariantOf, image: images, slug } = similar;
						const { productGroupID } = isVariantOf;
						const { colors } = getProductProperties(similar, { colors: 'Cor' });
						const [color] = colors;
						const [image] = images;
						const isCurrentProduct = productGroupID === currentProductGroupID;

						return (
							<SliderItem
								key={similar.id}
								className="shrink-0 snap-start overflow-hidden px-2 first:pl-0"
								index={index}
							>
								<a
									href={`/${slug}/p`}
									onClick={(event) => {
										if (isCurrentProduct) event.preventDefault();
									}}
									className="flex flex-col items-center justify-start data-[selected]:pointer-events-none"
									data-selected={isCurrentProduct ? '' : undefined}
								>
									<Image
										src={image.url ?? ''}
										alt={similar.isVariantOf.name ?? similar.name}
										width={36}
										height={45}
										className="border-primary-700 data-[selected]:border"
										data-selected={isCurrentProduct ? '' : undefined}
									/>
									<p className="text-neutral-1 mt-1 text-xs">{color}</p>
								</a>
							</SliderItem>
						);
					})}
				</Slider>

				<div className="absolute -left-6 flex items-center justify-center">
					<PrevButton className="p-3 disabled:hidden">
						<Icon width={12} height={12} id="ChevronLeft" strokeWidth={3} className="text-black" />
					</PrevButton>
				</div>
				<div className="absolute -right-6 flex items-center justify-center">
					<NextButton className="p-3 disabled:hidden">
						<Icon width={12} height={12} id="ChevronRight" strokeWidth={3} className="text-black" />
					</NextButton>
				</div>
				<SliderJS rootId={id} />
			</div>
		</div>
	);
};
