import { useEffect, useState } from 'react';

const ENGAGEMENT_EVENTS = [
	'pointerdown',
	'pointermove',
	'mousemove',
	'keydown',
	'touchstart',
	'scroll',
	'wheel',
] as const;
const FALLBACK_DELAY_MS = 60_000;

let engagementStarted = false;
let engagementReached = false;
let engagementTimer: number | undefined;
const subscribers = new Set<(value: boolean) => void>();

const settleEngagement = () => {
	if (engagementReached) return;
	engagementReached = true;
	ENGAGEMENT_EVENTS.forEach((eventName) => window.removeEventListener(eventName, settleEngagement));
	if (engagementTimer !== undefined) window.clearTimeout(engagementTimer);
	subscribers.forEach((subscriber) => subscriber(true));
};

const startEngagementGate = () => {
	if (engagementStarted || typeof window === 'undefined') return;
	engagementStarted = true;
	if (engagementReached) return;
	ENGAGEMENT_EVENTS.forEach((eventName) => window.addEventListener(eventName, settleEngagement, { passive: true }));
	engagementTimer = window.setTimeout(settleEngagement, FALLBACK_DELAY_MS);
};

export function useEngagementGate(): boolean {
	const [engaged, setEngaged] = useState(engagementReached);

	useEffect(() => {
		subscribers.add(setEngaged);
		startEngagementGate();
		if (engagementReached) setEngaged(true);
		return () => {
			subscribers.delete(setEngaged);
		};
	}, []);

	return engaged;
}
