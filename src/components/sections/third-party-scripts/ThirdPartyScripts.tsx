'use client';

import Script from 'next/script';
import { useEffect, useRef, useState } from 'react';
import { markGtmReady } from '../../../sdk/analytics';
import { useAnalyticsConsent } from './useAnalyticsConsent';
import { useEngagementGate } from './useEngagementGate';

const DEFAULT_GTM_CONTAINER_ID = 'GTM-PGVW3R29';
const GTM_CONTAINER_ID_PATTERN = /^GTM-[A-Z0-9]+$/i;
const GTM_SCRIPT_ID = 'torra-google-tag-manager';

type DataLayerItem = Record<string, unknown>;

type WindowWithDataLayer = Window & {
	dataLayer?: DataLayerItem[];
	__torraGtmReady?: boolean;
};

const initializedContainers = new Set<string>();

export interface ThirdPartyScriptsProps {
	gtmContainerId?: string;
	skipLazyLoadingSection?: boolean;
}

const isValidGtmContainerId = (id: string) => GTM_CONTAINER_ID_PATTERN.test(id);

export const ThirdPartyScripts = ({ gtmContainerId = DEFAULT_GTM_CONTAINER_ID }: ThirdPartyScriptsProps) => {
	const hasConsent = useAnalyticsConsent();
	const hasEngagement = useEngagementGate();
	const [ready, setReady] = useState(false);
	const initialized = useRef(false);

	useEffect(() => {
		const windowWithDataLayer = window as WindowWithDataLayer;
		windowWithDataLayer.dataLayer ??= [];
	}, []);

	useEffect(() => {
		if (!isValidGtmContainerId(gtmContainerId) || !hasConsent || !hasEngagement || initialized.current) return;

		const windowWithDataLayer = window as WindowWithDataLayer;
		const dataLayer = (windowWithDataLayer.dataLayer ??= []);
		if (!initializedContainers.has(gtmContainerId)) {
			dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
			initializedContainers.add(gtmContainerId);
		}
		initialized.current = true;
		setReady(true);
	}, [gtmContainerId, hasConsent, hasEngagement]);

	if (!ready || !isValidGtmContainerId(gtmContainerId)) return null;

	return (
		<Script
			id={`${GTM_SCRIPT_ID}-${gtmContainerId.toLowerCase()}`}
			strategy="afterInteractive"
			src={`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmContainerId)}`}
			onReady={() => {
				(window as WindowWithDataLayer).__torraGtmReady = true;
				markGtmReady();
			}}
		/>
	);
};
