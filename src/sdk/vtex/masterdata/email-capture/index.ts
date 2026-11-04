import { VtexMasterDataHttpClient } from '../../../../http-clients/vtex/masterdata';
import { mdWhereEquals } from '../utils';

import type { EmailCaptureDeviceDocument } from './types';

export type { EmailCaptureDeviceDocument } from './types';

/**
 * Entidade "EC" do Master Data v2. Precisa existir no VTEX Admin (Master Data →
 * Esquemas) com os campos `fingerprint` (v-indexed), `campaignId` (v-indexed) e
 * `capturedAt`, antes desta feature funcionar em produção.
 */
const EMAIL_CAPTURE_ENTITY = 'EC';

/** Mais recente primeiro: a recorrência é decidida a partir do `capturedAt`. */
export async function findEmailCaptureDevice(
	fingerprint: string,
	campaignId: string,
): Promise<EmailCaptureDeviceDocument | null> {
	if (!fingerprint || !campaignId) return null;

	const masterData = new VtexMasterDataHttpClient();
	const where = [mdWhereEquals('fingerprint', fingerprint), mdWhereEquals('campaignId', campaignId)].join(' AND ');
	const params = new URLSearchParams({
		_fields: 'fingerprint,campaignId,capturedAt',
		_where: where,
		_sort: 'capturedAt DESC',
	});

	const docs = await masterData.fetch<EmailCaptureDeviceDocument[]>(
		EMAIL_CAPTURE_ENTITY,
		`/search?${params.toString()}`,
		{ restRange: { from: 0, to: 0 } },
	);

	return docs?.[0] ?? null;
}

export async function registerEmailCaptureDevice(
	fingerprint: string,
	campaignId: string,
	capturedAt: string,
): Promise<void> {
	if (!fingerprint || !campaignId) return;

	const masterData = new VtexMasterDataHttpClient();
	await masterData.fetch(EMAIL_CAPTURE_ENTITY, '/documents', {
		method: 'POST',
		data: { fingerprint, campaignId, capturedAt },
	});
}
