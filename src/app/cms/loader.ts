import storeConfig from '../../../discovery.config.js';
import { getDecoCmsAdapter, type PageContent } from 'src/server/deco-cms-adapter';

const ACCOUNT_NAME = 'torrafaststore';
const STORE_ID = storeConfig.api.storeId;

export async function getCmsPage(
	contentType: string,
	slug: string,
	draftPointer?: string,
): Promise<PageContent | null> {
	return getDecoCmsAdapter().getEntryBySlug(contentType, slug, draftPointer);
}

export async function getCmsEntryById(entryId: string, draftPointer?: string): Promise<PageContent | null> {
	return getDecoCmsAdapter().getEntryById(entryId, draftPointer);
}

export async function getCmsTemplate(contentType: string, draftPointer?: string): Promise<PageContent | null> {
	const adapter = getDecoCmsAdapter();
	const entries = await adapter.listEntries(contentType, ACCOUNT_NAME, STORE_ID, draftPointer);
	const first = entries.entries[0];
	return first ? adapter.getEntryById(first.id, draftPointer) : null;
}

export async function getGlobalSections(draftPointer?: string): Promise<PageContent | null> {
	const adapter = getDecoCmsAdapter();
	const entries = await adapter.listEntries('globalSections', ACCOUNT_NAME, STORE_ID, draftPointer);
	const first = entries.entries[0];
	return first ? adapter.getEntryById(first.id, draftPointer) : null;
}
