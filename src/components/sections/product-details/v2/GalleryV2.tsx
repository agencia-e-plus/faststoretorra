import { getProductPricing, productImageAlt, type Product } from '../../../../sdk/vtex/product';
import { ZoomableImage } from '../../../ui/ZoomableImage';
import { createCatalogImageLoader } from '../../../../utils/catalogImage';
import { ProductDetailsGallery } from '../gallery';

const WIDTH = 480;
const HEIGHT = 600;
const imageLoader = createCatalogImageLoader(WIDTH, HEIGHT);

/** Galeria da Versão 2: grade de 2 colunas no desktop; no mobile mantém o carrossel atual. */
export const ProductDetailsGalleryV2 = ({ product }: { product: Product }) => {
	const { image: images = [] } = product;
	const { discountPercent } = getProductPricing(product);

	if (images.length === 0) return null;

	return (
		<>
			<div className="flex w-full justify-center lg:hidden">
				<ProductDetailsGallery product={product} />
			</div>

			<ul className="hidden w-full grid-cols-2 gap-1 lg:grid">
				{images.map((img, index) => (
					<li
						key={img.url ?? index}
						className="relative overflow-hidden rounded bg-[#f5eeee]"
						style={{ aspectRatio: `${WIDTH} / ${HEIGHT}` }}
					>
						{index === 0 && discountPercent > 0 ? (
							<span className="absolute top-3 right-3 z-10 rounded-full bg-[#3a3a5c] px-2 py-0.5 text-xs font-bold text-white">
								{discountPercent}% OFF
							</span>
						) : null}
						<ZoomableImage
							className="h-full w-full object-cover"
							loader={imageLoader}
							sizes="(max-width: 1440px) 33vw, 480px"
							src={img.url}
							alt={productImageAlt(product, index)}
							width={WIDTH}
							height={HEIGHT}
							priority={index === 0}
							loading={index <= 1 ? 'eager' : 'lazy'}
						/>
					</li>
				))}
			</ul>
		</>
	);
};
