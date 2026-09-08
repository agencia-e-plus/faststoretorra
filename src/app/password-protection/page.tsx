import { PasswordProtectionForm } from './PasswordProtectionForm';

type PasswordProtectionPageProps = { searchParams: Promise<{ returnTo?: string }> };

export const dynamic = 'force-dynamic';

export default async function PasswordProtectionPage({ searchParams }: PasswordProtectionPageProps) {
	const { returnTo } = await searchParams;
	const safeReturnTo =
		returnTo?.startsWith('/') && !returnTo.startsWith('//') && !returnTo.includes('\\') ? returnTo : '/';
	return (
		<main className="flex min-h-screen items-center justify-center px-5">
			<div className="flex w-full max-w-md flex-col gap-6">
				<h1 className="text-3xl font-bold">Loja Torra</h1>
				<p>Digite a senha para acessar a loja.</p>
				<PasswordProtectionForm returnTo={safeReturnTo} />
			</div>
		</main>
	);
}
