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
		<div className="flex flex-col items-start justify-start gap-5 px-5 lg:mx-auto lg:flex-row lg:items-center lg:gap-14 lg:py-4">
			<div className="border-neutral-4 flex w-full flex-col items-start gap-2 border-t pt-5 lg:w-fit lg:flex-row lg:items-center lg:border-none lg:pt-0">
				<span className="font-lato text-neutral-2 font-bold">FORMAS DE PAGAMENTO</span>
				<div className="flex flex-wrap gap-2">
					{paymentMethods.map(({ image, alt }, index) => (
						<Image
							key={`${alt}-${index}`}
							src={image}
							alt={alt}
							width={32}
							height={20}
							className="h-5 w-7 lg:h-auto lg:w-9"
							unoptimized
						/>
					))}
				</div>
			</div>

			<div className="border-neutral-4 flex w-full flex-col items-start gap-2 border-t pt-5 lg:w-fit lg:flex-row lg:items-center lg:border-none lg:pt-0">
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
									className="flex h-7 w-7 items-center justify-center rounded-full bg-white"
									style={item.bgColor ? { backgroundColor: item.bgColor } : undefined}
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
