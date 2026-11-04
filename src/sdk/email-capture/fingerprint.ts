/**
 * Identificador de device (client-only) usado para lembrar que aquele navegador já
 * converteu numa captação, mesmo que o usuário limpe o cache/localStorage/cookies.
 *
 * Não depende de nenhum storage do navegador: é derivado de características
 * relativamente estáveis do device (telas, fontes, hardware, canvas) e sempre
 * recalcula para o mesmo valor no mesmo navegador/device. O resultado é enviado ao
 * BFF, que guarda a associação fingerprint → captação no Master Data (servidor),
 * fora do alcance de "limpar dados do site".
 *
 * É uma heurística (não é um ID perfeito — modo anônimo, navegadores diferentes ou
 * hardware muito genérico podem gerar colisões ou variações), mas não exige nenhum
 * dado pessoal e é suficiente para não repetir o modal à toa após um cache clear.
 */

let cached: Promise<string> | null = null;

function canvasSignal(): string {
	try {
		const canvas = document.createElement('canvas');
		canvas.width = 220;
		canvas.height = 30;
		const ctx = canvas.getContext('2d');
		if (!ctx) return '';
		ctx.textBaseline = 'alphabetic';
		ctx.fillStyle = '#f60';
		ctx.fillRect(0, 0, 220, 30);
		ctx.fillStyle = '#069';
		ctx.font = '16px "Arial"';
		ctx.fillText('torra-ec-fp', 2, 18);
		return canvas.toDataURL();
	} catch {
		return '';
	}
}

function webglSignal(): string {
	try {
		const canvas = document.createElement('canvas');
		const gl = (canvas.getContext('webgl') ?? canvas.getContext('experimental-webgl')) as WebGLRenderingContext | null;
		if (!gl) return '';
		const info = gl.getExtension('WEBGL_debug_renderer_info');
		if (!info) return '';
		return `${gl.getParameter(info.UNMASKED_VENDOR_WEBGL)}~${gl.getParameter(info.UNMASKED_RENDERER_WEBGL)}`;
	} catch {
		return '';
	}
}

function rawSignals(): string {
	const nav = window.navigator;
	const screenInfo = window.screen;
	return [
		nav.userAgent,
		nav.language,
		(nav as Navigator & { platform?: string }).platform ?? '',
		String(nav.hardwareConcurrency ?? ''),
		String((nav as Navigator & { deviceMemory?: number }).deviceMemory ?? ''),
		String(screenInfo.width),
		String(screenInfo.height),
		String(screenInfo.colorDepth),
		String(-new Date().getTimezoneOffset()),
		webglSignal(),
		canvasSignal(),
	].join('||');
}

async function sha256Hex(input: string): Promise<string> {
	if (window.crypto?.subtle) {
		try {
			const bytes = new TextEncoder().encode(input);
			const digest = await window.crypto.subtle.digest('SHA-256', bytes);
			return Array.from(new Uint8Array(digest))
				.map((byte) => byte.toString(16).padStart(2, '0'))
				.join('');
		} catch {
			/* contexto inseguro (http) ou API indisponível — cai no hash simples abaixo */
		}
	}
	// Fallback (sem crypto.subtle): hash simples o suficiente pra agrupar o mesmo device.
	let hash = 0;
	for (let i = 0; i < input.length; i++) {
		hash = (hash << 5) - hash + input.charCodeAt(i);
		hash |= 0;
	}
	return `fnv${Math.abs(hash)}`;
}

/** Memoizado por sessão de página: é determinístico, então recomputar sempre dá o mesmo valor. */
export function getDeviceFingerprint(): Promise<string> {
	if (typeof window === 'undefined') return Promise.resolve('');
	if (!cached) cached = sha256Hex(rawSignals());
	return cached;
}
