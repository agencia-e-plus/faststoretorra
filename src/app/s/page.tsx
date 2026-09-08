import { StoreRouteView } from '../StoreRouteView';
import { resolveStoreRoute } from '../../server/store-route';

export const revalidate = 600;
export const dynamic = 'force-static';

export async function generateMetadata() {
	return (await resolveStoreRoute('/s')).metadata;
}

export default async function SearchPage() {
	return <StoreRouteView route={await resolveStoreRoute('/s')} />;
}
