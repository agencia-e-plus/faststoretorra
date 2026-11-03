import { LEAD_INTEGRATIONS, type IntegrationConfig } from '../../../../sdk/email-capture/integrations';
import { isValidEmail, type EmailCaptureDestination, type LeadUtms } from '../../../../sdk/email-capture/rules';
import {
	findEmailCaptureDevice,
	registerEmailCaptureDevice,
} from '../../../../sdk/vtex/masterdata/email-capture';
import { resolveOrFallback } from '../resolveOrFallback';

interface EmailLeadInput {
	email: string;
	name: string;
	campaignId: string;
	destination: string;
	config?: IntegrationConfig | null;
	pagePath: string;
	pageTitle?: string | null;
	url: string;
	referrer?: string | null;
	utms?: string | null;
	fingerprint?: string | null;
}

const clip = (value: string | null | undefined, max = 500) => (value ?? '').slice(0, max);

/** Mesmo formato do fingerprint client-side: hex ou `fnv<n>`. */
const FINGERPRINT_PATTERN = /^[a-z0-9]{8,64}$/i;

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
	Query: {
		// Se o Master Data estiver indisponível, degrada para "não capturado" — o pior
		// caso é mostrar o modal de novo, nunca travar a página.
		emailCaptureDeviceStatus: async (_: unknown, { fingerprint, campaignId }: { fingerprint: string; campaignId: string }) => {
			return resolveOrFallback('emailCaptureDeviceStatus', { captured: false, capturedAt: null }, async () => {
				if (!FINGERPRINT_PATTERN.test(fingerprint) || !campaignId) return { captured: false, capturedAt: null };

				const doc = await findEmailCaptureDevice(fingerprint, clip(campaignId, 100));
				return { captured: Boolean(doc), capturedAt: doc?.capturedAt ?? null };
			});
		},
	},
	Mutation: {
		captureEmailLead: async (_: unknown, { input }: { input: EmailLeadInput }) => {
			const email = input.email.trim().toLowerCase();
			if (!isValidEmail(email)) return { success: false, error: 'invalid_email' };

			const name = clip(input.name, 200).trim();
			if (!name) return { success: false, error: 'invalid_name' };

			const integration = LEAD_INTEGRATIONS[input.destination as EmailCaptureDestination];
			if (!integration) return { success: false, error: 'unknown_destination' };

			const campaignId = clip(input.campaignId, 100);
			const capturedAt = new Date().toISOString();

			try {
				await integration.send(
					{
						email,
						name,
						campaignId,
						capturedAt,
						pagePath: clip(input.pagePath),
						pageTitle: clip(input.pageTitle),
						url: clip(input.url, 2000),
						referrer: clip(input.referrer, 2000),
						utms: parseUtms(input.utms),
					},
					input.config ?? {},
				);
			} catch (error) {
				console.error('[bff] captureEmailLead failed:', error instanceof Error ? error.message : error);
				return { success: false, error: 'integration_failed' };
			}

			// Melhor esforço: o lead já foi confirmado acima. Se o registro do device
			// falhar, não desfaz o sucesso — só não protege contra um cache clear futuro.
			if (input.fingerprint && FINGERPRINT_PATTERN.test(input.fingerprint)) {
				try {
					await registerEmailCaptureDevice(input.fingerprint, campaignId, capturedAt);
				} catch (error) {
					console.error(
						'[bff] registerEmailCaptureDevice failed:',
						error instanceof Error ? error.message : error,
					);
				}
			}

			return { success: true, error: null };
		},
	},
};
