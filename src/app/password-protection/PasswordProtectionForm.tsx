'use client';

import { FormEvent, useState } from 'react';

type PasswordProtectionFormProps = { returnTo: string };

export function PasswordProtectionForm({ returnTo }: PasswordProtectionFormProps) {
	const [password, setPassword] = useState('');
	const [error, setError] = useState('');
	const [pending, setPending] = useState(false);

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		setError('');
		setPending(true);
		try {
			const response = await fetch(
				`/api/fs/password-protection/unlock?returnTo=${encodeURIComponent(returnTo)}`,
				{
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({ password }),
				},
			);
			const result = (await response.json()) as { success?: boolean; error?: string; redirectUrl?: string };
			if (!response.ok || !result.success) {
				setError(result.error ?? 'Não foi possível desbloquear a loja.');
				return;
			}
			window.location.assign(result.redirectUrl ?? '/');
		} catch {
			setError('Não foi possível desbloquear a loja.');
		} finally {
			setPending(false);
		}
	}

	return (
		<form onSubmit={submit} className="flex w-full max-w-md flex-col gap-4">
			<label htmlFor="store-password" className="font-semibold">
				Senha de acesso
			</label>
			<input
				id="store-password"
				type="password"
				autoComplete="current-password"
				required
				value={password}
				onChange={(event) => setPassword(event.target.value)}
				className="border-neutral-3 rounded border px-3 py-3"
			/>
			{error ? (
				<p role="alert" className="text-danger-700">
					{error}
				</p>
			) : null}
			<button
				type="submit"
				disabled={pending}
				className="bg-primary-700 rounded px-4 py-3 font-semibold text-white disabled:opacity-60"
			>
				{pending ? 'Verificando...' : 'Entrar'}
			</button>
		</form>
	);
}
