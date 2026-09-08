'use client';

import { useEffect, useState } from 'react';

export const MOBILE_THRESHOLD = 1220;

// TODO: get viewport on server side

export function useDevice() {
	const [isMobile, setIsMobile] = useState(true);
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		const handleResize = () => {
			const isMobile = window.innerWidth < MOBILE_THRESHOLD;
			setIsMobile(isMobile);
			setIsLoading(false);
		};

		window.addEventListener('resize', handleResize);
		handleResize();
		return () => {
			window.removeEventListener('resize', handleResize);
		};
	}, []);

	return {
		isMobile,
		isLoading,
	};
}
