import { useDevice } from '../../../hooks/useDevice';
import { Section, type SectionProps, SectionSchema } from '../../ui/Section';
import { CardBlockSchema, type CardBlock } from './CardBlock';
import { CertificateBadgeSchema, type CertificateBadge } from './CertificateBadge';
import { FooterBrandStrip } from './FooterBrandStrip';
import { FooterCopyrightPartners } from './FooterCopyrightPartners';
import { FooterDesktopNav } from './FooterDesktopNav';
import { FooterLinkSchema, type FooterLink } from './FooterLink';
import { FooterMobileNav } from './FooterMobileNav';
import { FooterPaymentSocialRow } from './FooterPaymentSocialRow';
import { PaymentMethodSchema, type PaymentMethod } from './PaymentMethod';
import { SocialLinkSchema, type SocialLink } from './SocialLink';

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

export const FooterSchema: SchemaObject<FooterProps> = {
	type: 'object',
	title: 'Footer - Lojas Torra',
	properties: {
		skipLazyLoadingSection: {
			type: 'boolean',
			title: 'Skip lazy loading',
			description:
				'Inclui o HTML da seção no documento inicial (SSR/SSG), sem ViewportObserver. Recomendado para footer.',
			default: true,
		},
		sectionProps: SectionSchema,
		seo: {
			type: 'string',
			title: 'Texto SEO (rich text)',
			widget: { 'ui:widget': 'draftjs-rich-text' },
		},
		aboutUs: {
			type: 'array',
			title: 'Sobre a Torra',
			items: FooterLinkSchema,
		},
		help: {
			type: 'array',
			title: 'Ajuda',
			items: FooterLinkSchema,
		},
		card: CardBlockSchema,
		specialCollections: {
			type: 'array',
			title: 'Coleções especiais',
			items: FooterLinkSchema,
		},
		certificates: {
			type: 'array',
			title: 'Certificados',
			items: CertificateBadgeSchema,
		},
		findShopLink: { type: 'string', title: 'Encontrar uma loja (URL)' },
		sac: {
			type: 'string',
			title: 'SAC (rich text)',
			widget: { 'ui:widget': 'draftjs-rich-text' },
		},
		socialLinks: {
			type: 'array',
			title: 'Redes sociais',
			items: SocialLinkSchema,
		},
		paymentMethods: {
			type: 'array',
			title: 'Formas de pagamento',
			items: PaymentMethodSchema,
		},
		copyrightNotice: {
			type: 'string',
			title: 'Aviso de copyright (texto simples; vazio = padrão Magazine Torra / CNPJ)',
		},
	},
};
