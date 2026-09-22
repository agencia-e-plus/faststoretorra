'use client';

import { useEffect } from 'react';

import { useCrossSellingProducts } from '../../../../hooks/useCrossSellingProducts';
import { useDevice } from '../../../../hooks/useDevice';
import { useModalSimilars } from '../../../../hooks/useModalSimilars';
import { Product, getProductPricing } from '../../../../sdk/vtex/product';
import { Button } from '../../../ui/Button';
import { Drawer } from '../../../ui/Drawer';
import { Icon } from '../../../ui/Icon';
import { ProductCard } from '..';

interface SimilarsDrawerContentProps {
	product: Product;
	onClose: () => void;
	isMobileViewport: boolean;
}

const SimilarsDrawerContent = ({ product, onClose, isMobileViewport }: SimilarsDrawerContentProps) => {
	const { products: similars } = useCrossSellingProducts('similars', product);

	const selectedProductsSimilarsFiltered = similars.filter((similar: Product) => {
		const { isAvailable } = getProductPricing(similar);
		return isAvailable;
	});

	return (
		<div className="fixed right-0 bottom-0 h-full w-[95%] max-w-[1052px] bg-white px-[14px] py-10 transition-transform duration-300 md:w-4/5 lg:px-6 lg:py-7">
			<div className="flex h-full max-h-none flex-col md:max-h-[874px]">
				<h3 className="text-neutral-0 mb-2 flex h-[36px] w-full items-center justify-between text-base font-bold lg:text-2xl">
					<span>Resultado do Filtro</span>

					<Button
						className="top-10 right-[10px] flex h-6 w-6 items-center justify-center lg:top-1 lg:right-[14px]"
						onClick={onClose}
						aria-label="Fechar modal de similares"
					>
						<Icon width={24} height={24} fill={'#171717'} id="X" />
					</Button>
				</h3>

				<div className="flex h-full w-full flex-col lg:flex-row lg:justify-between">
					<div className="mb-[14px] flex w-full max-w-[379px] flex-col lg:mr-7 lg:max-w-[321px] lg:min-w-[321px]">
						<div className="w-full bg-[#F2F2F2] p-2 lg:px-[14px] lg:pt-3 lg:pb-5">
							<ProductCard
								product={product}
								renderSimilars={false}
								modalSimilarsRenderHorizontally={isMobileViewport}
							/>
						</div>
					</div>

					<div className="flex h-full w-full flex-col justify-between overflow-y-auto">
						<div
							data-similars={true}
							data-scrolling={
								isMobileViewport
									? selectedProductsSimilarsFiltered.length > 2
									: selectedProductsSimilarsFiltered.length > 7
							}
							className="similars-gallery group/similars mb-2 grid max-h-[568px] w-full grid-cols-2 gap-2 gap-y-6 data-[scrolling=true]:pr-1 lg:mt-0 lg:mb-3 lg:max-h-[874px] lg:grid-cols-[repeat(auto-fill,minmax(195px,1fr))] lg:gap-3 lg:gap-y-5 lg:data-[scrolling=true]:pr-2"
						>
							{selectedProductsSimilarsFiltered.map((similar: Product) => (
								<div key={similar.id} className="w-full max-w-[178px] lg:max-w-[195px]">
									<ProductCard product={similar} renderSimilars={false} />
								</div>
							))}
						</div>
						<span className="text-neutral-0 ml-auto block text-sm">
							<strong>{selectedProductsSimilarsFiltered.length}</strong>
							{'  produtos encontrados'}
						</span>
					</div>
				</div>
			</div>
		</div>
	);
};

export const ModalSimilars = () => {
	const { selectedProduct, closeModal } = useModalSimilars();
	const { isMobile, isLoading: isDeviceLoading } = useDevice();
	const isOpen = selectedProduct !== null;
	const isMobileViewport = !isDeviceLoading && isMobile;

	useEffect(() => {
		if (!isOpen) {
			document.documentElement.classList.remove('overflow-hidden');
			return;
		}

		document.documentElement.classList.add('overflow-hidden');

		return () => {
			document.documentElement.classList.remove('overflow-hidden');
		};
	}, [isOpen]);

	return (
		<Drawer open={isOpen} openMode="rtl" onClose={closeModal}>
			{selectedProduct ? (
				<SimilarsDrawerContent
					product={selectedProduct}
					onClose={closeModal}
					isMobileViewport={isMobileViewport}
				/>
			) : null}
		</Drawer>
	);
};

export const SimilarsDrawerTrigger = ({ product, renderSimilars }: { product: Product; renderSimilars: boolean }) => {
	// The button is only ever shown when `renderSimilars` is on; skip the fetch otherwise.
	const { products: similars } = useCrossSellingProducts('similars', product, renderSimilars);
	const { openProduct } = useModalSimilars();

	const active = renderSimilars && similars.length > 1;

	const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
		e.preventDefault();
		e.stopPropagation();

		if (!similars.length) return;

		openProduct(product);
	};

	return (
		<Button
			data-active={active ? '' : undefined}
			className="invisible flex h-[30px] w-full items-center justify-center bg-[#003A70] font-bold text-white data-active:visible lg:h-[34px]"
			onClick={handleClick}
		>
			<Icon id="TableSearch" width={20} height={20} className="text-white" />
			Ver mais cores
		</Button>
	);
};
