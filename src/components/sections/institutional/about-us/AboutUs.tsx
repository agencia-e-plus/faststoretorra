import { Image } from '../../../ui/Image';
import { RichText } from '../../../ui/RichText';
import { Section, SectionProps } from '../../../ui/Section';

export interface AboutUsSectionItem {
	title?: string;
	content: string;
	bannerSrc: string;
	bannerAlt: string;
}

export interface AboutUsProps {
	sectionProps: SectionProps;
	sections?: AboutUsSectionItem[];
	contact: string;
}

export const AboutUs = ({ sectionProps, sections = [], contact }: AboutUsProps) => {
	return (
		<Section {...sectionProps}>
			<div className="mx-auto flex w-full max-w-7xl flex-col items-center px-5 pb-12 xl:px-0">
				{sections.map(({ title, content, bannerSrc, bannerAlt }, index) =>
					index % 2 === 0 ? (
						<div
							key={`${bannerSrc}-${index}`}
							className="relative mt-6 flex w-full flex-col items-center justify-between lg:flex-row lg:items-center"
						>
							<div className="flex flex-col items-center lg:items-start">
								<h2 className="font-lato text-neutral-0 mt-12 text-3xl leading-none font-extrabold">
									{title}
								</h2>
								<div className="border-neutral-4 relative -z-10 mt-4 mb-8 w-full border-b lg:absolute lg:top-20 lg:w-full" />
								<div className="bottom-12 left-0 z-20 w-full max-w-2xl rounded-xl bg-white/90 px-6 py-4">
									<RichText
										content={content}
										className="font-lato text-neutral-1 [&_h3]:text-neutral-0 leading-6 [&_h3]:text-lg [&_h3]:font-extrabold"
									/>
								</div>
							</div>
							<Image
								src={bannerSrc}
								alt={bannerAlt}
								width={654}
								height={425}
								sizes="(max-width: 1023px) 100vw, 654px"
								unoptimized
								className="h-auto w-full max-w-2xl rounded-lg object-cover"
							/>
						</div>
					) : (
						<div
							key={`${bannerSrc}-${index}`}
							className="relative mt-14 flex w-full flex-col items-center justify-between lg:flex-row lg:items-start"
						>
							<Image
								src={bannerSrc}
								alt={bannerAlt}
								width={654}
								height={425}
								sizes="(max-width: 1023px) 100vw, 654px"
								unoptimized
								className="order-last h-auto w-full max-w-2xl rounded-lg object-cover lg:order-first"
							/>
							<div className="flex flex-col items-center lg:items-end">
								<h2 className="font-lato text-neutral-0 text-3xl leading-none font-extrabold">
									{title}
								</h2>
								<div className="border-neutral-4 relative -z-10 mt-4 mb-8 w-full border-b lg:absolute lg:top-9 lg:w-full" />
								<div className="right-0 bottom-2 z-20 w-full max-w-2xl rounded-xl bg-white/90 px-6 py-4 lg:absolute">
									<RichText
										content={content}
										className="font-lato text-neutral-1 [&_strong]:text-primary-700 leading-6 [&_ul]:ml-5 [&_ul]:list-disc"
									/>
								</div>
							</div>
						</div>
					),
				)}

				<div className="mt-14">
					<RichText
						content={contact}
						className="font-lato text-neutral-1 [&_strong]:text-neutral-0 [&_strong]:text-lg"
					/>
				</div>
			</div>
		</Section>
	);
};
