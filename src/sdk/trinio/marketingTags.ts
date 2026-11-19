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

/**
 * Grava `purchaseMobile` / `purchaseDesk` em `marketingData.marketingTags` do orderForm,
 * para que o pedido criado no checkout carregue a origem do dispositivo.
 * O attachment substitui o marketingData inteiro, então os campos atuais (UTMs, cupom) são reenviados.
 */
export const applyDeviceMarketingTag = async (orderFormId: string) => {
	const base = `/api/checkout/pub/orderForm/${orderFormId}`;
	const current = await fetch(base, { credentials: 'include', headers: { Accept: 'application/json' } });
	if (!current.ok) throw new Error(`Failed to read orderForm (${current.status})`);

	const { marketingData } = (await current.json()) as { marketingData?: MarketingData | null };
	const deviceTag = getDeviceMarketingTag();
	if (marketingData?.marketingTags?.includes(deviceTag)) return;

	const { coupon: _coupon, ...rest } = marketingData ?? {};
	const response = await fetch(`${base}/attachments/marketingData`, {
		method: 'POST',
		credentials: 'include',
		headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
		body: JSON.stringify({
			...rest,
			// coupon só vai no payload se existir, para não apagar um cupom aplicado
			...(marketingData?.coupon ? { coupon: marketingData.coupon } : {}),
			marketingTags: mergeDeviceTag(marketingData?.marketingTags, deviceTag),
		}),
	});
	if (!response.ok) throw new Error(`Failed to set marketingTags (${response.status})`);
};
