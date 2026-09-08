import { queueAnalyticsEvent } from '../../../sdk/analytics';

export function sendGtmEvent(event: string, parameters: Record<string, unknown> = {}): void {
	if (typeof window === 'undefined') return;
	queueAnalyticsEvent({ name: event, isEcommerceEvent: false, params: parameters });
}
