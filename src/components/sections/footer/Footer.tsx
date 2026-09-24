import { useDevice } from '../../../hooks/useDevice';
import { Section, type SectionProps } from '../../ui/Section';
import { type CardBlock } from './CardBlock';
import { type CertificateBadge } from './CertificateBadge';
import { FooterBrandStrip } from './FooterBrandStrip';
import { FooterCopyrightPartners } from './FooterCopyrightPartners';
import { FooterDesktopNav } from './FooterDesktopNav';
import { type FooterLink } from './FooterLink';
import { FooterMobileNav } from './FooterMobileNav';
import { FooterPaymentSocialRow } from './FooterPaymentSocialRow';
import { HiBotScript } from './HiBotScript';
import { type PaymentMethod } from './PaymentMethod';
import { type SocialLink } from './SocialLink';

export type { CardBlock } from './CardBlock';
export type { CertificateBadge } from './CertificateBadge';
export type { FooterLink } from './FooterLink';
export type { PaymentMethod } from './PaymentMethod';
export type { SocialLink } from './SocialLink';

export interface FooterProps {
	sectionProps: SectionProps;
	seo: string;
	aboutUs: FooterLink[];
	help: FooterLink[];
	card: CardBlock;
	specialCollections: FooterLink[];
	certificates: CertificateBadge[];
	findShopLink: string;
	sac: string;
	socialLinks: SocialLink[];
	paymentMethods: PaymentMethod[];
	copyrightNotice?: string;
	skipLazyLoadingSection?: boolean;
}

export const Footer = (props: FooterProps) => {
	const {
		sectionProps,
		seo,
		aboutUs,
		help,
		card,
		specialCollections,
		certificates,
		findShopLink,
		sac,
		socialLinks,
		paymentMethods,
		copyrightNotice,
	} = props;
	const { isMobile } = useDevice();

	return (
		<Section {...sectionProps} className="flex flex-col">
			<HiBotScript />
			<footer className="flex w-full flex-col">
				<FooterBrandStrip seo={seo} />
				<div className="bg-neutral-5 w-full">
					{isMobile ? (
						<FooterMobileNav
							aboutUs={aboutUs}
							help={help}
							card={card}
							specialCollections={specialCollections}
							certificates={certificates}
							findShopLink={findShopLink}
							sac={sac}
						/>
					) : (
						<FooterDesktopNav
							aboutUs={aboutUs}
							help={help}
							card={card}
							specialCollections={specialCollections}
							certificates={certificates}
							findShopLink={findShopLink}
							sac={sac}
						/>
					)}
				</div>

				<FooterPaymentSocialRow paymentMethods={paymentMethods} socialLinks={socialLinks} />

				<FooterCopyrightPartners copyrightNotice={copyrightNotice} />
			</footer>
		</Section>
	);
};
