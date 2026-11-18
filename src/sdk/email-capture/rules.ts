/**
 * Captação de e-mail com bloqueio de conteúdo — regras compartilhadas entre o
 * script inline (anti-flash), o componente React e o resolver BFF.
 */

export type EmailCaptureRecurrence = 'always' | '1d' | '7d' | '30d' | 'never';
export type EmailCaptureDestination = 'googleSheets' | 'salesforce' | 'salesforceMarketingCloud';

export interface EmailCaptureLockRule {
	id: string;
	paths: string[];
	block: boolean;
	blur: boolean;
	recurrence: EmailCaptureRecurrence;
}

export const EMAIL_CAPTURE_STORAGE_PREFIX = 'torra:email-capture:';
/** Atributo no <html> que aplica o bloqueio do conteúdo via CSS (`hide` | `blur`). */
export const EMAIL_CAPTURE_LOCK_ATTR = 'data-email-capture-lock';

const DAY_MS = 24 * 60 * 60 * 1000;

export const RECURRENCE_MS: Record<EmailCaptureRecurrence, number> = {
	always: 0,
	'1d': DAY_MS,
	'7d': 7 * DAY_MS,
	'30d': 30 * DAY_MS,
	never: -1,
};

export function normalizePath(raw: string): string {
	let path = raw.trim().split(/[?#]/)[0].toLowerCase();
	if (/^https?:\/\//.test(path)) {
		try {
			path = new URL(path).pathname.toLowerCase();
		} catch {
			return '';
		}
	}
	if (!path) return '';
	if (!path.startsWith('/')) path = `/${path}`;
	if (path.length > 1 && path.endsWith('/') && !path.endsWith('*/')) path = path.replace(/\/+$/, '');
	return path;
}

/** Exato (`/colecao-exclusiva`) ou prefixo com `*` no fim (`/colecao-exclusiva*`). */
export function matchesPath(pathname: string, patterns: string[]): boolean {
	const path = normalizePath(pathname);
	if (!path) return false;
	return patterns.some((pattern) => {
		if (!pattern) return false;
		if (pattern.endsWith('*')) return path.startsWith(pattern.slice(0, -1));
		return path === pattern;
	});
}

/** `true` quando o usuário já converteu e ainda está dentro da janela de recorrência. */
export function isCaptureStillValid(capturedAt: number | null, recurrence: EmailCaptureRecurrence, now = Date.now()) {
	if (!capturedAt) return false;
	const ms = RECURRENCE_MS[recurrence] ?? 0;
	if (ms === -1) return true;
	if (ms === 0) return false;
	return now - capturedAt < ms;
}

export function readCapturedAt(id: string): number | null {
	try {
		const value = Number(window.localStorage.getItem(EMAIL_CAPTURE_STORAGE_PREFIX + id));
		return Number.isFinite(value) && value > 0 ? value : null;
	} catch {
		return null;
	}
}

export function saveCapturedAt(id: string) {
	try {
		window.localStorage.setItem(EMAIL_CAPTURE_STORAGE_PREFIX + id, String(Date.now()));
	} catch {
		/* storage indisponível (modo privado / quota) */
	}
}

export const isValidEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());

/**
 * Script inline executado no parse do HTML (antes do primeiro paint do conteúdo).
 * Marca o <html> com o modo de bloqueio para que o conteúdo protegido nunca
 * apareça antes do modal. Mesma lógica de `matchesPath` / `isCaptureStillValid`.
 */
export function emailCaptureBootstrapScript(rules: EmailCaptureLockRule[]): string {
	const json = JSON.stringify(rules.filter((rule) => rule.block)).replace(/</g, '\\u003c');
	return `(function(r,a,k,R){try{var p=location.pathname.split(/[?#]/)[0].toLowerCase();if(p.length>1)p=p.replace(/\\/+$/,'');for(var i=0;i<r.length;i++){var x=r[i],m=false;for(var j=0;j<x.paths.length;j++){var t=x.paths[j];if(t.slice(-1)==='*'?p.indexOf(t.slice(0,-1))===0:p===t){m=true;break}}if(!m)continue;var c=Number(localStorage.getItem(k+x.id))||0,d=R[x.recurrence]||0;if(c&&(d===-1||(d>0&&Date.now()-c<d)))continue;document.documentElement.setAttribute(a,x.blur?'blur':'hide');return}}catch(e){}})(${json},'${EMAIL_CAPTURE_LOCK_ATTR}','${EMAIL_CAPTURE_STORAGE_PREFIX}',${JSON.stringify(RECURRENCE_MS)});`;
}

/**
 * Conteúdo protegido = seções da página renderizadas entre o Header e o Footer
 * (`data-global-chrome`) no `#__next`. As seções da página ficam dentro do `<main>`
 * (patch `002+main-landmark`); o próprio `<main>` não é bloqueado, só seus filhos, para que
 * esta seção continue visível. Header, Footer, scripts e esta seção nunca entram no seletor.
 */
const chrome = (name: string) => `:is([data-global-chrome=${name}],:has(>[data-global-chrome=${name}]))`;
export const EMAIL_CAPTURE_PROTECTED_SELECTOR = `:is(#__next>${chrome('header')}~*:has(~${chrome('footer')}):not(main),#__next>main>*):not(script,noscript,style,[data-email-capture])`;

/**
 * CSS do bloqueio: só o conteúdo da página é afetado — Header e Footer continuam
 * navegáveis. `hide` remove o conteúdo do fluxo (não pode ser rolado/consumido) e
 * reserva a área do modal; `blur` mostra desfocado, sem interação.
 */
const P = EMAIL_CAPTURE_PROTECTED_SELECTOR;
const L = (mode?: string) => `html[${EMAIL_CAPTURE_LOCK_ATTR}${mode ? `=${mode}` : ''}]`;
export const EMAIL_CAPTURE_LOCK_CSS = `${L()} ${P},${L()} ${P} *{pointer-events:none!important;user-select:none!important}${L('hide')} ${P}{display:none!important}${L('hide')} #__next>${chrome('footer')}{margin-top:min(85vh,680px)}${L('blur')} ${P}{filter:blur(10px);opacity:.7}`;

export interface LeadUtms {
	[key: string]: string;
}

const UTM_SESSION_KEY = 'torra:email-capture:utms';

/** UTMs da URL atual; se ausentes, as da entrada da sessão (persistidas aqui). */
export function collectUtms(): LeadUtms {
	const utms: LeadUtms = {};
	try {
		new URLSearchParams(window.location.search).forEach((value, key) => {
			if (/^utm_/i.test(key) && value) utms[key.toLowerCase()] = value.slice(0, 200);
		});
		if (Object.keys(utms).length) {
			window.sessionStorage.setItem(UTM_SESSION_KEY, JSON.stringify(utms));
			return utms;
		}
		return JSON.parse(window.sessionStorage.getItem(UTM_SESSION_KEY) ?? '{}') as LeadUtms;
	} catch {
		return utms;
	}
}
