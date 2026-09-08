import { isFastStoreError, stringifyCacheControl } from '@faststore/api';
import { execute } from '../../../faststore/server';
import {
	GraphqlRequestError,
	hasPrivateSession,
	getRequestHostname,
	normalizePreviewCookie,
	parseGraphqlRequest,
} from '../../../server/graphql-http';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

async function handle(request: Request) {
	const headers = new Headers({ 'Cache-Control': 'private, no-store' });
	try {
		const options = await parseGraphqlRequest(request);
		const { data, errors, extensions } = await execute(options, { headers: Object.fromEntries(request.headers) });
		if (errors?.length) {
			const recovered = errors
				.map((error: unknown) => {
					if (isFastStoreError(error)) return error;
					const original = (error as { originalError?: unknown })?.originalError;
					return isFastStoreError(original) ? original : undefined;
				})
				.find(Boolean);
			const status = recovered?.extensions.status ?? 500;
			return Response.json(
				{
					errors: [
						{
							message: status === 401 ? 'Unauthorized' : 'Request failed',
							extensions: { status, type: recovered?.extensions.type },
						},
					],
				},
				{ status, headers },
			);
		}
		const cookies = Array.from(extensions.cookies?.values() ?? []) as Array<{ setCookie: string }>;
		if (request.method === 'GET' && !hasPrivateSession(request) && !cookies.length && extensions.cacheControl) {
			headers.set('Cache-Control', stringifyCacheControl(extensions.cacheControl, false));
		}
		for (const { setCookie } of cookies) {
			headers.append('Set-Cookie', normalizePreviewCookie(setCookie, getRequestHostname(request)));
		}
		return Response.json({ data }, { headers });
	} catch (error) {
		const status = error instanceof GraphqlRequestError ? error.status : 500;
		if (status === 405) headers.set('Allow', 'POST');
		return Response.json(
			{ errors: [{ message: error instanceof GraphqlRequestError ? error.message : 'Request failed' }] },
			{ status, headers },
		);
	}
}

export const GET = handle;
export const POST = handle;
