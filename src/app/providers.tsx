'use client';

import type { PropsWithChildren } from 'react';
import AnalyticsHandler from '../sdk/analytics';

export default function Providers({ children }: PropsWithChildren) {
	return (
		<>
			<AnalyticsHandler />
			{children}
		</>
	);
}
