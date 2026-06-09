import { ComponentPropsWithoutRef, useEffect } from 'react';

declare global {
	interface Window {
		HiBot?: unknown;
	}
}

const HIBOT_SCRIPT_URL = 'https://cdn-bot.hiplatform.com/dtbot.js?token=f815cdfe-0e37-4ce0-9e61-c1911083d8c0';

export const HiBotButton = ({ onClick, ...props }: ComponentPropsWithoutRef<'button'>) => {
	useEffect(() => {
		if (typeof window === 'undefined' || window.HiBot) return;

		const script = document.createElement('script');
		script.async = true;
		script.id = 'dtbot-script';
		script.src = HIBOT_SCRIPT_URL;

		const timeoutId = window.setTimeout(() => {
			document.body.appendChild(script);
		}, 3000);

		return () => window.clearTimeout(timeoutId);
	}, []);

	return (
		<button
			type="button"
			{...props}
			onClick={(event) => {
				const hibotChat2 = document.querySelector<HTMLElement>('#dtbot-iframe');
				const hibotChat = document.querySelector<HTMLElement>('#ib-button-messaging');

				if (!hibotChat) {
					if (hibotChat2) {
						hibotChat2.style.opacity = '1';
						hibotChat2.classList.add('shown');
						hibotChat2.click();
					}
				} else {
					hibotChat.click();
				}

				onClick?.(event);
			}}
		/>
	);
};
