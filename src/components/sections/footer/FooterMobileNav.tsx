import { Icon } from '../../ui/Icon';
import { RichText } from '../../ui/RichText';
import type { CardBlock } from './CardBlock';
import type { CertificateBadge } from './CertificateBadge';
import { FooterCertificates } from './FooterCertificates';
import { FooterDivider } from './FooterDivider';
import type { FooterLink } from './FooterLink';
import { FooterMobileCollapsable } from './FooterMobileCollapsable';

export interface FooterMobileNavProps {
	aboutUs: FooterLink[];
	help: FooterLink[];
	card: CardBlock;
	specialCollections: FooterLink[];
	certificates: CertificateBadge[];
	findShopLink: string;
	sac: string;
}

export const FooterMobileNav = (props: FooterMobileNavProps) => {
	const { aboutUs, help, card, specialCollections, certificates, findShopLink, sac } = props;
	return (
		<div className="flex flex-col">
			<FooterDivider isMobile />

			<FooterMobileCollapsable
				title="Sobre a Torra"
				titleIcon={<Icon id="LogoNormalized" className="h-[14px] w-[28px]" width={28} height={14} />}
			>
				<div className="mt-5 flex flex-col">
					{aboutUs.map(({ label, url }) => (
						<a
							key={`${url}-${label}`}
							className="font-lato text-neutral-1 mb-4 text-sm hover:underline"
							href={url}
						>
							{label}
						</a>
					))}
				</div>
			</FooterMobileCollapsable>

			<FooterDivider isMobile />

			<FooterMobileCollapsable title="Ajuda" titleIcon={<Icon id="Help" width={25} height={20} />}>
				<div className="mt-5 flex flex-col">
					{help.map(({ label, url }) => (
						<a
							key={`${url}-${label}`}
							className="font-lato text-neutral-1 mb-4 text-sm hover:underline"
							href={url}
						>
							{label}
						</a>
					))}
				</div>
			</FooterMobileCollapsable>

			<FooterDivider isMobile />

			<FooterMobileCollapsable title="Cartão Torra" titleIcon={<Icon id="Card" width={25} height={29} />}>
				<div className="mt-5 flex max-w-[140px] flex-col text-sm">
					<ul>
						{card.links.map(({ label, url }) => (
							<li key={`${url}-${label}`} className="mb-4">
								<a className="font-lato text-neutral-1 text-sm hover:underline" href={url}>
									{label}
								</a>
							</li>
						))}
					</ul>
					<RichText
						content={card.benefits}
						className="font-lato text-neutral-1 [&_h3]:text-neutral-0 [&_li]:text-sm [&_p]:mt-3 [&_p]:text-sm [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-4"
					/>
				</div>
			</FooterMobileCollapsable>

			<FooterDivider isMobile />

			<FooterMobileCollapsable
				title="Coleções Especiais"
				titleIcon={<Icon id="SpecialCollection" width={25} height={20} />}
			>
				<div className="mt-5 flex flex-col text-sm">
					{specialCollections.map(({ label, url }) => (
						<a
							key={`${url}-${label}`}
							className="font-lato text-neutral-1 mb-4 text-sm hover:underline"
							href={url}
						>
							{label}
						</a>
					))}
				</div>
			</FooterMobileCollapsable>

			<FooterDivider isMobile />

			<a href={findShopLink} className="bg-neutral-5 mb-px px-[19px] py-[15px]">
				<div className="flex items-center gap-2">
					<Icon id="FindStore" width={25} height={20} />
					<span className="text-neutral-0 font-lato font-bold">Encontrar uma loja</span>
				</div>
			</a>

			<FooterDivider isMobile />

			<FooterMobileCollapsable title="SAC" titleIcon={<Icon id="Sac" width={25} height={20} />}>
				<div className="mt-2 flex flex-col gap-4 text-sm">
					<RichText
						content={sac}
						className="font-lato text-neutral-1 [&_h3]:text-neutral-0 [&_a]:underline [&_p]:mt-3 [&_p]:text-sm"
					/>
				</div>
			</FooterMobileCollapsable>

			<FooterDivider isMobile />

			<FooterCertificates certificates={certificates} variant="mobile" />
		</div>
	);
};
