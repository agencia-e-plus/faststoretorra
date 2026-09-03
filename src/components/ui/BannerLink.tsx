import Link from 'next/link';
import type { AnchorHTMLAttributes, ReactNode } from 'react';

import { isInternalBannerHref, normalizeBannerHref } from '../../utils/normalizeBannerHref';

export type BannerLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
	href: string;
	openInNewTab?: boolean;
	children: ReactNode;
};

/**
 * Link de banner: normaliza URLs legadas e usa navegação SPA (Next Link) em rotas internas.
 */
export function BannerLink({ href, openInNewTab, children, ...rest }: BannerLinkProps) {
	const normalized = normalizeBannerHref(href);
	const external = openInNewTab || !isInternalBannerHref(normalized);

	if (external) {
		return (
			<a
				href={normalized}
				target={openInNewTab ? '_blank' : undefined}
				rel={openInNewTab ? 'noopener noreferrer' : undefined}
				{...rest}
			>
				{children}
			</a>
		);
	}

	return (
		<Link href={normalized} {...rest}>
			{children}
		</Link>
	);
}
