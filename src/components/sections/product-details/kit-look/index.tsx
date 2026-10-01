import { useMemo, useState } from 'react';
import { twMerge } from 'tailwind-merge';
import { Product, getProductPricing, getProductSizes } from '../../../../sdk/vtex/product';
import { formatPrice } from '../../../../sdk/format';
import { productLink } from '../../../../sdk/productLink';
import { SIZE_ORDER } from '../../../../constants';
import { useCart } from '../../../../hooks/useCart';
import { useUI } from '../../../../hooks/useUI';
import { usePDPContext } from '../../../../hooks/usePDPContext';
import { Button } from '../../../ui/Button';
import { Icon } from '../../../ui/Icon';
import { Image } from '../../../ui/Image';
import { Modal } from '../../../ui/Modal';
import { RichText } from '../../../ui/RichText';
import { getKitLookPartId, getKitLookParts } from './kit-look-product';

export type KitLookLayoutVariant = 'details' | 'quick-view';

export interface KitLookProps {}

type KitLookPartVariantSelectorProps = {
	part: Product;
	selectedSkuId: string | null;
	onSelect: (skuId: string) => void;
};

function KitLookPartVariantSelector({ part, selectedSkuId, onSelect }: KitLookPartVariantSelectorProps) {
	const sizes = getProductSizes(part);

	if (sizes.length === 0) return null;

	const sortedSizes = [...sizes].sort((a, b) => {
		const indexA = SIZE_ORDER.indexOf(a.size);
		const indexB = SIZE_ORDER.indexOf(b.size);
		return indexA - indexB;
	});

	return (
		<div id="sku-selector">
			<span className="text-neutral-0 font-lato mb-1.5 block text-sm font-bold">Selecione o tamanho</span>
			<ul className={twMerge('flex flex-wrap items-center gap-1')}>
				{sortedSizes.map(({ size, inStock, skuId }) => {
					const isSelected = selectedSkuId === skuId;

					return (
						<li key={skuId}>
							<Button
								type="button"
								disabled={!inStock}
								onClick={() => onSelect(skuId)}
								className={twMerge(
									'disabled:text-neutral-3 disabled:hover:text-neutral-3 text-neutral-0 bg-grey-100 relative grid place-items-center text-sm',
									!inStock &&
										'after:bg-neutral-3 overflow-hidden after:absolute after:top-0 after:right-0 after:h-px after:w-[150%] after:origin-right after:-rotate-45',
									'h-9 w-9 border',
									inStock ? 'border-neutral-4' : 'border-neutral-3',
									selectedSkuId === null && 'hover:bg-grey-100',
									selectedSkuId === null && !inStock && 'hover:border-neutral-1',
									inStock && 'hover:bg-primary-700 cursor-pointer transition-colors hover:text-white',
									isSelected && 'bg-primary-700 text-white',
								)}
							>
								{size}
								{!inStock && (
									<div className="bg-grey-500 absolute -top-1 -right-1 rounded-sm p-[2px]">
										<Icon id="XMark" height={8} width={8} className="text-white" />
									</div>
								)}
							</Button>
						</li>
					);
				})}
			</ul>
		</div>
	);
}

type KitLookPartRowProps = {
	part: Product;
	selectedSkuId: string | null;
	onSelectSku: (skuId: string | null) => void;
};

function KitLookPartRow({ part, selectedSkuId, onSelectSku }: KitLookPartRowProps) {
	const [descriptionOpen, setDescriptionOpen] = useState(false);
	const [sizeAlert, setSizeAlert] = useState<string | null>(null);

	const { image, isVariantOf, description, slug } = part;
	const { name } = isVariantOf ?? {};
	const { price, listPrice, bestInstallment } = getProductPricing(part);
	const { billingDuration, billingIncrement } = bestInstallment ?? {};
	const imageUrl = image?.[0]?.url;
	const href = slug ? productLink(part) : undefined;

	const onSelectClick = () => {
		if (selectedSkuId) {
			onSelectSku(null);
		} else {
			setSizeAlert('Selecione um tamanho');
		}
	};

	const onSkuSelection = (skuId: string) => {
		onSelectSku(skuId);
		setSizeAlert(null);
	};

	return (
		<div
			className="border-b-grey-250 group grid grid-cols-[24px_108px_1fr] gap-x-5 gap-y-4 border-b py-4 last:border-none md:grid-rows-[100px_1fr] md:gap-y-0 lg:gap-x-4"
			data-selected={!!selectedSkuId}
		>
			<button
				type="button"
				className="grid h-6 w-6 place-items-center border border-[#D7D7D7] group-data-[selected=true]:border-none md:row-span-2"
				aria-label="Selecionar"
				onClick={onSelectClick}
			>
				<Icon
					id="Checked"
					className="text-primary-400 hidden transition-colors group-data-[selected=true]:block"
					height={24}
					width={24}
					strokeWidth={1}
				/>
			</button>

			{href ? (
				<a
					href={href}
					className="md:row-span-2"
					aria-label={name ? `${name} — produto do kit look` : 'produto do kit look'}
				>
					{imageUrl && (
						<Image
							src={imageUrl}
							alt={name ? `${name} — produto do kit look` : 'produto do kit look'}
							height={136}
							width={108}
							className="h-fit"
						/>
					)}
				</a>
			) : (
				<div className="md:row-span-2">
					{imageUrl && (
						<Image
							src={imageUrl}
							alt={name ? `${name} — produto do kit look` : 'produto do kit look'}
							height={136}
							width={108}
							className="h-fit"
						/>
					)}
				</div>
			)}

			<div className="flex flex-col gap-[10px] pr-2 md:pr-0">
				<h2 className="font-lato text-neutral-0 line-clamp-2 min-h-[32px] text-sm font-bold">{name}</h2>

				<div className="text-s mb-1 flex flex-col">
					<div className="flex flex-row items-center gap-x-2">
						{listPrice > price && (
							<div className="text-light font-lato text-neutral-2 text-xs line-through">
								{formatPrice(listPrice)}
							</div>
						)}
						<div className="font-lato text-primary-700 text-sm font-extrabold">{formatPrice(price)}</div>
					</div>

					<>
						<button
							type="button"
							onClick={() => setDescriptionOpen(true)}
							className="text-neutral-1 mt-1 block cursor-pointer self-start text-xs font-bold underline underline-offset-2"
						>
							Ver descrição do produto
						</button>
						<Modal open={descriptionOpen} onClose={() => setDescriptionOpen(false)}>
							<div className="absolute flex h-full w-full max-w-[700px] flex-col gap-y-3 overflow-y-auto bg-white p-10 min-[440px]:max-h-[70vh]">
								<button
									type="button"
									onClick={() => setDescriptionOpen(false)}
									className="text-neutral-0 absolute top-4 right-4 cursor-pointer"
									aria-label="Fechar descrição"
								>
									<Icon id="XMark" width={32} height={32} />
								</button>
								<span className="text-neutral-1 text-lg font-bold">Descrição do Produto</span>
								<RichText
									content={description ?? ''}
									className="prose font-tt-norms text-neutral-1 text-sm [&_p:empty]:h-[1lh]"
								/>
							</div>
						</Modal>
						<div className="grow" />
					</>
				</div>
			</div>

			<div className="col-span-2 col-start-2 row-start-2 md:col-span-1 md:col-start-3">
				<KitLookPartVariantSelector part={part} selectedSkuId={selectedSkuId} onSelect={onSkuSelection} />
				{sizeAlert && (
					<div className="bg-danger-700 mt-[15px] w-full py-1 text-center">
						<span className="font-lato block text-xs text-white">{sizeAlert}</span>
					</div>
				)}
			</div>
		</div>
	);
}

export const KitLook = ({}: KitLookProps) => {
	const { product } = usePDPContext();
	const { addItem, isSyncing } = useCart();
	const { setCartVisible } = useUI();
	const [selectedSkus, setSelectedSkus] = useState<Record<string, string | null>>({});
	const [alert, setAlert] = useState<string | null>(null);

	const parts = useMemo(() => (product ? getKitLookParts(product) : []), [product]);

	const selectedParts = useMemo(
		() =>
			parts
				.map((part) => ({
					part,
					selectedSkuId: selectedSkus[getKitLookPartId(part)] ?? null,
				}))
				.filter((entry): entry is { part: Product; selectedSkuId: string } => !!entry.selectedSkuId),
		[parts, selectedSkus],
	);

	const total = selectedParts.reduce((sum, { part }) => {
		const { price } = getProductPricing(part);
		return sum + price;
	}, 0);

	const updatePartSelection = (partId: string, skuId: string | null) => {
		setSelectedSkus((current) => ({ ...current, [partId]: skuId }));
		setAlert(null);
	};

	const handleBuyLook = async () => {
		if (selectedParts.length === 0) {
			setAlert('Selecione ao menos um produto');
			return;
		}

		if (isSyncing) return;

		for (const { part, selectedSkuId } of selectedParts) {
			await addItem(part, selectedSkuId, undefined, {
				item_list_id: 'kit_look',
				item_list_name: 'Compre o Look',
				index: parts.indexOf(part),
			});
		}
		setCartVisible(true);
	};

	if (!product || parts.length === 0) return null;

	return (
		<div className="group relative mt-2 flex h-full max-w-[477px] flex-col">
			<div className={twMerge('scrollbar-thin-rounded mb-4 overflow-auto md:pr-8 lg:max-h-[700px]')}>
				{parts.map((part) => {
					const partId = getKitLookPartId(part);

					return (
						<KitLookPartRow
							key={partId}
							part={part}
							selectedSkuId={selectedSkus[partId] ?? null}
							onSelectSku={(skuId) => updatePartSelection(partId, skuId)}
						/>
					);
				})}
			</div>

			<div className="bg-grey-100 border-t-grey-250 text-neutral-0 flex flex-col items-center justify-between gap-x-5 gap-y-2 rounded-[10px] border-t p-5 lg:flex-row">
				<div>
					<p className="text-sm">Produtos selecionados: {selectedParts.length}</p>
					<p className="items-end gap-1 text-sm">
						Total: <strong className="text-primary-700 text-base font-bold">{formatPrice(total)}</strong>
					</p>
				</div>

				<Button
					type="button"
					loading={isSyncing}
					onClick={handleBuyLook}
					className="bg-success-700 hover:bg-success-600 z-20 h-[41px] max-w-[251px] font-bold text-white"
				>
					Comprar o Look
				</Button>
			</div>
			{alert && (
				<div className="bg-danger-700 mt-2 w-full py-1 text-center">
					<span className="font-lato block text-xs text-white">{alert}</span>
				</div>
			)}
		</div>
	);
};

export { isKitLookProduct, getKitLookParts } from './kit-look-product';
