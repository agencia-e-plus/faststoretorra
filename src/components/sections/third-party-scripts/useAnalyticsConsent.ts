import { useEffect, useState } from 'react';

type ConsentDetail = {
	analytics?: boolean | 'granted' | 'denied';
	analyticsStorage?: 'granted' | 'denied' | 'pending';
	analytics_storage?: 'granted' | 'denied' | 'pending';
	marketing?: boolean | 'granted' | 'denied';
	marketingStorage?: 'granted' | 'denied' | 'pending';
	marketing_storage?: 'granted' | 'denied' | 'pending';
	categories?: { analytics?: boolean; marketing?: boolean };
};

export type ConsentSnapshot = {
	analytics: boolean;
	marketing: boolean;
};

const CONSENT_EVENT = 'torra:consent-change';
let snapshot: ConsentSnapshot = { analytics: false, marketing: false };
let listening = false;
const subscribers = new Set<(next: ConsentSnapshot) => void>();

const readConsent = (detail: unknown): ConsentSnapshot => {
	if (!detail || typeof detail !== 'object') return { analytics: false, marketing: false };

	const consent = detail as ConsentDetail;
	return {
		analytics:
			consent.analytics === true ||
			consent.analytics === 'granted' ||
			consent.analyticsStorage === 'granted' ||
			consent.analytics_storage === 'granted' ||
			consent.categories?.analytics === true,
		marketing:
			consent.marketing === true ||
			consent.marketing === 'granted' ||
			consent.marketingStorage === 'granted' ||
			consent.marketing_storage === 'granted' ||
			consent.categories?.marketing === true,
	};
};

const onConsentChange = (event: Event) => {
	const next = readConsent((event as CustomEvent<unknown>).detail);
	snapshot = next;
	subscribers.forEach((subscriber) => subscriber(next));
};

function ensureConsentListener(): void {
	if (listening || typeof window === 'undefined') return;
	window.addEventListener(CONSENT_EVENT, onConsentChange);
	listening = true;
}

export function getConsentSnapshot(): ConsentSnapshot {
	return snapshot;
}

export function getAnalyticsConsent(): boolean {
	return snapshot.analytics;
}

export function getMarketingConsent(): boolean {
	return snapshot.marketing;
}

export function subscribeToConsent(subscriber: (next: ConsentSnapshot) => void): () => void {
	ensureConsentListener();
	subscribers.add(subscriber);
	return () => subscribers.delete(subscriber);
}

export function resetConsentForTests(): void {
	snapshot = { analytics: false, marketing: false };
	subscribers.clear();
	if (listening && typeof window !== 'undefined') window.removeEventListener(CONSENT_EVENT, onConsentChange);
	listening = false;
}

export function useAnalyticsConsent(): boolean {
	const [granted, setGranted] = useState(() => getAnalyticsConsent());

	useEffect(() => {
		return subscribeToConsent((next) => setGranted(next.analytics));
	}, []);

	return granted;
}
