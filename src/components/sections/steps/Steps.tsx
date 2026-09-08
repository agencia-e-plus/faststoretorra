import { Icon, type AvailableIcons } from '../../ui/Icon';
import { icons } from '../../ui/IconTypes';
import { RichText } from '../../ui/RichText';
import { Section, SectionProps } from '../../ui/Section';

export interface StepItem {
	icon: AvailableIcons;
	iconWidth: number;
	iconHeight: number;
	title: string;
	description: string;
}

export interface StepsProps {
	sectionProps: SectionProps;
	upperText?: string;
	title?: string;
	description?: string;
	steps?: StepItem[];
}

export const Steps = ({ sectionProps, steps, title, upperText, description }: StepsProps) => {
	return (
		<Section {...sectionProps}>
			<div className="mx-auto flex w-full max-w-7xl flex-col items-center px-5 lg:items-start xl:px-0">
				{upperText && (
					<span className="bg-primary-700 font-lato rounded-full px-7 py-1 font-bold text-white">
						{upperText}
					</span>
				)}
				{title && (
					<h2 className="font-lato text-neutral-0 border-neutral-4 mt-2 border-b pb-4 text-center text-2xl leading-tight font-extrabold md:text-left lg:w-full lg:text-3xl">
						{title}
					</h2>
				)}
				{description && <span className="font-lato text-neutral-1 mt-6">{description}</span>}

				<div className="mx-auto mt-10 flex w-full max-w-3xl flex-wrap justify-center gap-x-12 gap-y-4 lg:max-w-full lg:justify-between lg:gap-x-0">
					{steps?.map((step, index) => (
						<div key={`${step.title}-${index}`} className="group/list flex flex-col items-center">
							<span className="font-lato text-primary-700 text-lg font-bold">Passo {index + 1}</span>
							<div className="group bg-tertiary-700 hover:bg-primary-700 relative mt-5 flex h-24 w-24 items-center justify-center rounded-full duration-700 ease-in-out lg:h-36 lg:w-36">
								<Icon
									id={step.icon}
									width={step.iconWidth}
									height={step.iconHeight}
									className="text-primary-700 transition duration-700 ease-in-out group-hover:text-white"
								/>
								<Icon
									id="ArrowRight"
									width={8}
									height={17}
									className="text-primary-700 absolute top-10 hidden group-last/list:hidden md:-right-18 md:block lg:top-18 lg:-right-8 xl:-right-14"
								/>
							</div>
							<strong className="font-lato text-neutral-1 mt-5 max-w-44 text-center leading-tight">
								{step.title}
							</strong>
							<RichText
								content={step.description}
								className="font-lato text-neutral-1 mt-2 text-center text-sm leading-tight"
							/>
						</div>
					))}
				</div>
			</div>
		</Section>
	);
};
