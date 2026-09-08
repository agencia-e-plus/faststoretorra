import { CmsRenderer } from './cms/CmsRenderer';
import type { StoreRoute } from '../server/store-route';

export function StoreRouteView({ route }: { route: StoreRoute }) {
	return (
		<>
			{route.structuredData.map((data, index) => (
				<script
					key={index}
					type="application/ld+json"
					dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
				/>
			))}
			<CmsRenderer page={route.page} globalSections={route.globalSections} context={route.context} />
		</>
	);
}
