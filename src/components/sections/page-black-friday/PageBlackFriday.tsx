import Collapsable from '../../ui/Collapsable';
import { Icon } from '../../ui/Icon';
import { Image } from '../../ui/Image';
import { RichText } from '../../ui/RichText';
import { Section } from '../../ui/Section';
import { BlackFridayCategorySlider } from './BlackFridayCategorySlider';
import { PAGE_BLACK_FRIDAY_DATA } from './page-black-friday.mock';
import type { PageBlackFridayFaqItem } from './page-black-friday.types';

const PlayStoreIcon = () => (
	<svg
		aria-hidden
		className="w-[45px] fill-white group-hover:fill-black"
		viewBox="0 0 512 512"
		xmlns="http://www.w3.org/2000/svg"
	>
		<path d="M325.3 234.3L104.6 13l280.8 161.2-60.1 60.1zM47 0C34 6.8 25.3 19.2 25.3 35.3v441.3c0 16.1 8.7 28.5 21.7 35.3l256.6-256L47 0zm425.2 225.6l-58.9-34.1-65.7 64.5 65.7 64.5 60.1-34.1c18-14.3 18-46.5-1.2-60.8zM104.6 499l280.8-161.2-60.1-60.1L104.6 499z" />
	</svg>
);

const AppStoreIcon = () => (
	<svg
		aria-hidden
		className="w-[34px] fill-white group-hover:fill-black"
		viewBox="0 0 384 512"
		xmlns="http://www.w3.org/2000/svg"
	>
		<path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z" />
	</svg>
);

const BlackFridayFaqItem = ({ question, answer }: PageBlackFridayFaqItem) => (
	<Collapsable
		className="hover:peer-open mb-px pt-3"
		titleNode={
			<div className="text-neutral-0 group-hover:text-primary-700 group-active:text-primary-700 flex flex-row-reverse items-center justify-between rounded-xl bg-white px-5 py-3">
				<Icon
					id="Arrow"
					width={17}
					height={8}
					className="rotate-0 transition-all duration-400 ease-in-out group-open:rotate-180"
				/>
				<RichText content={question} className="font-lato text-left text-sm font-extrabold md:text-xl" />
			</div>
		}
	>
		<div className="mt-0 flex flex-col text-sm md:mt-5">
			<RichText
				content={answer}
				className="font-lato text-neutral-1 p-3 text-left text-sm leading-7 md:text-lg"
			/>
		</div>
	</Collapsable>
);

export const PageBlackFriday = () => {
	const {
		categoriesTitle,
		categoriesDescription,
		categorySlides,
		sliderInterval,
		appTitle,
		appImage,
		appStoreUrl,
		faqTitle,
		faqItems,
		contactTitle,
		contactContent,
		contactBackgroundImage,
		companyInfo,
		socialLinks,
	} = PAGE_BLACK_FRIDAY_DATA;

	return (
		<Section>
			<BlackFridayCategorySlider
				introTitle={categoriesTitle}
				introDescription={categoriesDescription}
				slides={categorySlides}
				interval={sliderInterval}
			/>

			<div id="baixe-app" className="w-full bg-black px-5 py-5 md:px-0">
				<div className="font-lato mx-auto flex w-full max-w-[1220px] flex-col items-center gap-8 pt-8 pb-8 text-center">
					<RichText content={appTitle} className="text-3xl font-light text-white" />
					<Image
						src={appImage.src}
						width={appImage.width}
						height={appImage.height}
						alt={appImage.alt}
						unoptimized
					/>
					<div className="font-lato flex flex-col items-center gap-4 md:flex-row">
						<div className="group">
							<a
								href={appStoreUrl}
								target="_blank"
								rel="noreferrer"
								className="bg-grey-900 flex flex-row items-center gap-5 rounded-xl px-6 py-3 text-lg text-white group-hover:bg-white group-hover:text-black"
							>
								<PlayStoreIcon />
								<span className="w-[135px] text-left leading-5 font-light">
									Disponível para Play Store
								</span>
							</a>
						</div>
						<div className="group">
							<a
								href={appStoreUrl}
								target="_blank"
								rel="noreferrer"
								className="bg-grey-900 flex flex-row items-center gap-5 rounded-xl px-6 py-3 text-lg text-white group-hover:bg-white group-hover:text-black"
							>
								<AppStoreIcon />
								<span className="w-[135px] text-left leading-5 font-light">
									Disponível para App Store
								</span>
							</a>
						</div>
					</div>
				</div>
			</div>

			<div id="faq-bkf" className="bg-grey-100 w-full py-5">
				<div className="font-lato mx-auto flex w-full max-w-[1220px] flex-col items-center gap-8 pt-8 pb-8 text-center">
					<RichText content={faqTitle} className="text-3xl font-light text-black" />
					<div className="mx-auto mb-[56px] w-full max-w-[1134px] px-4 xl:px-0">
						{faqItems.map((item, index) => (
							<BlackFridayFaqItem key={`${item.question}-${index}`} {...item} />
						))}
					</div>
				</div>
			</div>

			<div id="footer-bkf" className="bg-grey-25 bg-grey-250 w-full py-0">
				<div className="font-lato mx-auto flex w-full max-w-[1220px] flex-row gap-8 px-8 text-center">
					<div
						className="relative flex w-full max-w-[392px] flex-col items-center gap-[18px]"
						style={{ marginTop: -53 }}
					>
						<RichText
							content={contactTitle}
							className="bg-primary-700 relative z-20 w-full p-8 text-left text-5xl font-light text-white"
							style={{ clipPath: 'polygon(0 0%, 100% 20%, 100% 85%, 0 100%)' }}
						/>
						<RichText
							content={contactContent}
							className="text-md absolute z-10 w-full bg-black px-8 pt-12 pb-14 text-left font-medium text-white"
							style={{
								clipPath: 'polygon(0 10%,100% 0,100% 100%,0 89%)',
								marginTop: 120,
								marginLeft: 50,
							}}
						/>
					</div>
					<div
						className="flex h-[527px] w-full flex-col items-center gap-[18px]"
						style={{
							background: `url(${contactBackgroundImage}) no-repeat`,
							backgroundSize: 'cover',
						}}
					/>
				</div>
			</div>

			<div id="info-bkf" className="w-full bg-black py-5">
				<div className="font-lato align-center mx-auto flex w-full max-w-[1220px] flex-col justify-between gap-8 px-8 text-center md:flex-row">
					<RichText content={companyInfo} className="font-lato text-sm font-medium text-white" />
					<RichText
						content={socialLinks}
						className="font-lato flex flex-row items-center justify-between gap-4 text-sm font-medium text-white"
					/>
				</div>
			</div>
		</Section>
	);
};

export const PageBlackFridaySchema: SchemaObject<Record<string, never>> = {
	type: 'object',
	title: 'Page Black Friday - Lojas Torra',
	properties: {},
};
