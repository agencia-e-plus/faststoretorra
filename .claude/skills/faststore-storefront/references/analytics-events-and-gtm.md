---
name: faststore-analytics
description: How to send and receive analytics events using @faststore/sdk, and how to configure Google Tag Manager in a FastStore storefront. Use when adding analytics tracking, firing custom events on user interactions, listening for events in a handler component, or setting up GTM.
metadata:
    author: vtex
    version: '1.0'
---

# FastStore Analytics

FastStore provides an analytics module via `@faststore/sdk` for sending and receiving events.

## Imports

```typescript
import { sendAnalyticsEvent, useAnalyticsEvent } from '@faststore/sdk';
```

- `sendAnalyticsEvent` — Dispatches a custom event to all registered analytics handlers
- `useAnalyticsEvent` — Hook that listens for analytics events (used in handler components)

## Sending Events

Call `sendAnalyticsEvent` on user interactions:

```tsx
import { sendAnalyticsEvent } from '@faststore/sdk';

interface ArbitraryEvent {
	name: string;
	isEcommerceEvent?: boolean;
	params: Record<string, any>;
}

const onSubmit = async (event: FormEvent) => {
	event.preventDefault();

	sendAnalyticsEvent<ArbitraryEvent>({
		name: 'Submit Newsletter',
		params: {
			form_location: 'custom_newsletter_section',
			user_agent: navigator.userAgent,
		},
	});

	// After successful action
	sendAnalyticsEvent<ArbitraryEvent>({
		name: 'Submit newsletter success',
		params: { campaign: 'newsletter_signup', source: 'organic' },
	});
};
```

## Receiving Events — Analytics Handler Component

Place an `AnalyticsHandler` component inside your section to capture and forward events to your analytics provider:

```tsx
import { useAnalyticsEvent } from '@faststore/sdk';

interface ArbitraryEvent {
	name: string;
	isEcommerceEvent?: boolean;
	params: Record<string, any>;
}

export const AnalyticsHandler = () => {
	useAnalyticsEvent((event: ArbitraryEvent) => {
		// Forward to your analytics provider (GTM, GA4, Segment, etc.)
		// In development, console.log is fine for debugging
		console.log('Received event', event);

		// Forward to Segment, a custom endpoint, etc.
		// Do NOT push to window.dataLayer here — see the warning below.
	});

	return null; // Renders nothing — only listens
};
```

> **Never push to `window.dataLayer` from your own handler.** `@faststore/core`
> already ships one (`src/sdk/analytics/index.tsx`): it subscribes to the same
> `useAnalyticsEvent` and pushes every event to the dataLayer, including the
> `dataLayer.push({ ecommerce: null })` that GA4 requires between ecommerce events.
> A second handler that also pushes makes **every event land twice** — GA4 then
> double-counts revenue, items and impressions, and the two pushes are hard to tell
> apart because the payloads are identical. Write a handler like this only to
> forward events somewhere else; the dataLayer is already covered.
>
> Core's handler also branches on `isEcommerceEvent`: `true` (the SDK default)
> nests your params under `ecommerce`, `false` spreads them at the top level. Pass
> `isEcommerceEvent: false` for non-ecommerce GA4 events such as `search`, whose
> `search_term` belongs at the root — otherwise it ends up nested where no GA4 tag
> will look for it.

## Full Example — Custom Newsletter with Analytics

```tsx
// src/components/sections/CustomNewsletter/CustomNewsletter.tsx
import { FormEvent } from 'react';
import { sendAnalyticsEvent, useAnalyticsEvent } from '@faststore/sdk';

interface NewsletterEvent {
	name: string;
	params: { form_location: string; [key: string]: any };
}

const AnalyticsHandler = () => {
	useAnalyticsEvent((event: NewsletterEvent) => {
		console.log('Analytics event:', event);
	});
	return null;
};

function CustomNewsletter() {
	const onSubmit = async (event: FormEvent) => {
		event.preventDefault();

		sendAnalyticsEvent<NewsletterEvent>({
			name: 'newsletter_subscribe',
			params: { form_location: 'custom_newsletter_section' },
		});
	};

	return (
		<section>
			<AnalyticsHandler />
			<form onSubmit={onSubmit}>{/* form fields */}</form>
		</section>
	);
}

export default CustomNewsletter;
```

## Google Tag Manager — keeping your container out of Partytown

GTM is configured in `discovery.config.js`:

```js
analytics: {
  gtmContainerId: "GTM-XXXXXXX",
},
```

Two things about this are easy to get wrong, and both fail silently.

**Removing the key does not disable GTM.** Core merges your config over its own
(`deepmerge(discovery.config.default.js, yourConfig)`), and the default ships
`gtmContainerId: 'GTM-PGHZ95N'` — VTEX's container. Delete the `analytics` block
and the store quietly loads _that_ instead of nothing. Turning core's GTM off takes
an explicit override:

```js
analytics: {
  gtmContainerId: null, // null, not absent — absent inherits VTEX's default
},
```

**Core's GTM runs inside Partytown.** While `gtmContainerId` is a string, core
renders the container as `type="text/partytown"` _and_ appends `dataLayer.push` to
`partytown.forward` in `_document.tsx`. The forward is the part that hurts: every
`dataLayer.push` on the page — including pushes from code you wrote — is proxied
into the worker. Your own main-thread container will appear to load and then
receive nothing.

So a container that must run on the main thread (anything doing consent management,
DOM scraping, or third-party tags that touch `window`) needs both halves:

1. `analytics: { gtmContainerId: null }`, which drops core's partytown'd container
   _and_ removes `dataLayer.push` from the forward list
2. your GTM snippet in `src/scripts/ThirdPartyScripts.tsx`, which core renders
   verbatim — no `type="text/partytown"`

Check the **rendered page**, not the source — the forward list is built at render
time from config, so reading the components will mislead you:

```
partytown.forward  →  ["sendrc"]   good: no dataLayer.push
your GTM snippet   →  <script>     good: not type="text/partytown"
```

**Partytown itself cannot be removed from a starter.** `_document.tsx` loads
`/~partytown/partytown.js` unconditionally and VTEX's `rc.js` is gated only on
`platform === 'vtex'`; neither is reachable from `src/`, and FastStore plugins can
only override `src/components/overrides/*`. Getting GTM out of Partytown is
achievable — removing Partytown means forking `@faststore/core`.
