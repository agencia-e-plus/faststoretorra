/**
 * Gate de "primeira interação": scripts de terceiros e autoplay só começam depois
 * que o usuário toca, rola, digita ou move o ponteiro (ou após o fallback de 60 s).
 * Mesmo padrão de Ri Happy / Fila — o Lighthouse nunca interage, então o load fica limpo,
 * e o usuário real recebe tudo no primeiro gesto.
 */
export const FIRST_INTERACTION_EVENTS = ['pointerdown', 'pointermove', 'touchstart', 'keydown', 'scroll', 'wheel'];
export const FIRST_INTERACTION_FALLBACK_MS = 60_000;
/** Flag global setada também pelo loader inline do GTM (roda antes da hidratação). */
export const FIRST_INTERACTION_FLAG = '__torraInteracted';

type Callback = () => void;

declare global {
	interface Window {
		__torraInteracted?: 1;
	}
}

let interacted = false;
let listening = false;
let fallbackId: number | undefined;
const pending = new Set<Callback>();

const runWhenIdle = (callback: Callback) => {
	if ('requestIdleCallback' in window) {
		const id = window.requestIdleCallback(callback, { timeout: 2_000 });
		return () => window.cancelIdleCallback(id);
	}

	// `globalThis`: depois do `in` o TS estreita `window` para `never` neste ramo.
	const id = globalThis.setTimeout(callback, 50);
	return () => globalThis.clearTimeout(id);
};

const stopListening = () => {
	FIRST_INTERACTION_EVENTS.forEach((event) => window.removeEventListener(event, markInteracted));
	window.clearTimeout(fallbackId);
	listening = false;
};

function markInteracted() {
	if (interacted) return;
	interacted = true;
	window[FIRST_INTERACTION_FLAG] = 1;
	stopListening();
	const callbacks = Array.from(pending);
	pending.clear();
	callbacks.forEach((callback) => callback());
}

const startListening = () => {
	if (listening) return;
	listening = true;
	FIRST_INTERACTION_EVENTS.forEach((event) =>
		window.addEventListener(event, markInteracted, { once: true, passive: true }),
	);
	fallbackId = window.setTimeout(markInteracted, FIRST_INTERACTION_FALLBACK_MS);
};

export const hasInteracted = () =>
	interacted || (typeof window !== 'undefined' && window[FIRST_INTERACTION_FLAG] === 1);

/**
 * Agenda `callback` para depois da primeira interação (+ `delayMs`, em idle).
 * Retorna uma função que cancela o agendamento.
 */
export const onFirstInteraction = (callback: Callback, { delayMs = 0 }: { delayMs?: number } = {}) => {
	if (typeof window === 'undefined') return () => {};

	let cancelScheduled: (() => void) | undefined;
	const schedule = () => {
		const timeoutId = window.setTimeout(() => {
			cancelScheduled = runWhenIdle(callback);
		}, delayMs);
		cancelScheduled = () => window.clearTimeout(timeoutId);
	};

	if (hasInteracted()) {
		interacted = true;
		schedule();
		return () => cancelScheduled?.();
	}

	pending.add(schedule);
	startListening();

	return () => {
		pending.delete(schedule);
		cancelScheduled?.();
	};
};
