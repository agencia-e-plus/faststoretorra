import {
	FormEvent,
	KeyboardEvent,
	useCallback,
	useEffect,
	useId,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from 'react';
import { useRouter } from 'next/router';
import { useLazyQuery_unstable as useLazyQuery } from '@faststore/core/experimental';

import { CAPTURE_EMAIL_LEAD_MUTATION, EMAIL_CAPTURE_DEVICE_STATUS_QUERY } from '../../../queries/vtex/email-capture';
import { getDeviceFingerprint } from '../../../sdk/email-capture/fingerprint';
import {
	EMAIL_CAPTURE_LOCK_ATTR,
	EMAIL_CAPTURE_LOCK_CSS,
	EMAIL_CAPTURE_PROTECTED_SELECTOR,
	collectUtms,
	emailCaptureBootstrapScript,
	isCaptureStillValid,
	isValidEmail,
	matchesPath,
	normalizePath,
	readCapturedAt,
	saveCapturedAt,
	type EmailCaptureDestination,
	type EmailCaptureLockRule,
	type EmailCaptureRecurrence,
} from '../../../sdk/email-capture/rules';

export interface EmailCaptureIntegration {
	destination: EmailCaptureDestination;
	[key: string]: string | undefined;
}

export interface EmailCaptureCampaign {
	id?: string;
	active?: boolean;
	paths?: Array<string | { path?: string }>;
	content?: {
		title?: string;
		subtitle?: string;
		description?: string;
		namePlaceholder?: string;
		emailPlaceholder?: string;
		ctaText?: string;
		successMessage?: string;
		errorMessage?: string;
		invalidEmailMessage?: string;
		invalidNameMessage?: string;
	};
	images?: { desktop?: string; mobile?: string; alt?: string };
	layout?: {
		backgroundColor?: string;
		textColor?: string;
		buttonColor?: string;
		buttonTextColor?: string;
		borderRadius?: string;
		textAlign?: 'left' | 'center' | 'right';
	};
	protection?: { blockContent?: boolean; blur?: boolean; allowClose?: boolean };
	recurrence?: EmailCaptureRecurrence;
	integration?: EmailCaptureIntegration;
}

export interface EmailCaptureProps {
	campaigns?: EmailCaptureCampaign[];
}

type Campaign = EmailCaptureCampaign & EmailCaptureLockRule;

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const DISMISS_PREFIX = 'torra:email-capture:dismissed:';
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),[tabindex]:not([tabindex="-1"])';

function normalizeCampaigns(campaigns: EmailCaptureCampaign[] = []): Campaign[] {
	return campaigns.flatMap((campaign, index) => {
		if (!campaign || campaign.active === false) return [];
		const paths = (campaign.paths ?? [])
			.map((item) => normalizePath((typeof item === 'string' ? item : item?.path) ?? ''))
			.filter(Boolean);
		if (!paths.length) return [];
		const block = Boolean(campaign.protection?.blockContent);
		return [
			{
				...campaign,
				id: (campaign.id?.trim() || `campaign-${index}`).replace(/[^\w-]/g, '-'),
				paths,
				block,
				blur: block && Boolean(campaign.protection?.blur),
				recurrence: campaign.recurrence ?? '30d',
			},
		];
	});
}

function setContentLocked(mode: 'hide' | 'blur' | null) {
	const root = document.documentElement;
	if (mode) root.setAttribute(EMAIL_CAPTURE_LOCK_ATTR, mode);
	else root.removeAttribute(EMAIL_CAPTURE_LOCK_ATTR);
	document.querySelectorAll(EMAIL_CAPTURE_PROTECTED_SELECTOR).forEach((element) => {
		if (mode) {
			element.setAttribute('inert', '');
			element.setAttribute('aria-hidden', 'true');
		} else {
			element.removeAttribute('inert');
			element.removeAttribute('aria-hidden');
		}
	});
}

interface CaptureLeadData {
	captureEmailLead: { success: boolean; error?: string | null };
}

interface DeviceStatusData {
	emailCaptureDeviceStatus: { captured: boolean; capturedAt?: string | null };
}

export const EmailCapture = ({ campaigns }: EmailCaptureProps) => {
	const rules = useMemo(() => normalizeCampaigns(campaigns), [campaigns]);
	const router = useRouter();
	const routerPath = router?.asPath ? router.asPath.split(/[?#]/)[0] : '';

	const [campaign, setCampaign] = useState<Campaign | null>(null);
	const [open, setOpen] = useState(false);
	const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
	const [message, setMessage] = useState('');
	const submitting = useRef(false);
	const dialogRef = useRef<HTMLDivElement>(null);
	const nameInputRef = useRef<HTMLInputElement>(null);
	const inputRef = useRef<HTMLInputElement>(null);
	const previousFocus = useRef<HTMLElement | null>(null);
	const fingerprintRef = useRef<string>('');
	const titleId = useId();
	const descriptionId = useId();
	const messageId = useId();

	const [sendLead] = useLazyQuery<CaptureLeadData, Record<string, unknown>>(
		CAPTURE_EMAIL_LEAD_MUTATION,
		{},
		{ fetchOptions: { method: 'POST' } },
	);
	const [checkDeviceStatus] = useLazyQuery<DeviceStatusData, Record<string, unknown>>(
		EMAIL_CAPTURE_DEVICE_STATUS_QUERY,
		{},
		{ fetchOptions: { method: 'POST' } },
	);

	// Runs before paint on every route (SSR first load is already locked by the inline script).
	useIsomorphicLayoutEffect(() => {
		let cancelled = false;
		const path = window.location.pathname || routerPath;
		const match = rules.find((rule) => matchesPath(path, rule.paths)) ?? null;
		const captured = match ? isCaptureStillValid(readCapturedAt(match.id), match.recurrence) : false;
		let dismissed = false;
		try {
			dismissed = !match?.block && Boolean(match && window.sessionStorage.getItem(DISMISS_PREFIX + match.id));
		} catch {
			/* storage indisponível */
		}

		const active = match && !captured && !dismissed ? match : null;
		setCampaign(active);
		setStatus('idle');
		setMessage('');
		setContentLocked(active?.block ? (active.blur ? 'blur' : 'hide') : null);

		if (!active) {
			setOpen(false);
			return () => setContentLocked(null);
		}

		// Já sabemos (via localStorage) que esse NAVEGADOR ainda não converteu. Antes
		// de abrir o modal, confirma no servidor se esse DEVICE já converteu (ver
		// `sdk/email-capture/fingerprint.ts`) — cobre o caso de localStorage/cache
		// limpos. Enquanto isso, o conteúdo já está bloqueado (acima), então não há
		// flash de conteúdo liberado nem do modal aparecendo à toa.
		setOpen(false);
		getDeviceFingerprint()
			.then((fingerprint) => {
				if (cancelled) return;
				fingerprintRef.current = fingerprint;
				if (!fingerprint) {
					setOpen(true);
					return Promise.resolve(undefined);
				}
				return checkDeviceStatus({ fingerprint, campaignId: active.id });
			})
			.then((result) => {
				if (cancelled || !result) return;
				const deviceCaptured = result.emailCaptureDeviceStatus?.captured;
				const capturedAt = result.emailCaptureDeviceStatus?.capturedAt;
				const stillValid =
					deviceCaptured && isCaptureStillValid(capturedAt ? Date.parse(capturedAt) : null, active.recurrence);

				if (stillValid) {
					saveCapturedAt(active.id);
					setContentLocked(null);
					setCampaign(null);
					setOpen(false);
				} else {
					setOpen(true);
				}
			})
			.catch(() => {
				// Falha na checagem (rede, BFF): não trava o fluxo, mostra o modal como se
				// fosse a primeira vez.
				if (!cancelled) setOpen(true);
			});

		return () => {
			cancelled = true;
			setContentLocked(null);
		};
	}, [routerPath, rules]);


	const allowClose = campaign?.protection?.allowClose !== false;

	const close = useCallback(() => {
		if (!campaign || !allowClose) return;
		setOpen(false);
		if (!campaign.block) {
			try {
				window.sessionStorage.setItem(DISMISS_PREFIX + campaign.id, '1');
			} catch {
				/* storage indisponível */
			}
		}
	}, [allowClose, campaign]);

	// Focus management: move focus in on open, restore on close.
	useEffect(() => {
		if (!open) return;
		previousFocus.current = document.activeElement as HTMLElement | null;
		(nameInputRef.current ?? inputRef.current)?.focus({ preventScroll: true });
		return () => previousFocus.current?.focus?.({ preventScroll: true });
	}, [open]);

	const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
		if (event.key === 'Escape') {
			event.stopPropagation();
			close();
			return;
		}
		if (event.key !== 'Tab' || !dialogRef.current) return;
		const focusables = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
		if (!focusables.length) return;
		const first = focusables[0];
		const last = focusables[focusables.length - 1];
		if (event.shiftKey && document.activeElement === first) {
			event.preventDefault();
			last.focus();
		} else if (!event.shiftKey && document.activeElement === last) {
			event.preventDefault();
			first.focus();
		}
	};

	const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (!campaign || submitting.current) return;
		const content = campaign.content ?? {};
		const name = nameInputRef.current?.value.trim() ?? '';
		const email = inputRef.current?.value.trim() ?? '';

		if (!name) {
			setStatus('error');
			setMessage(content.invalidNameMessage || 'Informe seu nome.');
			nameInputRef.current?.focus();
			return;
		}

		if (!email || !isValidEmail(email)) {
			setStatus('error');
			setMessage(email ? content.invalidEmailMessage || 'Informe um e-mail válido.' : 'Preencha o campo e-mail.');
			inputRef.current?.focus();
			return;
		}

		const { destination, ...config } = campaign.integration ?? ({} as EmailCaptureIntegration);
		submitting.current = true;
		setStatus('loading');
		setMessage('');

		try {
			const result = await sendLead({
				input: {
					email,
					name,
					campaignId: campaign.id,
					destination: destination ?? '',
					config,
					pagePath: window.location.pathname,
					pageTitle: document.title,
					url: window.location.href,
					referrer: document.referrer || null,
					utms: JSON.stringify(collectUtms()),
					fingerprint: fingerprintRef.current || null,
				},
			});
			if (!result?.captureEmailLead?.success) throw new Error(result?.captureEmailLead?.error ?? 'failed');

			saveCapturedAt(campaign.id);
			setContentLocked(null);
			setStatus('success');
			setMessage(content.successMessage || 'E-mail cadastrado com sucesso!');
			window.setTimeout(() => setOpen(false), 3000);
		} catch {
			setStatus('error');
			setMessage(content.errorMessage || 'Não foi possível concluir o cadastro. Tente novamente.');
		} finally {
			submitting.current = false;
		}
	};

	const lockRules = rules.filter((rule) => rule.block);
	const content = campaign?.content ?? {};
	const layout = campaign?.layout ?? {};
	const desktop = campaign?.images?.desktop || campaign?.images?.mobile;
	const mobile = campaign?.images?.mobile || campaign?.images?.desktop;
	const textColor = layout.textColor || '#1a1a1a';

	return (
		<div data-email-capture="" className="contents">
			{lockRules.length > 0 && (
				<>
					<style dangerouslySetInnerHTML={{ __html: EMAIL_CAPTURE_LOCK_CSS }} />
					<script dangerouslySetInnerHTML={{ __html: emailCaptureBootstrapScript(lockRules) }} />
				</>
			)}

			{campaign && open && (
				<div
					className={`fixed inset-0 z-[1000] flex items-center justify-center p-4 ${
						campaign.block ? 'pointer-events-none' : 'bg-black/50'
					}`}
					onClick={campaign.block ? undefined : close}
				>
					<div
						ref={dialogRef}
						role="dialog"
						aria-modal="true"
						aria-labelledby={content.title ? titleId : undefined}
						aria-describedby={content.description ? descriptionId : undefined}
						onKeyDown={onKeyDown}
						onClick={(event) => event.stopPropagation()}
						className="pointer-events-auto relative flex max-h-[calc(100vh-2rem)] w-full max-w-[400px] flex-col overflow-y-auto shadow-2xl lg:max-w-[720px] lg:flex-row"
						style={{
							backgroundColor: layout.backgroundColor || '#ffffff',
							color: textColor,
							borderRadius: layout.borderRadius || '12px',
							textAlign: layout.textAlign || 'center',
						}}
					>
						{allowClose && (
							<button
								type="button"
								onClick={close}
								aria-label="Fechar"
								className="absolute top-2 right-2 z-10 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/80 text-xl leading-none text-black"
							>
								×
							</button>
						)}

						{desktop && (
							<picture className="block shrink-0 lg:w-1/2">
								<source media="(min-width: 1024px)" srcSet={desktop} />
								<img
									src={mobile}
									alt={campaign.images?.alt ?? ''}
									className="h-auto max-h-[200px] w-full object-cover lg:h-full lg:max-h-none"
									decoding="async"
								/>
							</picture>
						)}

						<div className="flex flex-1 flex-col justify-center gap-3 p-6 lg:p-8">
							{content.title && (
								<h2 id={titleId} className="font-lato text-2xl font-extrabold">
									{content.title}
								</h2>
							)}
							{content.subtitle && <p className="font-lato text-base font-bold">{content.subtitle}</p>}
							{content.description && (
								<p id={descriptionId} className="font-lato text-sm opacity-90">
									{content.description}
								</p>
							)}

							{status === 'success' ? (
								<p role="status" className="font-lato py-4 text-base font-bold">
									{message}
								</p>
							) : (
								<form onSubmit={onSubmit} noValidate className="mt-2 flex flex-col gap-3">
									<label htmlFor={`${titleId}-name`} className="sr-only">
										Nome
									</label>
									<input
										ref={nameInputRef}
										id={`${titleId}-name`}
										type="text"
										name="name"
										autoComplete="name"
										required
										placeholder={content.namePlaceholder || 'Digite seu nome'}
										aria-invalid={status === 'error'}
										aria-describedby={message ? messageId : undefined}
										className="h-12 w-full rounded-md border border-gray-300 bg-white px-4 text-base text-black"
									/>
									<label htmlFor={`${titleId}-email`} className="sr-only">
										E-mail
									</label>
									<input
										ref={inputRef}
										id={`${titleId}-email`}
										type="email"
										name="email"
										autoComplete="email"
										inputMode="email"
										required
										placeholder={content.emailPlaceholder || 'Digite seu e-mail'}
										aria-invalid={status === 'error'}
										aria-describedby={message ? messageId : undefined}
										className="h-12 w-full rounded-md border border-gray-300 bg-white px-4 text-base text-black"
									/>
									{message && (
										<p id={messageId} role="alert" className="text-sm font-bold text-[#c00]">
											{message}
										</p>
									)}
									<button
										type="submit"
										disabled={status === 'loading'}
										aria-busy={status === 'loading'}
										className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-md font-bold uppercase disabled:cursor-wait disabled:opacity-70"
										style={{
											backgroundColor: layout.buttonColor || '#e30613',
											color: layout.buttonTextColor || '#ffffff',
										}}
									>
										{status === 'loading' && (
											<span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
										)}
										{content.ctaText || 'Quero acessar'}
									</button>
								</form>
							)}
						</div>
					</div>
				</div>
			)}

			{campaign?.block && !open && status !== 'success' && (
				<button
					type="button"
					onClick={() => setOpen(true)}
					className="fixed bottom-4 left-1/2 z-[1000] -translate-x-1/2 cursor-pointer rounded-full px-6 py-3 font-bold shadow-lg"
					style={{
						backgroundColor: layout.buttonColor || '#e30613',
						color: layout.buttonTextColor || '#ffffff',
					}}
				>
					{content.ctaText || 'Liberar conteúdo'}
				</button>
			)}
		</div>
	);
};
