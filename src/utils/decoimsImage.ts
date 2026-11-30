/**
 * Assets do CMS legado Deco ficam em `decoims.com/lojastorra-2/...`.
 * O path direto já vem comprimido (~quality low). O proxy `/image?` consegue
 * re-encodar a partir do original — `quality=original` recupera a nitidez.
 */

export type DecoimsQuality = 'low' | 'medium' | 'high' | 'original';

export type OptimizeDecoimsOptions = {
	width: number;
	height?: number;
	quality?: DecoimsQuality;
	fit?: 'cover' | 'contain';
};

function isDecoimsHost(hostname: string): boolean {
	return hostname === 'decoims.com' || hostname.endsWith('.decoims.com');
}

/** Path do asset sem o host, no formato que o worker do decoims espera em `src`. */
function assetSrcParam(url: URL): string {
	return `${url.pathname.replace(/^\//, '')}${url.search}`;
}

/**
 * Reescreve URL decoims para o proxy de qualidade.
 * URLs de outros hosts (vtexassets, etc.) passam intactas.
 */
export function optimizeDecoimsUrl(
	src: string | undefined,
	options: OptimizeDecoimsOptions,
): string | undefined {
	if (!src) return src;

	let url: URL;
	try {
		url = new URL(src);
	} catch {
		return src;
	}

	if (!isDecoimsHost(url.hostname)) return src;

	const quality = options.quality ?? 'original';
	const fit = options.fit ?? 'cover';
	const params = new URLSearchParams();

	params.set('fit', fit);
	params.set('width', String(Math.round(options.width)));
	if (options.height != null) {
		params.set('height', String(Math.round(options.height)));
	}
	params.set('quality', quality);

	if (url.pathname === '/image' || url.pathname.endsWith('/image')) {
		const existingSrc = url.searchParams.get('src');
		if (existingSrc) params.set('src', existingSrc);
		else return src;
	} else {
		params.set('src', assetSrcParam(url));
	}

	return `https://decoims.com/image?${params.toString()}`;
}
