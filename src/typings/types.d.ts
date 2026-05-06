// Utility Types
declare global {
	type ItemType<T> = T extends Array<infer U> ? U : never;
}
declare global {
	/**
	 * Widgets suportados pelo CMS do Fast Store (VTEX).
	 * Não usar outros valores em `ui:widget` — o admin só reconhece estes.
	 */
	type FastStoreCmsWidget = 'checkboxes' | 'image-uploader' | 'date-time' | 'draftjs-rich-text' | 'media-gallery';

	interface BooleanType {
		type: 'boolean';
		default?: boolean;
		title?: string;
		description?: string;
		widget?: {
			'ui:widget': 'checkboxes';
		};
	}

	interface NumberType {
		type: 'number';
		default?: number;
		title?: string;
		description?: string;
	}

	interface StringType {
		type: 'string';
		default?: string;
		title?: string;
		id?: string;
		label?: string;
		description?: string;
		enum?: string[] | readonly string[];
		enumNames?: string[];
		widget?: {
			'ui:widget': FastStoreCmsWidget;
		};
	}

	interface ArrayType<T> {
		type: 'array';
		title?: string;
		description?: string;
		items:
			| SchemaObject<TypeOfArrayItem<T>>
			| {
					anyOf: Array<SchemaObject>;
			  };
		default?: T;
	}

	type ObjectType<T> = {
		type?: 'object';
		title?: string;
		description?: string;
		required?: (keyof T)[];
		properties?: Properties<T>;
		default?: T;
		anyOf?: Array<SchemaObject>;
	};

	type Properties<T> = { [K in keyof T]: SchemaObject<T[K]> };

	type TypeOfArrayItem<T> = T extends Array<infer U> ? U : never;

	// Define o schema baseado no tipo recebido
	type SchemaObject<T = unknown> = T extends boolean
		? BooleanType
		: T extends number
			? NumberType
			: T extends string
				? StringType
				: T extends unknown[]
					? ArrayType<Partial<T>>
					: ObjectType<Partial<T>>;
}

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

/** Garante que este arquivo seja tratado como módulo, para que `declare global` amplie o escopo global (ex.: `SchemaObject`). Sem isso, um `.d.ts` só com `declare global` não expõe esses tipos aos demais arquivos. */
export {};
