import { BannerLink } from '../../ui/BannerLink';
import { Section, SectionProps } from '../../ui/Section';

export interface ResponsiveBannerImage {
	src: string;
	width: number;
}

export interface BannerFullWidthProps {
	sectionProps: SectionProps;
	desktop: ResponsiveBannerImage;
	mobile: ResponsiveBannerImage;
	alt?: string;
	href?: string;
}

export const BannerFullWidth = ({ sectionProps, desktop, mobile, alt, href }: BannerFullWidthProps) => {
	const picture = (
		<picture className="block w-full">
			<source srcSet={mobile.src} media="(max-width: 767px)" width={mobile.width} />
			<source srcSet={desktop.src} media="(min-width: 768px)" width={desktop.width} />
			<img
				className="h-auto w-full transition-all duration-[400ms] ease-in-out md:hover:scale-[101%]"
				src={desktop.src}
				alt={alt ?? ''}
				width={desktop.width}
				loading="eager"
				decoding="async"
			/>
		</picture>
	);

	return (
		<Section {...sectionProps}>
			<div className="mb-14 w-full overflow-hidden brightness-90 transition-all duration-[400ms] ease-in-out hover:brightness-100">
				{href ? (
					<BannerLink href={href} className="flex w-full">
						{picture}
					</BannerLink>
				) : (
					<div className="flex w-full">{picture}</div>
				)}
			</div>
		</Section>
	);
};
