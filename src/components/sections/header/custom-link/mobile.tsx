import { CustomLinkProps } from '.';
import { Icon } from '../../../ui/Icon';

export interface MobileCustomLinksProps {
	links?: CustomLinkProps[];
	highlighted?: boolean;
}

export const MobileCustomLinks = ({ links = [], highlighted = false }: MobileCustomLinksProps) => {
	if (links.length === 0) return null;

	const filteredLinks = links.filter((link) => (highlighted ? link.highlightInMobile : !link.highlightInMobile));

	if (filteredLinks.length === 0) return null;

	return (
		<div
			data-highlighted={highlighted ? '' : undefined}
			className="font-lato bg-neutral-2 data-highlighted:bg-primary-700 divide-y divide-white"
		>
			{filteredLinks.map((link) => {
				return <MobileCustomLink key={link.url} {...link} />;
			})}
		</div>
	);
};

export const MobileCustomLink = ({ url, text, icon, width, height, openInNewTab }: CustomLinkProps) => {
	return (
		<a
			href={url}
			className="flex w-full items-center gap-2 px-[17px] py-[15px]"
			target={openInNewTab ? '_blank' : undefined}
		>
			<Icon id={icon} height={height} width={width} className="text-white" />
			<span className="font-lato text-sm font-bold text-white">{text}</span>
		</a>
	);
};
