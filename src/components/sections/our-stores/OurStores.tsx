'use client';

import { useEffect, useMemo, useState } from 'react';

import { useOurStores } from '../../../hooks/useOurStores';
import { Icon } from '../../ui/Icon';
import { Section } from '../../ui/Section';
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
				<h1 className="relative z-10 m-auto max-w-xs pt-24 pb-14 text-center text-2xl font-medium text-white uppercase">
					Busque a loja torra mais <span className="text-primary-700">próxima de você</span>
				</h1>
				<div className="relative z-10 flex justify-center px-4 pb-32 text-center">
					<div className="relative flex w-full max-w-4xl justify-center">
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
							className={`text-primary absolute top-3 right-24 cursor-pointer rounded-lg bg-white p-1 uppercase md:right-56 ${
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
							className="bg-primary-700 rounded-r-full text-center text-xs text-white uppercase md:min-w-52 md:text-sm"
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

			<div className="mx-auto w-full max-w-7xl px-4">
				<div className="lg:flex lg:items-center lg:justify-between">
					<div>
						<h3 className="text-primary-700 flex items-center text-4xl font-bold">
							<Icon id="Location" className="mr-2.5" width={31} height={31} />
							<span>Lojas</span>
						</h3>
						<p className="text-neutral-2 text-lg font-bold">mais proximas de você</p>
					</div>
					<p className="text-neutral-2 text-xs font-bold uppercase">
						mostrando das mais próximas para as mais distantes
					</p>
				</div>

				<div className="mt-10 mb-12 grid items-start gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
					{storesAvailable.length > 0
						? storesAvailable.map((store) => (
								<OurStoresCard key={`${store.zipcode}-${store.lat}-${store.lon}`} {...store} />
							))
						: null}

					{!loading && storesAvailable.length === 0 ? (
						<div className="col-span-full py-10 text-center">
							<h4 className="text-primary-700 text-xl font-bold">Nenhuma loja encontrada</h4>
							<p className="text-neutral-2 mt-2">Tente buscar por outra cidade, bairro ou CEP.</p>
						</div>
					) : null}
				</div>

				{loading ? (
					<div className="flex items-center justify-center">
						<div className="bg-primary mx-2.5 size-5 animate-pulse rounded-full" />
						<div className="bg-primary mx-2.5 size-5 animate-pulse rounded-full" />
						<div className="bg-primary mx-2.5 size-5 animate-pulse rounded-full" />
					</div>
				) : null}
			</div>
		</Section>
	);
};
