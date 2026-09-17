import { StoreBreadcrumbList } from '@faststore/core/api';

import { installPageScope } from './scope';
import { installPromotionTracking } from './promotionTracker';
// Instala o guard que impede a materialização inicial do estado de busca na URL da PLP.
// Ancorado aqui porque o `_app` importa este módulo estaticamente — logo roda ANTES da
// hidratação (e do primeiro write do mount do ProductListing do core), sem o flash. Chamada
// explícita (não import por efeito) para não ser removida por tree-shaking. Ver
// suppressInitialPlpUrl.ts.
import { installSuppressInitialPlpUrl } from '../search/suppressInitialPlpUrl';
// Normaliza `sort` legado da VTEX (`release:desc`) p/ o formato do SDK (`release_desc`) na URL,
// antes da hidratação, senão o `useSearchParams` do template PLP do core re-parseia o `asPath`
// cru e crasha a PLP. Instalado por último p/ ser o wrapper externo de push/replaceState
// (normaliza antes de o guard de PLP inspecionar a URL). Ver normalizeLegacySortParam.ts.
import { installNormalizeLegacySortParam } from '../search/normalizeLegacySortParam';
import { installCaptureLandingSearchParams } from '../search/captureLandingSearchParams';

// Escopo de página dos eventos de visualização: instalado antes dos wrappers de history
// acima para que o normalize de `sort` continue sendo o wrapper externo.
installPageScope();
installCaptureLandingSearchParams();
installSuppressInitialPlpUrl();
installNormalizeLegacySortParam();
installPromotionTracking();

export * from './events';
export { mapCategoryList, type ListContext } from './item';
export { gaDataAttributes } from './promotion';

export const getCategoriesFromBreadcrumb = ({
	breadcrumbList,
	cutLastLevel = false,
}: {
	breadcrumbList?: StoreBreadcrumbList;
	cutLastLevel?: boolean;
}): string[] => {
	const { itemListElement = [] } = breadcrumbList ?? {};
	const sortedItemListElement = itemListElement.toSorted((a, b) => a.position - b.position);
	const mappedCategories = sortedItemListElement.map((item) => item.name);

	return mappedCategories.slice(0, cutLastLevel ? -1 : undefined);
};
