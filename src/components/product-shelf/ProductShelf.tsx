import { useId } from 'react';

import { useProducts } from '../../hooks/useProducts';
import { SearchProps, SearchPropsSchema } from '../../sdk/vtex/search';
import { Icon } from '../ui/Icon';
import { Section, SectionProps, SectionSchema } from '../ui/Section';
import { Dot, NextButton, PrevButton, Slider, SliderItem } from '../ui/slider';
import { SliderJS } from '../ui/slider/SliderJS';
import type {
	ProductShelfButtonColors,
	ProductShelfDateRange,
	ProductShelfMatcher,
	ProductShelfSeal,
	ProductShelfTimer,
} from './product-shelf-data';
import { ProductShelfProductCard } from './ProductShelfProductCard';
import { PRODUCT_SHELF_MOCK } from './product-shelf.mock';
import { Loader } from '../ui/Loader';
import { useDevice } from '../../hooks/useDevice';

interface ProductShelfSeeMore {
	description?: string;
	href?: string;
}

export interface ProductShelfProps {
	sectionProps: SectionProps;
	title?: string;
	seeMore?: ProductShelfSeeMore;
	searchProps: SearchProps;
	itemListId?: string;
	itemListName?: string;
	seals?: ProductShelfSeal[];
	timers?: ProductShelfTimer[];
	backgroundColors?: ProductShelfButtonColors;
}

const ProductShelfMatcherSchema: SchemaObject<ProductShelfMatcher> = {
	type: 'object',
	title: 'Condição',
	required: ['label', 'matcherType', 'id'],
	properties: {
		label: { type: 'string', title: 'Nome da condição' },
		matcherType: {
			type: 'string',
			title: 'Tipo',
			enum: ['category', 'cluster', 'product'],
			enumNames: ['Categoria', 'Cluster', 'Produto'],
		},
		id: { type: 'number', title: 'ID' },
	},
};

const ProductShelfDateRangeSchema: SchemaObject<ProductShelfDateRange> = {
	type: 'object',
	title: 'Agendamento (selo)',
	properties: {
		start: {
			type: 'string',
			title: 'Início',
			widget: { 'ui:widget': 'date-time' },
		},
		end: {
			type: 'string',
			title: 'Fim',
			widget: { 'ui:widget': 'date-time' },
		},
	},
};

const ProductShelfSealSchema: SchemaObject<ProductShelfSeal> = {
	type: 'object',
	title: 'Selo',
	required: ['matchers'],
	properties: {
		label: { type: 'string', title: 'Texto do selo' },
		image: {
			type: 'string',
			title: 'Imagem (URL)',
			widget: { 'ui:widget': 'media-gallery' },
		},
		size: { type: 'string', title: 'Tamanho (ex.: 32x32)' },
		bgColor: { type: 'string', title: 'Cor de fundo' },
		bgTransparent: { type: 'boolean', title: 'Fundo transparente' },
		color: { type: 'string', title: 'Cor do texto' },
		position: {
			type: 'string',
			title: 'Posição',
			enum: ['top-left', 'bottom-left', 'bottom-right'],
			enumNames: ['Superior esquerdo', 'Inferior esquerdo', 'Inferior direito'],
		},
		showInShelf: { type: 'boolean', title: 'Mostrar na prateleira' },
		showInPDP: { type: 'boolean', title: 'Mostrar na PDP' },
		urlMatcher: { type: 'string', title: 'Matcher de URL (regex a partir da raiz)' },
		matchers: {
			type: 'array',
			title: 'Condições de exibição',
			items: ProductShelfMatcherSchema,
		},
		dateMatcher: ProductShelfDateRangeSchema,
	},
};

const ProductShelfTimerLayoutSchema: SchemaObject<NonNullable<ProductShelfTimer['layout']>> = {
	type: 'object',
	title: 'Layout do cronômetro',
	properties: {
		bgColor: { type: 'string', title: 'Cor de fundo' },
		textColor: { type: 'string', title: 'Cor do texto' },
	},
};

const ProductShelfTimerSchema: SchemaObject<ProductShelfTimer> = {
	type: 'object',
	title: 'Cronômetro',
	required: ['end', 'matchers'],
	properties: {
		start: {
			type: 'string',
			title: 'Data inicial',
			widget: { 'ui:widget': 'date-time' },
		},
		end: {
			type: 'string',
			title: 'Data final',
			widget: { 'ui:widget': 'date-time' },
		},
		layout: ProductShelfTimerLayoutSchema,
		showInShelf: { type: 'boolean', title: 'Mostrar na prateleira' },
		showInPDP: { type: 'boolean', title: 'Mostrar na PDP' },
		urlMatcher: { type: 'string', title: 'Matcher de URL' },
		matchers: {
			type: 'array',
			title: 'Condições de exibição',
			items: ProductShelfMatcherSchema,
		},
	},
};

const ProductShelfButtonColorsSchema: SchemaObject<ProductShelfButtonColors> = {
	type: 'object',
	title: 'Cores dos botões (comprar)',
	properties: {
		backgroundColor: { type: 'string', title: 'Cor de fundo' },
		hoverBackgroundColor: { type: 'string', title: 'Cor ao passar o mouse' },
	},
};

export const ProductShelf = (props: ProductShelfProps) => {
	const { sectionProps, title, seeMore, searchProps, seals, timers } = props;
	const { products } = useProducts(searchProps);
	const { isMobile } = useDevice();
	const id = useId();

	if (products.length === 0) return <Loader />;

	const itemsPerPage = isMobile ? 1 : 4;
	const dotPageStride = Math.ceil(products.length / itemsPerPage);
	const showSideArrows = dotPageStride > 1;
	const showPagerDots = dotPageStride > 1;

	console.log('props', props);

	return (
		<Section {...sectionProps} className="flex justify-center px-4">
			<div className="container-center group/shelf flex flex-col gap-4" id={id}>
				<div className="flex w-full items-center justify-center lg:justify-between">
					{title ? <h2 className="text-neutral-0 text-2xl font-extrabold">{title}</h2> : null}
					{seeMore?.href && seeMore?.description ? (
						<a
							href={seeMore.href}
							className="text-neutral-2 hidden items-center justify-center gap-1 font-bold underline lg:flex"
						>
							{seeMore.description}
							<Icon id="ArrowRight" width={8} height={15} className="text-neutral-2 mt-[3px]" />
						</a>
					) : null}
				</div>

				<div>
					<div className="relative">
						<div className="container grid grid-cols-[48px_1fr_48px] px-0">
							<Slider className="carousel col-span-full row-start-2 row-end-5 gap-2 lg:gap-x-4">
								{products.map((product, index) => (
									<SliderItem
										key={product.id}
										index={index}
										className="group/slide carousel-item w-full max-w-[90%] md:w-[calc((100%-16px)/3)] lg:w-[calc((100%-48px)/4)] lg:pr-0"
									>
										<ProductShelfProductCard product={product} seals={seals} timers={timers} />
									</SliderItem>
								))}
							</Slider>

							<>
								<div className="absolute top-[265px] left-[10px] z-10 hidden lg:block">
									<PrevButton className="z-10">
										<Icon
											className="hover:text-neutral-1 text-white transition-all duration-400 ease-in-out"
											width={34}
											height={34}
											id="ArrowLeftCircleBg"
											strokeWidth={3}
										/>
									</PrevButton>
								</div>
								<div className="absolute top-[265px] right-[13px] z-10 hidden lg:block">
									<NextButton className="z-10">
										<Icon
											className="hover:text-neutral-1 text-white transition-all duration-400 ease-in-out"
											width={34}
											height={34}
											id="ArrowRightCircleBg"
											strokeWidth={3}
										/>
									</NextButton>
								</div>
							</>
						</div>
					</div>
				</div>

				<div className="grid h-fit w-full place-items-center">
					<ul className="z-10 flex flex-wrap justify-center gap-2">
						{Array.from({ length: dotPageStride }, (_, pageIdx) => (
							<Dot
								index={pageIdx}
								key={pageIdx}
								className="bg-neutral-3 data-active:bg-primary-700 h-[4.87px] w-4 rounded duration-300 data-active:w-12"
							/>
						))}
					</ul>
				</div>

				{seeMore?.href && seeMore?.description ? (
					<a
						href={seeMore.href}
						className="text-neutral-2 flex w-full items-center justify-center gap-1 font-bold underline lg:hidden"
					>
						{seeMore.description}
						<Icon id="ArrowRight" width={8} height={15} className="text-neutral-2 mt-[3px]" />
					</a>
				) : null}

				<SliderJS rootId={id} dotPageStride={dotPageStride} />
			</div>
		</Section>
	);
};

export const ProductShelfSchema: SchemaObject<ProductShelfProps> = {
	type: 'object',
	title: 'Product Shelf - Lojas Torra',
	default: PRODUCT_SHELF_MOCK,
	properties: {
		sectionProps: SectionSchema,
		title: {
			type: 'string',
			title: 'Título da prateleira',
		},
		seeMore: {
			type: 'object',
			title: 'Link "Ver tudo"',
			properties: {
				description: {
					type: 'string',
					title: 'Texto',
				},
				href: {
					type: 'string',
					title: 'URL',
				},
			},
		},
		itemListId: {
			type: 'string',
			title: 'ID da lista (analytics)',
		},
		itemListName: {
			type: 'string',
			title: 'Nome da lista (analytics)',
		},
		seals: {
			type: 'array',
			title: 'Selos',
			items: ProductShelfSealSchema,
		},
		timers: {
			type: 'array',
			title: 'Cronômetros',
			items: ProductShelfTimerSchema,
		},
		backgroundColors: ProductShelfButtonColorsSchema,
		searchProps: SearchPropsSchema,
	},
};
