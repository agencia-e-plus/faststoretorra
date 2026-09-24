import { ComponentPropsWithoutRef } from 'react';

export const HiBotButton = ({ onClick, ...props }: ComponentPropsWithoutRef<'button'>) => {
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
