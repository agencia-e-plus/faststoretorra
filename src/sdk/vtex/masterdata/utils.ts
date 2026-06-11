export function mdWhereEquals(field: string, value: string): string {
	return `${field}=${encodeURIComponent(value)}`;
}
