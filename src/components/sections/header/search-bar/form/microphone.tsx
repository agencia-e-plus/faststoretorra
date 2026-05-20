import { useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '../../../../ui/Button';
import { Icon } from '../../../../ui/Icon';

type SpeechRecognitionConstructor = new () => SpeechRecognition;

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
	if (typeof window === 'undefined') return null;
	const w = window as typeof window & {
		SpeechRecognition?: SpeechRecognitionConstructor;
		webkitSpeechRecognition?: SpeechRecognitionConstructor;
	};
	return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

function useSpeechRecognition(
	onSpeech: (text: string) => void,
	onError?: (event: SpeechRecognitionErrorEvent) => void,
) {
	const [isListening, setIsListening] = useState(false);
	const recognitionRef = useRef<SpeechRecognition | null>(null);
	const onSpeechRef = useRef(onSpeech);
	const onErrorRef = useRef(onError);
	onSpeechRef.current = onSpeech;
	onErrorRef.current = onError;

	const supported = typeof window !== 'undefined' && !!getSpeechRecognitionCtor();

	useEffect(() => {
		const Ctor = getSpeechRecognitionCtor();
		if (!Ctor) return;

		const recognition = new Ctor();
		recognition.continuous = false;
		recognition.interimResults = false;
		recognition.lang = 'pt-BR';

		recognition.onresult = (event: SpeechRecognitionEvent) => {
			const text = event.results[0]?.[0]?.transcript?.trim() ?? '';
			onSpeechRef.current(text);
		};

		recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
			setIsListening(false);
			onErrorRef.current?.(event);
		};

		recognition.onend = () => {
			setIsListening(false);
		};

		recognitionRef.current = recognition;
		return () => {
			recognition.abort();
			recognitionRef.current = null;
		};
	}, []);

	const start = useCallback(() => {
		const recognition = recognitionRef.current;
		if (!recognition) return;
		try {
			setIsListening(true);
			recognition.start();
		} catch {
			setIsListening(false);
		}
	}, []);

	return { isListening, start, supported };
}

export interface MicrophoneProps {
	setSearchTerm: (searchTerm: string) => void;
}

export const Microphone = ({ setSearchTerm }: MicrophoneProps) => {
	const speech = useSpeechRecognition((text) => {
		if (text) setSearchTerm(text);
	});

	const iconClassName = [
		'microphone-icon text-neutral-2',
		speech.isListening ? 'microphone-icon-active' : '',
		!speech.supported ? 'pointer-events-none opacity-0' : '',
	]
		.filter(Boolean)
		.join(' ');

	return (
		<Button
			type="button"
			aria-pressed={speech.isListening}
			disabled={!speech.supported}
			onClick={speech.start}
			className="relative mr-[11px] ml-4 hidden h-6 w-6 cursor-pointer place-items-center group-focus-within:grid"
		>
			<Icon id="Microphone" width={14} height={19} strokeWidth={0.01} className={iconClassName} />
			<span className="sr-only">Procurar por voz</span>
		</Button>
	);
};
