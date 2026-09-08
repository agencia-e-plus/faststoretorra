import { headers } from 'next/headers';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { StoreRouteView } from '../../StoreRouteView';
import { resolveStoreRoute } from '../../../server/store-route';
import { isDraftHostAllowed, parseDraftPointer } from '../../../server/deco-draft';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

type DraftPageProps = {
	params: Promise<{ slug?: string[] }>;
	searchParams: Promise<{ __draft?: string; '__draft-route'?: string }>;
};

function routePath(slug?: string[]) {
	return slug?.length ? `/${slug.join('/')}` : '/';
}

export async function generateMetadata({ params, searchParams }: DraftPageProps): Promise<Metadata> {
	const [{ slug }, query, requestHeaders] = await Promise.all([params, searchParams, headers()]);
	const host =
		requestHeaders.get('x-forwarded-host')?.split(',')[0].trim() ?? requestHeaders.get('host')?.split(':')[0];
	if (
		query['__draft-route'] !== '1' ||
		!query.__draft ||
		!parseDraftPointer(query.__draft) ||
		!isDraftHostAllowed(host)
	) {
		return { robots: { index: false, follow: false } };
	}
	return (await resolveStoreRoute(routePath(slug), query.__draft)).metadata;
}

export default async function DraftPage({ params, searchParams }: DraftPageProps) {
	const [{ slug }, query, requestHeaders] = await Promise.all([params, searchParams, headers()]);
	const host =
		requestHeaders.get('x-forwarded-host')?.split(',')[0].trim() ?? requestHeaders.get('host')?.split(':')[0];
	if (
		requestHeaders.get('x-torra-draft-route') !== '1' ||
		query['__draft-route'] !== '1' ||
		!query.__draft ||
		!parseDraftPointer(query.__draft) ||
		!isDraftHostAllowed(host)
	)
		notFound();
	const route = await resolveStoreRoute(routePath(slug), query.__draft);
	return <StoreRouteView route={route} />;
}
