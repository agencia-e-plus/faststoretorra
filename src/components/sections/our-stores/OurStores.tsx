'use client';

import { useEffect, useMemo, useState } from 'react';

import { useOurStores } from '../../../hooks/useOurStores';
import { Icon } from '../../ui/Icon';
import { Section, SectionSchema } from '../../ui/Section';
import { OurStoresCard } from './OurStoresCard';
import { buildAutocompleteOptions, filterAutocomplete, filterStoresByAutocomplete } from './our-stores-search';
import type { OurStoresProps } from './our-stores.types';

const showResults = () => {
	globalThis.scrollTo(0, 250);
};

export const OurStores = ({ sectionProps, mobile, desktop, alt, preload }: OurStoresProps) => {
	const { stores: allStores, loading } = useOurStores();
	const [storesAvailable, setStoresAvailable] = useState(allStores);
	const [text, setText] = useState('');

	const neighborhoods = useMemo(
		() => buildAutocompleteOptions(allStores, (store) => store.neighborhood),
		[allStores],
	);

	const cities = useMemo(() => buildAutocompleteOptions(allStores, (store) => store.city), [allStores]);

	const streets = useMemo(() => buildAutocompleteOptions(allStores, (store) => store.address_full), [allStores]);

	useEffect(() => {
		setStoresAvailable(allStores);
	}, [allStores]);

	const handleSearch = (value: string) => {
		setText(value);

		if (value.length <= 1) {
			setStoresAvailable(allStores);
			return;
		}

		const neighborhoodMatches = filterAutocomplete(neighborhoods, value);
		const cityMatches = filterAutocomplete(cities, value);
		const streetMatches = filterAutocomplete(streets, value);

		setStoresAvailable(filterStoresByAutocomplete(allStores, neighborhoodMatches, cityMatches, streetMatches));
	};

	const clearSearch = () => {
		setText('');
		setStoresAvailable(allStores);
	};

	return (
		<Section {...sectionProps}>
			<section className="relative">
				<h1 className="relative z-10 m-auto max-w-[320px] pt-[90px] pb-[55px] text-center text-2xl font-medium text-white uppercase">
					Busque a loja torra mais <span className="text-primary-700">próxima de você</span>
				</h1>
				<div className="relative z-10 flex justify-center px-4 pb-[130px] text-center">
					<div className="relative flex w-full max-w-[900px] justify-center">
						<input
							onFocus={showResults}
							onChange={(event) => handleSearch(event.currentTarget.value)}
							className="w-full rounded-l-full bg-white p-4"
							value={text}
							autoComplete="off"
							type="text"
							placeholder="Busque por Cidade, Estado ou Bairro"
						/>
						<span
							className={`text-primary absolute top-[13px] right-[90px] cursor-pointer rounded-[10px] bg-white p-1 uppercase md:right-[230px] ${
								text.length < 2 ? 'hidden' : ''
							}`}
							onClick={clearSearch}
							onKeyDown={(event) => {
								if (event.key === 'Enter' || event.key === ' ') {
									clearSearch();
								}
							}}
							role="button"
							tabIndex={0}
							aria-label="Limpar busca"
						>
							<Icon className="text-primary" id="XMark" height={22} width={22} />
						</span>
						<button
							type="button"
							className="bg-primary-700 rounded-r-full text-center text-[0.6rem] text-white uppercase md:min-w-[215px] md:text-[14px]"
							onClick={showResults}
						>
							Buscar unidades
						</button>
					</div>
				</div>
				<picture className="absolute top-0 right-0 bottom-0 left-0 z-0 block">
					<source srcSet={mobile} media="(max-width: 767px)" width={767} />
					<source srcSet={desktop} media="(min-width: 768px)" width={1920} />
					<img
						src={mobile}
						alt={alt}
						decoding="async"
						loading={preload ? 'eager' : 'lazy'}
						fetchPriority={preload ? 'high' : 'auto'}
						height={100}
						width={1920}
						className="min-h-full object-cover"
					/>
				</picture>
			</section>

			<div className="mx-auto w-full max-w-[1253px] px-4">
				<div className="lg:flex lg:items-center lg:justify-between">
					<div>
						<h3 className="text-primary-700 flex items-center text-[2.5rem] font-bold">
							<Icon id="Location" className="mr-[10px]" width={31} height={31} />
							<span>Lojas</span>
						</h3>
						<p className="text-[18px] font-bold text-[#979797]">mais proximas de você</p>
					</div>
					<p className="text-xs font-bold text-[#979797] uppercase">
						mostrando das mais próximas para as mais distantes
					</p>
				</div>

				<div className="mt-[40px] mb-[50px] grid items-start gap-[15px] md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
					{storesAvailable.length > 0
						? storesAvailable.map((store) => (
								<OurStoresCard key={`${store.zipcode}-${store.lat}-${store.lon}`} {...store} />
							))
						: null}

					{!loading && storesAvailable.length === 0 ? (
						<div className="col-span-full py-10 text-center">
							<h4 className="text-primary-700 text-xl font-bold">Nenhuma loja encontrada</h4>
							<p className="mt-2 text-[#979797]">Tente buscar por outra cidade, bairro ou CEP.</p>
						</div>
					) : null}
				</div>

				{loading ? (
					<div className="flex items-center justify-center">
						<div className="bg-primary animate-wave mx-[10px] h-[20px] w-[20px] rounded-[50%]" />
						<div className="bg-primary animate-wave-2 mx-[10px] h-[20px] w-[20px] rounded-[50%]" />
						<div className="bg-primary animate-wave-3 mx-[10px] h-[20px] w-[20px] rounded-[50%]" />
					</div>
				) : null}
			</div>
		</Section>
	);
};

export const OurStoresSchema: SchemaObject<OurStoresProps> = {
	type: 'object',
	title: 'Our Stores - Lojas Torra',
	default: {
		sectionProps: {},
		alt: 'Background',
		mobile: '/images/our-stores/hero-mobile.webp',
		desktop: '/images/our-stores/hero-desktop.webp',
		preload: true,
	},
	properties: {
		sectionProps: SectionSchema,
		preload: {
			type: 'boolean',
			title: 'Pré-carregar imagem',
			default: true,
		},
		mobile: {
			type: 'string',
			title: 'Imagem mobile',
			widget: { 'ui:widget': 'media-gallery' },
		},
		desktop: {
			type: 'string',
			title: 'Imagem desktop',
			widget: { 'ui:widget': 'media-gallery' },
		},
		alt: {
			type: 'string',
			title: 'Texto alternativo da imagem',
		},
	},
	required: ['mobile', 'desktop', 'alt'],
};
