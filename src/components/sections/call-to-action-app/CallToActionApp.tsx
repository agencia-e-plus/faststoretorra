import { RichText } from '../../ui/RichText';
import { Section, SectionProps } from '../../ui/Section';

export interface CallToActionAppImage {
	src: string;
	width: number;
	height: number;
	href?: string;
	external?: boolean;
}

export interface CallToActionAppProps {
	sectionProps: SectionProps;
	mainImage: CallToActionAppImage;
	title?: string;
	description?: string;
	mainImageOnLeft?: boolean;
}

export const CallToActionApp = ({
	sectionProps,
	mainImage,
	description,
	mainImageOnLeft,
	title,
}: CallToActionAppProps) => {
	return (
		<Section {...sectionProps}>
			<div className="mx-auto flex max-w-7xl flex-col items-center justify-center gap-4 px-0 pb-4">
				<div
					data-main-image-on-left={mainImageOnLeft}
					className="relative flex w-full flex-col items-center justify-between lg:flex-row lg:items-start lg:data-[main-image-on-left=true]:flex-row-reverse"
				>
					<div className="flex w-full flex-col items-center lg:items-end">
						<div className="w-full">
							{title ? (
								<h2 className="text-secondary-700 font-lato text-neutral-0 mt-2 px-4 pb-4 text-4xl leading-tight font-extrabold lg:mt-12 lg:w-full lg:text-5xl">
									<RichText content={title} />
								</h2>
							) : null}
							{description ? (
								<div className={`w-full max-w-fit px-4 py-4 ${mainImageOnLeft ? 'right-0' : 'left-0'}`}>
									<RichText
										content={description}
										className="text-neutral-1 font-lato [&_h3]:text-primary-700 text-sm leading-6 lg:text-base [&_h3]:text-lg [&_h3]:font-bold"
									/>
								</div>
							) : null}
						</div>
					</div>
					<img
						src={mainImage.src}
						width={mainImage.width}
						height={mainImage.height}
						alt=""
						className="relative max-sm:scale-90"
						loading="lazy"
						decoding="async"
					/>
				</div>
			</div>
		</Section>
	);
};
