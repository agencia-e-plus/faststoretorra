import type { ReactNode } from 'react';
import Collapsable from '../../ui/Collapsable';
import { Icon } from '../../ui/Icon';

export interface FooterMobileCollapsableProps {
	titleIcon: ReactNode;
	title: string;
	children: ReactNode;
}

export const FooterMobileCollapsable = (props: FooterMobileCollapsableProps) => {
	const { titleIcon, title, children } = props;
	return (
		<Collapsable
			className="hover:peer-open mb-px bg-[#F8F8F8] px-[19px] py-[15px]"
			titleNode={
				<div className="flex items-center justify-between">
					<div className="flex items-center gap-2">
						{titleIcon}
						<span className="text-neutral-0 font-lato font-bold">{title}</span>
					</div>
					<Icon
						id="Arrow"
						width={17}
						height={8}
						className="text-primary-700 rotate-0 transition-all duration-400 ease-in-out group-open:rotate-180"
					/>
				</div>
			}
		>
			{children}
		</Collapsable>
	);
};
