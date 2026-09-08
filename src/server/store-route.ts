import { isNotFoundError } from '@faststore/api';
import type { Metadata } from 'next';
import { notFound, permanentRedirect, redirect } from 'next/navigation';
import { cache } from 'react';
import storeConfig from '../../discovery.config';
import {
	ServerCollectionPageQueryDocument,
	ServerProductQueryDocument,
	type ServerCollectionPageQueryQuery,
	type ServerCollectionPageQueryQueryVariables,
	type ServerProductQueryQuery,
	type ServerProductQueryQueryVariables,
} from '../faststore/api';
import { execute } from '../faststore/server';
import { matcher } from '../redirects';
import { getDecoCmsAdapter, type PageContent } from './deco-cms-adapter';
import { prioritizeHomepageHero, selectListingTemplate, selectProductTemplate } from './cms-templates';
import { serializePageData } from './serialize-page-data';

export type StoreRoute = {
	page: PageContent;
	globalSections: PageContent | null;
	context: Record<string, unknown>;
	metadata: Metadata;
	structuredData: unknown[];
};

type Seo = {
	title?: string;
	description?: string;
	canonical?: string;
	slug?: string;
	noIndexing?: boolean;
	titleTemplate?: string;
};

async function templates(type: string, draftPointer?: string) {
	const cms = getDecoCmsAdapter();
	const { entries } = await cms.listEntries(type, 'torrafaststore', storeConfig.api.storeId, draftPointer);
	const pages = await Promise.all(entries.map(({ id }) => cms.getEntryById(id, draftPointer)));
	return pages.filter((page): page is PageContent => page !== null);
}

function requireTemplate(page: PageContent | undefined, type: string) {
	if (!page) throw new Error(`Missing ${type} CMS template`);
	return page;
}

function metadataFor(page: PageContent, pathname: string, override: Seo = {}, draft = false): Metadata {
	const seo = { ...(page.settings.seo as Seo | undefined), ...override };
	const title = seo.title || page.name || storeConfig.seo.title;
	const canonical = new URL(seo.canonical || pathname, storeConfig.storeUrl).href;
	const noindex = draft || pathname === '/s' || seo.noIndexing === true || storeConfig.experimental.noindex;
	return {
		title: (
			seo.titleTemplate ??
			(page.type === 'pdp' ? storeConfig.seo.pdp.titleTemplate : storeConfig.seo.titleTemplate)
		).replace(/%s/g, () => title),
		description: seo.description || storeConfig.seo.description,
		alternates: { canonical },
		robots: { index: !noindex, follow: !draft && !storeConfig.experimental.nofollow && pathname !== '/s' },
		openGraph: {
			type: 'website',
			title,
			description: seo.description || storeConfig.seo.description,
			url: canonical,
		},
	};
}

const isMissing = (error: unknown) =>
	isNotFoundError(error) || isNotFoundError((error as { originalError?: unknown })?.originalError);

async function missingRoute(pathname: string): Promise<never> {
	if (storeConfig.experimental.enableRedirects && !/\.[^/]+$/.test(pathname)) {
		let target = matcher({ pathname });
		if (!target) {
			try {
				const response = await fetch(
					`https://${storeConfig.api.storeId}.myvtex.com/_v/public/redirect-evaluate${encodeURI(pathname)}`,
					{
						next: { revalidate: 600 },
						signal: AbortSignal.timeout(5000),
					},
				);
				if (response.ok) {
					const data = (await response.json()) as { location?: string; status?: number };
					if (data.location) target = { destination: data.location, permanent: data.status === 308 };
				}
			} catch {}
		}
		if (target && target.destination !== pathname && /^(?:\/(?!\/)|https?:\/\/)/.test(target.destination)) {
			if (target.permanent !== false) permanentRedirect(target.destination);
			redirect(target.destination);
		}
	}
	notFound();
}

function verifyCatalog(errors: unknown[], pathname: string) {
	if (errors.some(isMissing)) return missingRoute(pathname);
	if (errors.length) throw new Error('Catalog request failed');
}

export const resolveStoreRoute = cache(async (pathname: string, draftPointer?: string): Promise<StoreRoute> => {
	const cms = getDecoCmsAdapter();
	const globalSections = (await templates('globalSections', draftPointer))[0] ?? null;
	let page: PageContent;
	let context: Record<string, unknown> = {};
	let seo: Seo = {};
	let structuredData: unknown[] = [];

	if (pathname === '/') {
		const home = await cms.getEntryBySlug('home', '/', draftPointer);
		if (!home) notFound();
		page = prioritizeHomepageHero(home);
	} else if (pathname === '/s') {
		const original = requireTemplate((await templates('search', draftPointer))[0], 'search');
		page = {
			...original,
			sections: original.sections.map((section) =>
				section.name === 'SearchResult'
					? {
							...section,
							data: {
								...section.data,
								engine: 'vtex',
								searchProps: {
									...(section.data.searchProps as Record<string, unknown> | undefined),
									engine: 'vtex',
								},
							},
						}
					: section,
			),
		};
		context = { title: 'Busca', searchTerm: '' };
		seo = { title: 'Busca' };
	} else if (/^\/[^/]+\/p$/.test(pathname)) {
		const slug = pathname.slice(1, -2);
		const response = await execute<ServerProductQueryQueryVariables, ServerProductQueryQuery>({
			operation: ServerProductQueryDocument,
			variables: {
				locator: [
					{ key: 'slug', value: slug },
					{ key: 'channel', value: storeConfig.session.channel },
					{ key: 'locale', value: storeConfig.session.locale },
				],
			},
		});
		await verifyCatalog(response.errors, pathname);
		const product = response.data?.product;
		if (!product) return missingRoute(pathname);
		page = requireTemplate(
			selectProductTemplate(
				await templates('pdp', draftPointer),
				product.breadcrumbList.itemListElement.map(({ item }) => item),
			),
			'pdp',
		);
		context = { product, isValidating: false };
		seo = product.seo;
		const canonical = new URL(product.seo.canonical || pathname, storeConfig.storeUrl).href;
		structuredData = [
			{
				'@context': 'https://schema.org',
				'@type': 'Product',
				'@id': canonical,
				name: product.name,
				description: product.description,
				sku: product.sku,
				gtin: product.gtin || undefined,
				mpn: product.mpn || undefined,
				brand: { '@type': 'Brand', name: product.brand.name },
				image: product.image.map(({ url }) => url),
				offers: product.offers.offers.map((offer) => ({
					'@type': 'Offer',
					url: canonical,
					price: offer.price,
					priceCurrency: product.offers.priceCurrency,
					availability: offer.availability,
					itemCondition: offer.itemCondition,
					priceValidUntil: offer.priceValidUntil,
				})),
			},
			{
				'@context': 'https://schema.org',
				'@type': 'BreadcrumbList',
				itemListElement: product.breadcrumbList.itemListElement.map(({ item, name, position }) => ({
					'@type': 'ListItem',
					item: new URL(item, storeConfig.storeUrl).href,
					name,
					position,
				})),
			},
		];
	} else {
		const landing = await cms.getEntryBySlug('landingPage', pathname, draftPointer);
		if (landing) page = landing;
		else {
			const response = await execute<ServerCollectionPageQueryQueryVariables, ServerCollectionPageQueryQuery>({
				operation: ServerCollectionPageQueryDocument,
				variables: { slug: pathname.slice(1) },
			});
			await verifyCatalog(response.errors, pathname);
			const collection = response.data?.collection;
			if (!collection) return missingRoute(pathname);
			page = requireTemplate(selectListingTemplate(await templates('plp', draftPointer), pathname), 'plp');
			context = { collection };
			seo = collection.seo;
		}
	}
	const metadata = metadataFor(page, pathname, seo, Boolean(draftPointer));
	return { page, globalSections, context: serializePageData(context), metadata, structuredData };
});
