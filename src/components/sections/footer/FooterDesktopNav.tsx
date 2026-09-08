import { Icon } from '../../ui/Icon';
import { RichText } from '../../ui/RichText';
import type { CardBlock } from './CardBlock';
import type { CertificateBadge } from './CertificateBadge';
import { FooterCertificates } from './FooterCertificates';
import { FooterDivider } from './FooterDivider';
import type { FooterLink } from './FooterLink';

export interface FooterDesktopNavProps {
	aboutUs: FooterLink[];
	help: FooterLink[];
	card: CardBlock;
	specialCollections: FooterLink[];
	certificates: CertificateBadge[];
	findShopLink: string;
	sac: string;
}

export const FooterDesktopNav = (props: FooterDesktopNavProps) => {
	const { aboutUs, help, card, specialCollections, certificates, findShopLink, sac } = props;
	return (
		<div className="mx-auto hidden w-full max-w-7xl justify-between pb-5 md:flex">
			<FooterDivider />
			<div className="flex flex-col">
				<div className="mb-5 flex items-center gap-2">
					<div className="bg-primary-700 h-3 w-6 [clip-path:polygon(0_19%,100%_0%,100%_100%,0_87%)]" />
					<span className="font-lato text-neutral-0 font-bold whitespace-nowrap">Sobre a Torra</span>
				</div>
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

			<FooterDivider />

			<div className="flex flex-col">
				<div className="mb-5 flex items-center gap-2">
					<Icon id="Help" width={20} height={20} />
					<span className="text-neutral-0 font-lato font-bold">Ajuda</span>
				</div>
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

			<FooterDivider />

			<div className="flex flex-col">
				<div className="mb-5 flex items-center gap-2">
					<Icon id="Card" width={25} height={19} />
					<span className="font-lato text-neutral-0 font-bold whitespace-nowrap">Cartão Torra</span>
				</div>

				<div className="flex max-w-36 flex-col text-sm">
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
			</div>

			<FooterDivider />

			<div className="flex flex-col">
				<div className="flex flex-col">
					<div className="mb-5 flex items-center gap-2">
						<Icon id="SpecialCollection" width={22} height={19} />
						<span className="font-lato text-neutral-0 font-bold whitespace-nowrap">Coleções especiais</span>
					</div>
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

				<FooterCertificates certificates={certificates} variant="desktop" />
			</div>

			<div className="flex flex-col items-start">
				<a href={findShopLink}>
					<div className="bg-neutral-5 mb-5 flex gap-2">
						<Icon id="FindStore" width={20} height={22} />
						<span className="text-neutral-0 font-lato font-bold">Encontrar uma loja</span>
					</div>
				</a>

				<div className="flex flex-col">
					<div className="flex items-center gap-2">
						<Icon id="Sac" width={20} height={20} />
						<span className="text-neutral-0 font-lato font-bold">SAC</span>
					</div>
					<div className="flex flex-col gap-4 text-sm">
						<RichText
							content={sac}
							className="font-lato text-neutral-1 [&_h3]:text-neutral-0 [&_a]:underline [&_p]:mt-3 [&_p]:text-sm"
						/>
					</div>
				</div>
			</div>
		</div>
	);
};
