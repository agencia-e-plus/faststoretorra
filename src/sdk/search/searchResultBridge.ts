import { useSyncExternalStore } from 'react';

import type { ContextData } from '../../hooks/usePLPContext';

/**
 * Ponte entre o `SearchResultProvider` (dono das facetas, da listagem e do `toggleFacet`) e
 * seções irmãs na página — hoje o `TopFilters`. As seções são renderizadas lado a lado (não
 * aninhadas), então não dá para ler o `SearchResultContext` diretamente.
 *
 * O provider publica aqui o MESMO objeto que entrega para a sidebar: mesmas facetas (sem
 * nova chamada de API), mesmo `toggleFacet` (mesma URL/estado do SDK). Isso garante a
 * sincronização bidirecional sem uma lógica paralela de filtros.
 */
let current: ContextData | null = null;
const listeners = new Set<() => void>();

export function publishSearchResult(data: ContextData | null) {
	if (current === data) return;
	current = data;
	listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}

const getSnapshot = () => current;
const getServerSnapshot = () => null;

/** Estado atual do SearchResult da página, ou `null` quando não há SearchResult montado. */
export function useSearchResultBridge(): ContextData | null {
	return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
