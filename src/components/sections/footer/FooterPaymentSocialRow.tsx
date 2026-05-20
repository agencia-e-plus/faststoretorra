import { Icon, isIcon } from '../../ui/Icon';
import { Image } from '../../ui/Image';
import type { PaymentMethod } from './PaymentMethod';
import type { SocialLink } from './SocialLink';

export interface FooterPaymentSocialRowProps {
	paymentMethods: PaymentMethod[];
	socialLinks: SocialLink[];
}

export const FooterPaymentSocialRow = (props: FooterPaymentSocialRowProps) => {
	const { paymentMethods, socialLinks } = props;
	return (
		<div className="flex flex-col items-start justify-start gap-[21px] px-[19px] lg:mx-auto lg:flex-row lg:items-center lg:gap-14 lg:py-[17px]">
			<div className="border-neutral-4 flex w-full flex-col items-start gap-2 border-t pt-[21px] lg:w-fit lg:flex-row lg:items-center lg:border-none lg:pt-0">
				<span className="font-lato text-neutral-2 font-bold">FORMAS DE PAGAMENTO</span>
				<div className="flex flex-wrap gap-2">
					{paymentMethods.map(({ image, alt }, index) => (
						<Image
							key={`${alt}-${index}`}
							src={image}
							alt={alt}
							width={32}
							height={20}
							className="h-5 w-[28px] lg:h-auto lg:w-[35px]"
							unoptimized
						/>
					))}
				</div>
			</div>

			<div className="border-neutral-4 flex w-full flex-col items-start gap-2 border-t pt-[21px] lg:w-fit lg:flex-row lg:items-center lg:border-none lg:pt-0">
				<span className="font-lato text-neutral-2 font-bold">REDES SOCIAIS</span>
				<div className="flex flex-wrap gap-2">
					{socialLinks.map((item, index) => {
						if (!item.href || !isIcon(item.icon)) return null;
						const id = `social-link-${index}`;
						return (
							<a
								key={id}
								id={id}
								href={item.href}
								target={item.external ? '_blank' : '_self'}
								rel={item.external ? 'noopener noreferrer' : undefined}
								aria-label={item.text ?? item.href}
							>
								<span
									className="flex h-[28px] w-[28px] items-center justify-center rounded-full"
									style={{ backgroundColor: item.bgColor ?? '#ffffff' }}
								>
									<Icon
										id={item.icon}
										width={item.iconWidth ?? 18}
										height={item.iconHeight ?? 18}
										className="text-white"
									/>
								</span>
							</a>
						);
					})}
				</div>
			</div>
		</div>
	);
};
