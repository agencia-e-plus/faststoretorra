import { Icon } from '../../../ui/Icon';
import { type AvailableIcons } from '../../../ui/IconTypes';
import { CustomLinkProps } from '.';

export interface MobileCustomLinksProps {
	links?: CustomLinkProps[];
	highlighted?: boolean;
}

/**
 * Tamanhos do menu mobile no site atual (Deco).
 * `width`/`height` do CMS são da barra superior do desktop (~12px) e
 * deixam os ícones desproporcionais no drawer.
 */
const MOBILE_ICON_SIZES: Partial<Record<AvailableIcons, { width: number; height: number }>> = {
	DownloadApp: { width: 14, height: 25 },
	TwoCards: { width: 20, height: 20 },
};

const DEFAULT_MOBILE_ICON_SIZE = 20;

function getMobileIconSize(
	icon: AvailableIcons,
	mobileWidth?: number,
	mobileHeight?: number,
): { width: number; height: number } {
	if (mobileWidth && mobileHeight) {
		return { width: mobileWidth, height: mobileHeight };
	}

	return MOBILE_ICON_SIZES[icon] ?? { width: DEFAULT_MOBILE_ICON_SIZE, height: DEFAULT_MOBILE_ICON_SIZE };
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

export const MobileCustomLink = ({ url, text, icon, mobileWidth, mobileHeight, openInNewTab }: CustomLinkProps) => {
	const { width, height } = getMobileIconSize(icon, mobileWidth, mobileHeight);

	return (
		<a
			href={url}
			className="flex w-full items-center gap-2 px-[17px] py-[15px]"
			target={openInNewTab ? '_blank' : undefined}
		>
			<Icon id={icon} height={height} width={width} className="shrink-0 text-white" />
			<span className="font-lato text-sm font-bold text-white">{text}</span>
		</a>
	);
};
