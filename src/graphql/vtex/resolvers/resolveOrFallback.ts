// Isolate a BFF resolver's failure to its own field. A custom VTEX resolver that
// throws (a timeout, a 5xx upstream, a parse error) would otherwise bubble into the
// GraphQL response and can break the section — or the whole page when the query runs
// during SSR. Wrapping the resolver body degrades that ONE field to a safe empty value
// and logs the cause, so a single sick upstream blanks its own component instead of
// taking down everything else on the page.
export async function resolveOrFallback<T>(label: string, fallback: T, fn: () => Promise<T>): Promise<T> {
	try {
		return await fn();
	} catch (error) {
		console.error(`[bff] ${label} failed; degrading to fallback:`, error instanceof Error ? error.message : error);
		return fallback;
	}
}
