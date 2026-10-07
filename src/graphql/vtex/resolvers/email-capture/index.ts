import { LEAD_INTEGRATIONS, type IntegrationConfig } from '../../../../sdk/email-capture/integrations';
import { isValidEmail, type EmailCaptureDestination, type LeadUtms } from '../../../../sdk/email-capture/rules';

interface EmailLeadInput {
	email: string;
	campaignId: string;
	destination: string;
	config?: IntegrationConfig | null;
	pagePath: string;
	pageTitle?: string | null;
	url: string;
	referrer?: string | null;
	utms?: string | null;
}

const clip = (value: string | null | undefined, max = 500) => (value ?? '').slice(0, max);

function parseUtms(raw: string | null | undefined): LeadUtms {
	try {
		const parsed = JSON.parse(raw ?? '{}') as Record<string, unknown>;
		const utms: LeadUtms = {};
		for (const [key, value] of Object.entries(parsed)) {
			if (/^utm_[a-z0-9_]{1,40}$/i.test(key) && typeof value === 'string')
				utms[key.toLowerCase()] = clip(value, 200);
		}
		return utms;
	} catch {
		return {};
	}
}

export const emailCaptureResolver = {
	Mutation: {
		captureEmailLead: async (_: unknown, { input }: { input: EmailLeadInput }) => {
			const email = input.email.trim().toLowerCase();
			if (!isValidEmail(email)) return { success: false, error: 'invalid_email' };

			const integration = LEAD_INTEGRATIONS[input.destination as EmailCaptureDestination];
			if (!integration) return { success: false, error: 'unknown_destination' };

			try {
				await integration.send(
					{
						email,
						campaignId: clip(input.campaignId, 100),
						capturedAt: new Date().toISOString(),
						pagePath: clip(input.pagePath),
						pageTitle: clip(input.pageTitle),
						url: clip(input.url, 2000),
						referrer: clip(input.referrer, 2000),
						utms: parseUtms(input.utms),
					},
					input.config ?? {},
				);
				return { success: true, error: null };
			} catch (error) {
				console.error('[bff] captureEmailLead failed:', error instanceof Error ? error.message : error);
				return { success: false, error: 'integration_failed' };
			}
		},
	},
};
