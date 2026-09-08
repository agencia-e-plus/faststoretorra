import { StoreRouteView } from './StoreRouteView';
import { resolveStoreRoute } from '../server/store-route';

export const revalidate = 600;
export const dynamic = 'force-static';

export async function generateMetadata() {
	return (await resolveStoreRoute('/')).metadata;
}

export default async function HomePage() {
	return <StoreRouteView route={await resolveStoreRoute('/')} />;
}
