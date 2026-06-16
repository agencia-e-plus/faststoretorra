import { useId } from 'react';
import Link from 'next/link';
import { produce } from 'immer';

import { useDevice } from '../../../../hooks/useDevice';
import { Breadcrumb } from '../../../common/breadcrumb';
import { BannerProps, BannerSchema } from '../../../ui/Banner';
import { Icon } from '../../../ui/Icon';
import { Image, ImageSchema } from '../../../ui/Image';
import { Dot, NextButton, PrevButton, Slider, SliderItem } from '../../../ui/slider';
import { SliderJS } from '../../../ui/slider/SliderJS';

/** Banner circular + rótulo (paridade com categorias da busca vazia na Deco). */
export type NotFoundBannerItem = BannerProps & { label: string };

export interface EmptySearchProps {
	notFoundBanners: NotFoundBannerItem[];
}

const NotFoundBannerImageSchema = produce(ImageSchema, (draft) => {
	delete draft.properties?.width;
	delete draft.properties?.height;
});

const NotFoundBannerItemSchema: SchemaObject<NotFoundBannerItem> = {
	type: 'object',
	title: 'Categoria (busca vazia)',
	properties: {
		image: NotFoundBannerImageSchema,
		link: BannerSchema.properties!.link!,
		label: {
			type: 'string',
			title: 'Rótulo',
			description: 'Texto da categoria abaixo da imagem',
		},
	},
};

export const notFoundBannersPropertySchema: SchemaObject<NotFoundBannerItem[]> = {
	type: 'array',
	title: 'Categorias (busca sem resultado)',
	items: NotFoundBannerItemSchema,
};

export const EmptySearch = ({ notFoundBanners }: EmptySearchProps) => {
	const id = useId();
	const { isMobile } = useDevice();
	const itemsPerPage = isMobile ? 2 : 5;
	const pageCount = Math.ceil(notFoundBanners.length / itemsPerPage);
	const showCarouselChrome = notFoundBanners.length > itemsPerPage;

	const notFoundBreadcrumbList = {
		itemListElement: [{ name: 'Busca não encontrada', item: '#', position: 1 }],
		numberOfItems: 1,
	};

	return (
		<div className="w-full">
			<div className="container-center mx-auto px-4 xl:px-0">
				<div className="flex justify-start">
					<Breadcrumb breadcrumbList={notFoundBreadcrumbList} />
				</div>
			</div>

			{/* Faixa laranja */}
			<div className="bg-primary-700 mb-14 flex w-full flex-col items-center justify-center">
				<div className="font-lato container-center flex w-full flex-col items-center justify-between gap-y-4 px-16 py-10 text-white lg:flex-row">
					<div className="flex flex-col items-center lg:items-start">
						<h1 className="text-[50px] leading-none font-extrabold uppercase">Oops!</h1>
						<span className="">O item que você buscou não foi encontrado!</span>
					</div>
					<div className="flex flex-col gap-4 px-2">
						<h2 className="text-lg font-extrabold">
							Mas não se preocupe, tente novamente utilizando nossas dicas:
						</h2>
						<ul className="text-sm">
							<li>
								<span className="mr-1 inline-block text-sm leading-tight">•</span> Verifique se não há
								erro de digitação.
							</li>
							<li>
								<span className="mr-1 inline-block text-sm leading-tight">•</span> Tente utilizar uma
								única palavra.
							</li>
							<li>
								<span className="mr-1 inline-block text-sm leading-tight">•</span> Tente buscar por
								termos menos específicos e posteriormente use os filtros da busca.
							</li>
							<li>
								<span className="mr-1 inline-block text-sm leading-tight">•</span> Procure utilizar
								sinônimos ao termo desejado.
							</li>
						</ul>
					</div>
				</div>

				<span className="bg-primary-400 font-lato block w-full py-[15px] text-center text-white">
					Ainda precisa de ajuda? Entre em contato através do{' '}
					<a className="text-lg font-bold underline" href="/institucional/fale-conosco">
						Fale Conosco.
					</a>
				</span>

				<span className="bg-primary-700 font-lato block w-full py-[15px] text-center text-sm text-white">
					Aproveite que está aqui e confira abaixo os produtos e promoções que selecionamos para você!
				</span>
			</div>

			{notFoundBanners.length > 0 && (
				<div
					id={id}
					className="hidden-arrows-insufficient relative mx-auto mb-14 flex max-w-[1222px] flex-col px-4 pb-4 lg:pb-9 xl:px-0"
				>
					<h1 className="font-lato text-neutral-0 mb-6 text-center text-2xl font-extrabold lg:text-start">
						Compre por categorias
					</h1>

					<Slider className="carousel col-span-full mx-auto max-w-full gap-2 lg:max-w-[1100px] lg:gap-5">
						{notFoundBanners.map(({ label, image, link }, index) => (
							<SliderItem
								key={`${link.url}-${index}`}
								index={index}
								className="carousel-item group flex shrink-0 flex-col gap-2"
							>
								<Link
									href={link.url}
									target={link.openInNewTab ? '_blank' : undefined}
									rel={link.openInNewTab ? 'noopener noreferrer' : undefined}
									className="group flex shrink-0 flex-col items-center gap-2"
								>
									<Image
										{...image}
										width={image.width ?? 140}
										height={image.height ?? 189}
										className="hover:border-primary-700 aspect-square rounded-full border-2 border-transparent object-cover transition-all duration-300 ease-in-out"
									/>

									<span className="text-neutral-0 font-lato text-sm font-bold">{label}</span>
								</Link>
							</SliderItem>
						))}
					</Slider>

					{showCarouselChrome ? (
						<>
							<div className="group absolute top-[90px] left-[10px] hidden lg:block">
								<PrevButton className="relative z-10 cursor-pointer border-0 bg-transparent p-0">
									<Icon
										className="text-neutral-1 absolute left-0 cursor-pointer opacity-100 transition-all duration-400 ease-in-out group-hover:opacity-0"
										width={34}
										height={34}
										id="ArrowLeftCircleBg"
										strokeWidth={3}
									/>
									<Icon
										className="absolute left-0 opacity-0 transition-all duration-300 group-hover:opacity-100"
										width={34}
										height={34}
										id="ArrowLeftCircleDark"
										strokeWidth={3}
									/>
								</PrevButton>
							</div>
							<div className="group absolute top-[90px] right-[10px] hidden lg:block">
								<NextButton className="relative z-10 cursor-pointer border-0 bg-transparent p-0">
									<Icon
										className="text-neutral-1 absolute right-0 cursor-pointer opacity-100 transition-all duration-400 ease-in-out group-hover:opacity-0"
										width={34}
										height={34}
										id="ArrowRightCircleBg"
										strokeWidth={3}
									/>
									<Icon
										className="absolute right-0 opacity-0 transition-all duration-300 group-hover:opacity-100"
										width={34}
										height={34}
										id="ArrowRightCircleDark"
										strokeWidth={3}
									/>
								</NextButton>
							</div>

							<div className="absolute bottom-0 left-1/2 grid h-1 w-full -translate-x-1/2 place-items-center">
								<ul className="carousel z-10 flex flex-wrap justify-center gap-2">
									{Array.from({ length: pageCount }, (_, i) => (
										<Dot
											key={i}
											index={i}
											className="bg-neutral-3 data-active:bg-primary-700 h-[4.87px] w-4 rounded duration-300 data-active:w-12"
										/>
									))}
								</ul>
							</div>
						</>
					) : null}

					<SliderJS rootId={id} dotPageStride={showCarouselChrome ? itemsPerPage : undefined} />
				</div>
			)}
		</div>
	);
};

export const EmptySearchSchema: SchemaObject<EmptySearchProps> = {
	type: 'object',
	title: 'Empty Search',
	properties: {
		notFoundBanners: notFoundBannersPropertySchema,
	},
};
