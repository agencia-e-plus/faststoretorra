import { StoreRouteView } from '../StoreRouteView';
import { resolveStoreRoute } from '../../server/store-route';

export const revalidate = 600;
export const dynamic = 'force-static';
export const dynamicParams = true;

type Props = { params: Promise<{ slug: string[] }> };

export function generateStaticParams() {
	return [];
}

export async function generateMetadata({ params }: Props) {
	const { slug } = await params;
	return (await resolveStoreRoute('/' + slug.join('/'))).metadata;
}

export default async function LandingPage({ params }: Props) {
	const { slug } = await params;
	return <StoreRouteView route={await resolveStoreRoute('/' + slug.join('/'))} />;
}
