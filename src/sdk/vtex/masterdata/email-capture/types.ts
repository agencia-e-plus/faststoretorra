/** Registro no Master Data: um documento = uma conversão de um device numa captação. */
export type EmailCaptureDeviceDocument = {
	id?: string;
	fingerprint: string;
	campaignId: string;
	capturedAt: string;
};
