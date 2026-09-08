import type { ImageLoaderProps } from 'next/image';

function handleVtexUrls(src: string, width: number, quality = 8) {
	const customQuality = quality > 10 ? Math.ceil(Math.min(quality, 100) / 10) : quality;
	const idsPattern = /(\/ids\/[\d-]+)\/([^/?]+)(\.[^/?]+)(\?.+)?$/;
	if (idsPattern.test(src)) {
		return src.replace(idsPattern, (_match, idPart, filename, _extension, queryString = '') => {
			const query = new URLSearchParams(queryString);
			query.set('quality', customQuality.toString());
			return `${idPart.split('-').at(0)}-${width}-auto/${filename}.webp?${query.toString()}`;
		});
	}

	if (src.includes('vtexassets') && src.includes('/assets')) {
		const url = new URL(src);
		url.searchParams.set('width', width.toString());
		url.searchParams.set('aspect', 'true');
		url.searchParams.set('quality', customQuality.toString());
		return url.toString();
	}

	return null;
}

export default function imageLoader({ src, width, quality }: ImageLoaderProps) {
	const vtexResult = handleVtexUrls(src, width, quality);
	if (vtexResult) return vtexResult;

	try {
		new URL(src);
		const params = new URLSearchParams({ url: src, w: width.toString(), q: (quality ?? 75).toString() });
		return `/_next/image?${params.toString()}`;
	} catch {
		return src;
	}
}

export function faststoreLoader({ src, width, quality }: ImageLoaderProps) {
	return handleVtexUrls(src, width, quality) ?? src;
}
