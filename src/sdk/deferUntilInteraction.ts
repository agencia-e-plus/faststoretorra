/**
 * Scripts de terceiros (chatbot, pixels, widgets) eram a maior parte do bootup de JS da home:
 * com atrasos fixos de 3–3,5 s eles ainda rodavam dentro da janela de carregamento. Aqui eles
 * esperam a 1ª interação do usuário ou, sem interação, um atraso maior.
 */
export const THIRD_PARTY_FALLBACK_DELAY_MS = 8000;

// `scroll` fica fora da captura: carrosséis com autoplay disparam scroll nos próprios elementos.
// Sem captura, só o scroll da página chega à window.
const INTERACTION_EVENTS = ['pointerdown', 'keydown', 'touchstart', 'mousemove'] as const;

/** Executa `callback` uma vez, na 1ª interação ou após `fallbackMs`. Retorna a função de cancelamento. */
export function deferUntilInteraction(callback: () => void, fallbackMs = THIRD_PARTY_FALLBACK_DELAY_MS) {
	let done = false;

	const cleanup = () => {
		window.clearTimeout(timeoutId);
		INTERACTION_EVENTS.forEach((event) => window.removeEventListener(event, run, true));
		window.removeEventListener('scroll', run);
	};

	const run = () => {
		if (done) return;
		done = true;
		cleanup();
		callback();
	};

	const timeoutId = window.setTimeout(run, fallbackMs);
	INTERACTION_EVENTS.forEach((event) => window.addEventListener(event, run, { capture: true, passive: true }));
	window.addEventListener('scroll', run, { passive: true });

	return () => {
		done = true;
		cleanup();
	};
}
