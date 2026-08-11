import styles from '../app-torra-images.module.css';
import { Section, SectionProps } from '../../ui/Section';

export interface ThreeBannerGridImage {
	src: string;
	width: number;
	height: number;
	href?: string;
	external?: boolean;
}

export interface ThreeBannerGridProps {
	sectionProps: SectionProps;
	OneImage: ThreeBannerGridImage;
	TwoImage: ThreeBannerGridImage;
	ThreeImage: ThreeBannerGridImage;
	mainImageOnLeft?: boolean;
}

export const ThreeBannerGrid = ({
	sectionProps,
	OneImage,
	TwoImage,
	ThreeImage,
	mainImageOnLeft,
}: ThreeBannerGridProps) => {
	return (
		<Section {...sectionProps}>
			<div className="mx-auto flex max-w-[1220px] flex-col items-center justify-center gap-4 px-0 pb-4">
				<div
					data-main-image-on-left={mainImageOnLeft}
					className="relative flex w-full flex-col items-center justify-between lg:flex-row lg:data-[main-image-on-left=true]:flex-row-reverse"
				>
					<div className="mt-5 flex w-full flex-col items-center lg:items-end">
						<div className="w-full">
							<div className="flex w-full flex-col items-center justify-between lg:flex-row">
								<img
									src={OneImage.src}
									width={OneImage.width}
									height={OneImage.height}
									alt=""
									loading="lazy"
									decoding="async"
								/>
								<img
									src={TwoImage.src}
									width={TwoImage.width}
									height={TwoImage.height}
									alt=""
									loading="lazy"
									decoding="async"
								/>
							</div>
						</div>
					</div>
					<img
						src={ThreeImage.src}
						width={ThreeImage.width}
						height={ThreeImage.height}
						alt=""
						className={`relative shrink-0 ${styles.imageZoom}`}
						loading="lazy"
						decoding="async"
					/>
				</div>
			</div>
		</Section>
	);
};
