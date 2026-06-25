export interface PageBlackFridayCategorySlide {
	href: string;
	imageSrc: string;
	imageAlt: string;
	title: string;
	description: string;
}

export interface PageBlackFridayFaqItem {
	question: string;
	answer: string;
}

export interface PageBlackFridayAppImage {
	src: string;
	width: number;
	height: number;
	alt: string;
}

export interface PageBlackFridayData {
	categoriesTitle: string;
	categoriesDescription: string;
	categorySlides: PageBlackFridayCategorySlide[];
	sliderInterval: number;
	appTitle: string;
	appImage: PageBlackFridayAppImage;
	appStoreUrl: string;
	faqTitle: string;
	faqItems: PageBlackFridayFaqItem[];
	contactTitle: string;
	contactContent: string;
	contactBackgroundImage: string;
	companyInfo: string;
	socialLinks: string;
}
