/**
 * Teste A/B do layout da PDP (v1 × v2), decidido no navegador.
 *
 * A PDP é estática (ISR) e o resolver do CMS não enxerga cookies/headers da
 * requisição, então um `website/matchers/random.ts` no CMS sortearia uma vez
 * por build — não por usuário. Aqui o sorteio é por visitante e fica gravado
 * em cookie para ele ver sempre a mesma versão.
 *
 * Prioridade:
 * 1. `?pdp_layout=v1|v2` na URL → grava `pdp_layout_force` (sessão). `?pdp_layout=auto` remove.
 * 2. Cookie `pdp_layout_force` (também dá para setar pelo console).
 * 3. Teste ativo (`trafficPct` > 0) → cookie `pdp_layout_ab` (`v2:20`); sorteia se não houver
 *    ou se o % mudou no CMS.
 * 4. `layoutVersion` configurado no CMS.
 */

export type PdpLayoutVersion = 'v1' | 'v2';
export type PdpLayoutSource = 'forced' | 'ab_test' | 'default';

export const PDP_LAYOUT_PARAM = 'pdp_layout';
export const PDP_LAYOUT_FORCE_COOKIE = 'pdp_layout_force';
export const PDP_LAYOUT_AB_COOKIE = 'pdp_layout_ab';

const AB_COOKIE_MAX_AGE = 60 * 60 * 24 * 30;

const isVersion = (value: unknown): value is PdpLayoutVersion => value === 'v1' || value === 'v2';

export const normalizeTrafficPct = (trafficPct: number | undefined): number => {
	if (typeof trafficPct !== 'number' || !Number.isFinite(trafficPct) || trafficPct <= 0) return 0;
	return Math.min(100, Math.round(trafficPct));
};

export const readCookie = (cookieHeader: string, name: string): string | undefined => {
	for (const part of cookieHeader.split(';')) {
		const [key, ...rest] = part.trim().split('=');
		if (key === name) return decodeURIComponent(rest.join('='));
	}
	return undefined;
};

/** `v2:20` → `{ version: 'v2', pct: 20 }`. */
export const parseAbCookie = (raw: string | undefined): { version: PdpLayoutVersion; pct: number } | null => {
	if (!raw) return null;
	const [version, pct] = raw.split(':');
	const parsedPct = Number(pct);
	if (!isVersion(version) || !Number.isFinite(parsedPct)) return null;
	return { version, pct: parsedPct };
};

export interface ResolvePdpLayoutInput {
	defaultVersion: PdpLayoutVersion;
	trafficPct: number;
	queryValue: string | null;
	cookieHeader: string;
	random: () => number;
}

export interface ResolvePdpLayoutResult {
	version: PdpLayoutVersion;
	source: PdpLayoutSource;
	/** Cookies a gravar: `null` = apagar. */
	cookies: Partial<Record<typeof PDP_LAYOUT_FORCE_COOKIE | typeof PDP_LAYOUT_AB_COOKIE, string | null>>;
}

export const resolvePdpLayout = ({
	defaultVersion,
	trafficPct,
	queryValue,
	cookieHeader,
	random,
}: ResolvePdpLayoutInput): ResolvePdpLayoutResult => {
	const cookies: ResolvePdpLayoutResult['cookies'] = {};

	if (isVersion(queryValue)) {
		cookies[PDP_LAYOUT_FORCE_COOKIE] = queryValue;
		return { version: queryValue, source: 'forced', cookies };
	}

	const clearForce = queryValue === 'auto';
	if (clearForce) cookies[PDP_LAYOUT_FORCE_COOKIE] = null;

	const forced = clearForce ? undefined : readCookie(cookieHeader, PDP_LAYOUT_FORCE_COOKIE);
	if (isVersion(forced)) return { version: forced, source: 'forced', cookies };

	const pct = normalizeTrafficPct(trafficPct);
	if (pct === 0) return { version: defaultVersion, source: 'default', cookies };

	const stored = parseAbCookie(readCookie(cookieHeader, PDP_LAYOUT_AB_COOKIE));
	if (stored && stored.pct === pct) return { version: stored.version, source: 'ab_test', cookies };

	const version: PdpLayoutVersion = random() * 100 < pct ? 'v2' : 'v1';
	cookies[PDP_LAYOUT_AB_COOKIE] = `${version}:${pct}`;
	return { version, source: 'ab_test', cookies };
};

export const writePdpLayoutCookies = (cookies: ResolvePdpLayoutResult['cookies']) => {
	for (const [name, value] of Object.entries(cookies)) {
		if (value === null) {
			document.cookie = `${name}=; path=/; max-age=0; SameSite=Lax`;
		} else if (value !== undefined) {
			// Força = cookie de sessão; sorteio = 30 dias.
			const maxAge = name === PDP_LAYOUT_AB_COOKIE ? `; max-age=${AB_COOKIE_MAX_AGE}` : '';
			document.cookie = `${name}=${encodeURIComponent(value)}; path=/${maxAge}; SameSite=Lax`;
		}
	}
};
