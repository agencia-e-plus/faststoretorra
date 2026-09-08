import { Fragment } from 'react';

import { Icon, type AvailableIcons } from '../../ui/Icon';
import { icons } from '../../ui/IconTypes';
import { Section, SectionProps } from '../../ui/Section';

export interface AppBenefitItem {
	text: string;
	icon: AvailableIcons;
	iconWidth: number;
	iconHeight: number;
}

export interface AppBenefitsProps {
	sectionProps: SectionProps;
	benefits: AppBenefitItem[];
}

export const AppBenefits = ({ sectionProps, benefits }: AppBenefitsProps) => {
	return (
		<Section {...sectionProps}>
			<div className="mx-auto flex w-full max-w-5xl flex-col items-center px-5 xl:px-0">
				<div className="flex flex-col flex-wrap items-start justify-around gap-y-5 sm:w-full sm:flex-row lg:items-center lg:justify-between">
					{benefits.map((benefit, index) => (
						<Fragment key={`${benefit.icon}-${index}`}>
							<div className="grid w-max grid-cols-2 items-center gap-2.5 first:pl-0 last:pr-0">
								<span className="group bg-primary-700 flex size-20 items-center justify-center rounded-full transition-all duration-700 ease-in-out hover:rounded-lg hover:bg-white">
									<Icon
										id={benefit.icon}
										width={benefit.iconWidth}
										height={benefit.iconHeight}
										className="group-hover:text-primary-700 text-white transition duration-700 ease-in-out"
									/>
								</span>
								<span className="font-lato text-neutral-0 text-xl font-bold">{benefit.text}</span>
							</div>
							<div className="border-neutral-1 m-0 hidden h-16 w-px border-l last:hidden lg:block" />
						</Fragment>
					))}
				</div>
			</div>
		</Section>
	);
};
