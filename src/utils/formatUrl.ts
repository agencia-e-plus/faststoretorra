export function formatUrl(url: string) {
	const filteredUrl = url.split('?')[0];
	const segments = filteredUrl.split('/');
	return segments[segments.length - 1];
}
