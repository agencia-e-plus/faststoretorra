export function GET() {
	return new Response('Ok', { headers: { 'Cache-Control': 'no-store' } });
}
