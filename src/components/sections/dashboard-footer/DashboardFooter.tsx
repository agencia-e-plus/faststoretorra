import { Section, SectionProps } from '../../ui/Section';
import { resolveDashboardFooterImageSrc } from './dashboard-footer-images';

export interface DashboardFooterImage {
	src: string;
	alt: string;
	width?: number;
	height?: number;
}

export interface DashboardFooterSocialLink {
	image: DashboardFooterImage;
	url: string;
}

export interface DashboardFooterProps {
	sectionProps: SectionProps;
	text: string;
	socialNetworkImages: DashboardFooterSocialLink[];
}

export const DashboardFooter = ({ sectionProps, text, socialNetworkImages }: DashboardFooterProps) => {
	return (
		<Section {...sectionProps}>
			<div className="font-inter border-t-neutral-2/40 w-full border-t py-8 pt-3 lg:pt-8">
				<div className="mx-auto flex max-w-7xl flex-col items-center justify-between lg:flex-row">
					<p className="text-xs text-black md:text-sm">{text}</p>

					<ul className="-order-1 mb-2 flex items-center gap-2 lg:order-1 lg:mb-0">
						{socialNetworkImages.map((item, index) => (
							<li key={`${item.url}-${index}`}>
								<a
									className="flex h-7 w-7 items-center justify-center"
									target="_blank"
									rel="noopener noreferrer"
									href={item.url}
								>
									<img
										src={resolveDashboardFooterImageSrc(item.image.src)}
										alt={item.image.alt}
										width={item.image.width}
										height={item.image.height}
									/>
								</a>
							</li>
						))}
					</ul>
				</div>
			</div>
		</Section>
	);
};
