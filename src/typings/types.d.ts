// Google Analytics
declare global {
	export interface GAEvent {
		/**
		 * @title Tipo de evendo
		 * @description Selecionar "both" para disparar os dois eventos
		 * @default both
		 */
		eventType?: 'click' | 'view' | 'both' | 'none';

		/**
		 * @title promotion-id
		 * @description ID da promoção
		 */
		promotionID?: string;

		/**
		 * @title promotion-name
		 * @description Nome da promoção
		 */
		promotionName?: string;

		/**
		 * @title location-id
		 * @description ID da localização
		 */
		locationID?: string;

		/**
		 * @title creative-name
		 * @description Nome do criativo
		 */
		creativeName?: string;

		/**
		 * @title creative-slot
		 * @description Slot do criativo
		 */
		creativeSlot?: string;
	}

	export interface GAEventAttributes {
		'data-ga-event-type': GAEvent['eventType'];
		'data-ga-promotion-id': GAEvent['promotionID'];
		'data-ga-promotion-name': GAEvent['promotionName'];
		'data-ga-location-id': GAEvent['locationID'];
		'data-ga-creative-name': GAEvent['creativeName'];
		'data-ga-creative-slot': GAEvent['creativeSlot'];
	}
}

/** Web Speech API (não presente em todas as versões do lib.dom) */
declare global {
	interface SpeechRecognition extends EventTarget {
		continuous: boolean;
		interimResults: boolean;
		lang: string;
		start(): void;
		abort(): void;
		onresult: ((this: SpeechRecognition, ev: SpeechRecognitionEvent) => void) | null;
		onerror: ((this: SpeechRecognition, ev: SpeechRecognitionErrorEvent) => void) | null;
		onend: ((this: SpeechRecognition, ev: Event) => void) | null;
	}

	interface SpeechRecognitionEvent extends Event {
		readonly resultIndex: number;
		readonly results: SpeechRecognitionResultList;
	}

	interface SpeechRecognitionErrorEvent extends Event {
		readonly error: string;
		readonly message: string;
	}

	interface Window {
		SpeechRecognition?: { new (): SpeechRecognition };
		webkitSpeechRecognition?: { new (): SpeechRecognition };
	}
}

/** Garante que este arquivo seja tratado como módulo, para que `declare global` amplie o escopo global (ex.: `GAEvent`). Sem isso, um `.d.ts` só com `declare global` não expõe esses tipos aos demais arquivos. */
export {};
