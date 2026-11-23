const MOBILE_TAG = 'purchaseMobile';
const DESKTOP_TAG = 'purchaseDesk';

type MarketingData = Record<string, unknown> & { marketingTags?: string[] | null };

/** Celular ou tablet (inclui iPadOS, que se apresenta como "MacIntel"). */
export const isMobileOrTablet = (nav: Pick<Navigator, 'userAgent' | 'platform' | 'maxTouchPoints'> = navigator) =>
	/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobi|Tablet|Silk|Kindle/i.test(nav.userAgent) ||
	(nav.platform === 'MacIntel' && nav.maxTouchPoints > 1);

export const getDeviceMarketingTag = () => (isMobileOrTablet() ? MOBILE_TAG : DESKTOP_TAG);

/** Mantém as tags existentes (ex.: TrinioOrder) e troca apenas a tag de dispositivo. */
export const mergeDeviceTag = (tags: string[] | null | undefined, deviceTag: string) => [
	...(tags ?? []).filter((tag) => tag !== MOBILE_TAG && tag !== DESKTOP_TAG),
	deviceTag,
];

export type SessionMarketingData = Partial<
	Record<'utmSource' | 'utmMedium' | 'utmCampaign' | 'utmiCampaign' | 'utmiPage' | 'utmiPart', string | null>
>;

// Nomes do session (FastStore) -> nomes do orderForm (VTEX usa `utmipage`, minúsculo).
const SESSION_TO_ORDER_FORM_UTM = {
	utmSource: 'utmSource',
	utmMedium: 'utmMedium',
	utmCampaign: 'utmCampaign',
	utmiCampaign: 'utmiCampaign',
	utmiPage: 'utmipage',
	utmiPart: 'utmiPart',
} as const;

/**
 * UTMs da sessão que diferem das gravadas no orderForm. O core só copia as UTMs da sessão
 * para o orderForm quando os itens do carrinho mudam: quem montou a sacola numa visita e
 * voltou por uma campanha direto para o checkout fechava o pedido com as UTMs antigas (ou
 * nenhuma) na VTEX, enquanto o GA4 atribuía à campanha. Campos vazios da sessão são ignorados.
 */
export const getUtmChanges = (current: Record<string, unknown> | null | undefined, session?: SessionMarketingData | null) => {
	const changes: Record<string, string> = {};
	for (const [sessionKey, orderFormKey] of Object.entries(SESSION_TO_ORDER_FORM_UTM)) {
		const value = session?.[sessionKey as keyof SessionMarketingData];
		if (value && current?.[orderFormKey] !== value) changes[orderFormKey] = value;
	}
	return changes;
};

/**
 * Grava `purchaseMobile` / `purchaseDesk` em `marketingData.marketingTags` do orderForm,
 * para que o pedido criado no checkout carregue a origem do dispositivo, e sincroniza as
 * UTMs da sessão atual (ver `getUtmChanges`).
 * O attachment substitui o marketingData inteiro, então os campos atuais (UTMs, cupom) são reenviados.
 */
export const applyDeviceMarketingTag = async (orderFormId: string, sessionMarketingData?: SessionMarketingData | null) => {
	const base = `/api/checkout/pub/orderForm/${orderFormId}`;
	const current = await fetch(base, { credentials: 'include', headers: { Accept: 'application/json' } });
	if (!current.ok) throw new Error(`Failed to read orderForm (${current.status})`);

	const { marketingData } = (await current.json()) as { marketingData?: MarketingData | null };
	const deviceTag = getDeviceMarketingTag();
	const utmChanges = getUtmChanges(marketingData, sessionMarketingData);
	if (marketingData?.marketingTags?.includes(deviceTag) && Object.keys(utmChanges).length === 0) return;

	const { coupon: _coupon, ...rest } = marketingData ?? {};
	const response = await fetch(`${base}/attachments/marketingData`, {
		method: 'POST',
		credentials: 'include',
		headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
		body: JSON.stringify({
			...rest,
			...utmChanges,
			// coupon só vai no payload se existir, para não apagar um cupom aplicado
			...(marketingData?.coupon ? { coupon: marketingData.coupon } : {}),
			marketingTags: mergeDeviceTag(marketingData?.marketingTags, deviceTag),
		}),
	});
	if (!response.ok) throw new Error(`Failed to set marketingTags (${response.status})`);
};
