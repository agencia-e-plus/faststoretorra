/**
 * The part of `@decocms/blocks` this store uses, as src/server/vendor/deco-cms.cjs exports it
 * (scripts/deco/runtime-entry.ts). FastStore compiles only some store folders, so the SDK and the
 * block map are bundled there and required at runtime; these types keep the adapter's view of
 * them small and independent of the package's module resolution.
 */

export type DecoError = { code: string; message: string; path: (string | number)[]; cause?: unknown };
export type DecoResult<T> = [T, null] | [null, DecoError];

/** One saved block as the index describes it (`client.entries()`): no body is read. */
export type DecoEntry = { name: string; type: string; path?: string; refs: string[] };

export type DecoRedirect = { from: string; to: string; permanent?: boolean; status?: number };

export interface DecoClient {
	resolve<T = unknown>(target: unknown, options?: { run?: boolean }): Promise<DecoResult<T>>;
	entries(type?: string): Promise<DecoResult<readonly DecoEntry[]>>;
	redirects(): Promise<DecoResult<DecoRedirect[]>>;
	revision(): Promise<string>;
}

export type DecoRequest = { url: string; headers: { get(name: string): string | null } };

export interface DecoCms {
	forRelease(): DecoClient;
	forDraft(pointer: string): DecoClient;
	/** Re-checks the release index now (what the SDK does in the background every `interval`). */
	update(): Promise<{ updated: boolean }>;
	draftPointer(request: DecoRequest): Promise<string | null>;
	draftCookie(request: DecoRequest): Promise<string | null>;
}

export type DecoMatch =
	| { kind: 'match'; entry: unknown; params: Record<string, string> }
	| { kind: 'redirect'; location: string; status: number }
	| { kind: 'not-found' };

export interface DecoRuntime {
	blocks: unknown;
	createCMS(config: Record<string, unknown> & { blocks: unknown }): DecoCms;
	matchRoute(url: string, items: { routes: unknown[]; redirects?: unknown[] }): DecoMatch;
	parseDraftPointer(raw: string): unknown;
	/** Whether a `?__draft=` value is a release revision id (`@decocms/blocks/protocol`). */
	isRevisionId(raw: string): boolean;
}
