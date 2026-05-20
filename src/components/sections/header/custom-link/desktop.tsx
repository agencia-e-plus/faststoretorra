import { CustomLinkProps } from '.';
import { Icon } from '../../../ui/Icon';

export interface DesktopCustomLinksProps {
	links?: CustomLinkProps[];
}

export const DesktopCustomLinks = ({ links = [] }: DesktopCustomLinksProps) => {
	if (links.length === 0) return null;

	//TODO: Filter links that should be shown in desktop
	// const filteredLinks = links.filter((link) => link.showInDesktop);
	// if (filteredLinks.length === 0) return null;

	return (
		<div className="hidden items-center divide-x-2 divide-white text-white lg:flex">
			{links.map((link) => {
				return <DesktopCustomLink key={link.url} {...link} />;
			})}
		</div>
	);
};

export const DesktopCustomLink = ({ url, text, icon, width, height, openInNewTab }: CustomLinkProps) => {
	return (
		<a
			href={url}
			target={openInNewTab ? '_blank' : undefined}
			className="hover:text-primary-700 flex items-center gap-2 pr-4 pl-4 whitespace-nowrap text-white hover:underline xl:last:pr-0"
		>
			{icon && <Icon id={icon} height={height} width={width} />}
			<span className="font-lato text-xs font-bold">{text}</span>
		</a>
	);
};
