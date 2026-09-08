import type { NextRequest } from 'next/server';
import storeConfig from 'discovery.config';

function getCookieDomains(hostname: string): Array<string | undefined> {
	const domains = [undefined, hostname, `.${hostname}`];
	const productionHostname = new URL(storeConfig.storeUrl).hostname.toLowerCase();
	const normalizedHostname = hostname.toLowerCase();
	if (
		productionHostname.split('.').length > 2 &&
		(normalizedHostname === productionHostname || normalizedHostname.endsWith(`.${productionHostname}`))
	) {
		const parentDomain = productionHostname.split('.').slice(1).join('.');
		domains.push(parentDomain, `.${parentDomain}`);
	}
	return [...new Set(domains)];
}

export function POST(request: NextRequest) {
	const headers = new Headers({ 'Cache-Control': 'private, no-store' });
	const hostname = request.nextUrl.hostname;
	const domains = getCookieDomains(hostname);
	for (const { name } of request.cookies.getAll()) {
		if (!name.toLowerCase().includes('vtex') && name !== 'CheckoutOrderFormOwnership' && name !== 'vid_rt')
			continue;
		const path = name === 'vid_rt' ? '/api/vtexid/refreshtoken/webstore' : '/';
		for (const domain of domains) {
			headers.append(
				'Set-Cookie',
				`${name}=; Max-Age=0; Path=${path}; HttpOnly; SameSite=Lax${domain ? `; Domain=${domain}` : ''}`,
			);
		}
	}
	return Response.json({ success: true }, { headers });
}
