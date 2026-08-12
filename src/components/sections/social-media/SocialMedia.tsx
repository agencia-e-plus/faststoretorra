import { Icon, type AvailableIcons } from '../../ui/Icon';
import { Section, type SectionProps } from '../../ui/Section';

export interface SocialMediaItem {
	icon: AvailableIcons;
	iconWidth?: string | number;
	iconHeight?: string | number;
	bgColor?: string;
	href?: string;
	external?: boolean;
}

export interface SocialMediaProps {
	sectionProps: SectionProps;
	title?: string;
	socials: SocialMediaItem[];
}

export const SocialMedia = ({ sectionProps, title, socials = [] }: SocialMediaProps) => {
	return (
		<Section {...sectionProps}>
			<div className="relative h-[80px] w-full">
				<div className="bg-secondary-700 absolute -top-8 left-1/2 flex h-[110px] w-full max-w-[635px] -translate-x-1/2 flex-col items-center gap-3 rounded-[10px] py-4">
					{title ? (
						<h2 className="font-lato text-center text-lg font-extrabold text-white lg:text-2xl">{title}</h2>
					) : null}
					<div className="flex items-center gap-4">
						{socials.map((item, index) => (
							<a
								key={`${item.icon}-${index}`}
								href={item.href}
								target={item.external ? '_blank' : '_self'}
								rel={item.external ? 'noopener noreferrer' : undefined}
							>
								<span
									className="flex h-[38px] w-[38px] items-center justify-center rounded-full"
									style={{ backgroundColor: item.bgColor ?? '#ffffff' }}
								>
									<Icon
										id={item.icon}
										width={item.iconWidth}
										height={item.iconHeight}
										className="text-white"
									/>
								</span>
							</a>
						))}
					</div>
				</div>
			</div>
		</Section>
	);
};
