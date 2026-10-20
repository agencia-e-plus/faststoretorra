import { FormEvent, useRef, useState } from 'react';

import { Button } from '../../ui/Button';
import { Section } from '../../ui/Section';
import { safeReturnPath } from './safeReturnPath';
import {
	authErrorMessage,
	googleLoginUrl,
	loginWithPassword,
	sendAccessKey,
	startTorraLogin,
	validateAccessKey,
} from './torraVtexId';

type Mode = 'password' | 'code';

const fieldClass =
	'font-lato border-neutral-3 text-neutral-1 placeholder:text-neutral-3 w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none focus:border-primary-700';

export function TorraLogin() {
	const [mode, setMode] = useState<Mode>('password');
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [code, setCode] = useState('');
	const [codeSent, setCodeSent] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [loading, setLoading] = useState(false);
	const tokenRef = useRef<string | null>(null);

	const ensureToken = async (force = false) => {
		if (!tokenRef.current || force) {
			tokenRef.current = await startTorraLogin(window.location.origin);
		}
		return tokenRef.current;
	};

	const goHome = () => {
		const returnUrl = new URLSearchParams(window.location.search).get('returnUrl');
		window.location.assign(safeReturnPath(returnUrl, window.location.origin));
	};

	const fail = (status: string | undefined, current: Mode) => {
		if (status === 'InvalidToken' || status === 'ExpiredToken') {
			tokenRef.current = null;
		}
		setError(authErrorMessage(status, current));
	};

	const onGoogle = async () => {
		setError(null);
		setLoading(true);
		try {
			const returnUrl = new URLSearchParams(window.location.search).get('returnUrl');
			const returnPath = safeReturnPath(returnUrl, window.location.origin);
			window.location.assign(await googleLoginUrl(window.location.origin, returnPath));
		} catch {
			setError('Não foi possível entrar com o Google. Tente de novo.');
			setLoading(false);
		}
	};

	const onPassword = async (event: FormEvent) => {
		event.preventDefault();
		setError(null);
		setLoading(true);
		try {
			const token = await ensureToken();
			const result = await loginWithPassword(token, email.trim(), password);
			if (result.authStatus === 'Success') {
				goHome();
				return;
			}
			fail(result.authStatus, 'password');
		} catch {
			setError(authErrorMessage(undefined, 'password'));
		} finally {
			setLoading(false);
		}
	};

	const onSendCode = async (event: FormEvent) => {
		event.preventDefault();
		setError(null);
		setLoading(true);
		try {
			const token = await ensureToken(true);
			const result = await sendAccessKey(token, email.trim());
			if (result.authStatus && result.authStatus !== 'Success') {
				fail(result.authStatus, 'code');
				return;
			}
			setCodeSent(true);
		} catch {
			setError(authErrorMessage(undefined, 'code'));
		} finally {
			setLoading(false);
		}
	};

	const onValidateCode = async (event: FormEvent) => {
		event.preventDefault();
		setError(null);
		setLoading(true);
		try {
			const token = await ensureToken();
			const result = await validateAccessKey(token, email.trim(), code.trim());
			if (result.authStatus === 'Success') {
				goHome();
				return;
			}
			fail(result.authStatus, 'code');
		} catch {
			setError(authErrorMessage(undefined, 'code'));
		} finally {
			setLoading(false);
		}
	};

	return (
		<Section>
			<div className="font-lato mx-auto flex w-full max-w-md flex-col gap-6 px-5 py-10">
				<div>
					<h1 className="text-neutral-1 text-2xl font-bold">Entrar</h1>
					<p className="text-neutral-2 mt-2 text-sm">Use o mesmo e-mail da sua conta Lojas Torra.</p>
				</div>

				<Button
					type="button"
					loading={loading}
					className="border-neutral-3 text-neutral-1 h-12 rounded-xl border bg-white font-bold"
					onClick={onGoogle}
				>
					Entrar com Google
				</Button>

				<div className="flex gap-2">
					<button
						type="button"
						className={`rounded-full px-4 py-2 text-sm font-bold ${mode === 'password' ? 'bg-primary-700 text-white' : 'text-neutral-1 bg-neutral-50'}`}
						onClick={() => {
							setMode('password');
							setError(null);
						}}
					>
						E-mail e senha
					</button>
					<button
						type="button"
						className={`rounded-full px-4 py-2 text-sm font-bold ${mode === 'code' ? 'bg-primary-700 text-white' : 'text-neutral-1 bg-neutral-50'}`}
						onClick={() => {
							setMode('code');
							setError(null);
						}}
					>
						Código por e-mail
					</button>
				</div>

				{mode === 'password' ? (
					<form className="flex flex-col gap-4" onSubmit={onPassword}>
						<label className="flex flex-col gap-1 text-sm font-bold">
							E-mail
							<input
								className={fieldClass}
								type="email"
								name="email"
								autoComplete="username"
								required
								value={email}
								onChange={(event) => setEmail(event.target.value)}
							/>
						</label>
						<label className="flex flex-col gap-1 text-sm font-bold">
							Senha
							<input
								className={fieldClass}
								type="password"
								name="password"
								autoComplete="current-password"
								required
								value={password}
								onChange={(event) => setPassword(event.target.value)}
							/>
						</label>
						<button
							type="button"
							className="text-primary-700 self-start text-sm underline"
							onClick={() => {
								setMode('code');
								setError(null);
							}}
						>
							Esqueci minha senha
						</button>
						<Button
							type="submit"
							loading={loading}
							className="bg-primary-700 h-12 rounded-xl font-bold text-white"
						>
							Entrar
						</Button>
					</form>
				) : (
					<form className="flex flex-col gap-4" onSubmit={codeSent ? onValidateCode : onSendCode}>
						<label className="flex flex-col gap-1 text-sm font-bold">
							E-mail
							<input
								className={fieldClass}
								type="email"
								name="email"
								autoComplete="username"
								required
								value={email}
								onChange={(event) => setEmail(event.target.value)}
							/>
						</label>
						{codeSent && (
							<label className="flex flex-col gap-1 text-sm font-bold">
								Código
								<input
									className={fieldClass}
									type="text"
									name="code"
									inputMode="numeric"
									autoComplete="one-time-code"
									required
									value={code}
									onChange={(event) => setCode(event.target.value)}
								/>
							</label>
						)}
						<Button
							type="submit"
							loading={loading}
							className="bg-primary-700 h-12 rounded-xl font-bold text-white"
						>
							{codeSent ? 'Confirmar código' : 'Receber código'}
						</Button>
					</form>
				)}

				{error && (
					<p className="text-danger-700 text-sm" role="alert">
						{error}
					</p>
				)}
			</div>
		</Section>
	);
}
