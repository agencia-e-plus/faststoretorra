/**
 * "Escopo de página" para deduplicar eventos de visualização.
 *
 * O escopo muda só quando o `pathname` muda (push/replace/popstate) — facets, sort e
 * `?page=` na mesma PLP não reiniciam. O registro vive no módulo (sobrevive ao double
 * effect do Strict Mode e a remounts de seção); um reload zera tudo.
 */

type ScopeState = {
	id: number;
	path: string | null;
	installed: boolean;
	seen: Set<string>;
};

const globalScope = globalThis as typeof globalThis & { __torraAnalyticsScope?: ScopeState };

const state: ScopeState = (globalScope.__torraAnalyticsScope ??= {
	id: 0,
	path: null,
	installed: false,
	seen: new Set(),
});

function syncPath() {
	if (typeof window === 'undefined') return;

	const path = window.location.pathname;
	if (state.path === path) return;

	if (state.path !== null) {
		state.id += 1;
		state.seen.clear();
	}
	state.path = path;
}

/** Instala o listener de navegação. Chamar antes dos demais wrappers de history (ver index.ts). */
export function installPageScope() {
	if (state.installed || typeof window === 'undefined') return;
	state.installed = true;

	for (const method of ['pushState', 'replaceState'] as const) {
		const original = window.history[method];
		window.history[method] = function patchedHistoryMethod(
			this: History,
			...args: Parameters<History['pushState']>
		) {
			const result = original.apply(this, args);
			syncPath();
			return result;
		};
	}

	window.addEventListener('popstate', syncPath);
	syncPath();
}

export function getPageScope(): number {
	installPageScope();
	syncPath();
	return state.id;
}

/** `true` na primeira chamada com esta chave no escopo atual; `false` depois. */
export function onceInScope(key: string): boolean {
	getPageScope();
	if (state.seen.has(key)) return false;
	state.seen.add(key);
	return true;
}
