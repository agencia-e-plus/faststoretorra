import storeConfig from '../../../discovery.config.js';
import { redirect } from 'next/navigation';

type LoginPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function LoginPage({ searchParams }: LoginPageProps) {
	const query = await searchParams;
	const returnUrl =
		typeof query.returnUrl === 'string'
			? query.returnUrl
			: typeof query.ReturnUrl === 'string'
				? query.ReturnUrl
				: '/';
	const url = new URL(storeConfig.loginUrl);
	url.searchParams.set('returnUrl', returnUrl.startsWith('/') ? returnUrl : '/');
	redirect(url.toString());
}
