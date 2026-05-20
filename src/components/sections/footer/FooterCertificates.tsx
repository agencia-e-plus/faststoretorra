import { Icon, isIcon } from '../../ui/Icon';
import type { CertificateBadge } from './CertificateBadge';

function parseCertificateDimension(value: string | number | undefined, fallback: number): number {
	if (value === undefined || value === '') return fallback;
	const n = typeof value === 'number' ? value : parseInt(String(value), 10);
	return Number.isFinite(n) ? n : fallback;
}

export interface FooterCertificatesProps {
	certificates: CertificateBadge[];
	variant: 'mobile' | 'desktop';
}

export const FooterCertificates = (props: FooterCertificatesProps) => {
	const { certificates, variant } = props;
	const iconNodes = certificates.map((item, index) =>
		isIcon(item.icon) ? (
			<Icon
				key={`${item.icon}-${index}`}
				id={item.icon}
				width={parseCertificateDimension(item.width, 32)}
				height={parseCertificateDimension(item.height, 32)}
			/>
		) : null,
	);

	if (variant === 'mobile') {
		return (
			<div className="mb-px flex items-center gap-4 bg-white px-[19px] py-[21px]">
				<span className="text-neutral-0 font-lato font-bold">Certificados</span>
				<div className="flex gap-2">{iconNodes}</div>
				<div className="konfidency-store-reviews" data-type="vertical-small" data-color="blue" />
			</div>
		);
	}

	return (
		<div className="flex flex-col gap-4">
			<span className="text-neutral-0 font-lato font-bold">Certificados</span>
			<div className="flex gap-2">{iconNodes}</div>
			<div className="konfidency-store-reviews" data-type="vertical-small" data-color="blue" />
		</div>
	);
};
