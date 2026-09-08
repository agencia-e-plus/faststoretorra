export const normalizeCodePlayerDelay = (delay: number | undefined): number => Math.max(0, delay ?? 0);

export const shouldRenderCodePlayerScript = (hasEngagement: boolean, delayElapsed: boolean): boolean =>
	hasEngagement && delayElapsed;
